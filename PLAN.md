# AVISHU Superapp - Техническое задание команды

**Хакатон:** AVISHU MVP  
**Стек:** React Native (Expo) + Convex + Web dashboard (React)  
**Нарратив:** Суперапп - это не CRM. Это франшизный пакет, упакованный в продукт.

---

## Разделение по вертикалям

| Разработчик | Зона ответственности |
|---|---|
| **Девелопер 1 (ты)** | Convex backend, роль Франчайзи, роль Цеха |
| **Девелопер 2** | Роль Клиента (витрина, каталог, трекинг) |

Общее для обоих: schema.ts, auth роутинг, дизайн-система (токены).

---

## Архитектура

```
/
├── convex/
│   ├── schema.ts          - схема БД
│   ├── orders.ts          - mutations + queries для заказов
│   └── products.ts        - queries для каталога
├── app/
│   ├── (auth)/
│   │   └── login.tsx
│   ├── client/            - DEV 2
│   │   ├── index.tsx      - витрина
│   │   ├── product/[id].tsx
│   │   └── orders.tsx
│   ├── franchisee/        - DEV 1
│   │   ├── index.tsx      - дашборд
│   │   └── orders.tsx     - канбан
│   └── production/        - DEV 1
│       └── index.tsx      - очередь цеха
```

---

## Convex Schema

```typescript
// convex/schema.ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    name: v.string(),
    role: v.union(v.literal("client"), v.literal("franchisee"), v.literal("production")),
    email: v.string(),
  }),

  products: defineTable({
    name: v.string(),
    price: v.number(),
    imageUrl: v.string(),
    type: v.union(v.literal("in_stock"), v.literal("preorder")),
    autoAccept: v.boolean(), // KILLER FEATURE - Ready-to-Stitch
    daysToComplete: v.number(),
  }),

  orders: defineTable({
    clientId: v.id("users"),
    productId: v.id("products"),
    productName: v.string(),
    status: v.union(
      v.literal("placed"),       // создан клиентом
      v.literal("confirmed"),    // принят франчайзи
      v.literal("in_production"),// в цеху
      v.literal("done")          // завершен
    ),
    autoAccepted: v.boolean(),   // был ли auto-accept
    createdAt: v.number(),
  }).index("by_status", ["status"]),
});
```

---

## Convex Functions (DEV 1)

```typescript
// convex/orders.ts

// Создание заказа - вызывает DEV 2 со стороны клиента
export const createOrder = mutation({
  args: { productId: v.id("products"), clientId: v.id("users") },
  handler: async (ctx, args) => {
    const product = await ctx.db.get(args.productId);

    // KILLER FEATURE: если autoAccept - пропускаем шаг франчайзи
    const status = product.autoAccept ? "in_production" : "placed";

    return await ctx.db.insert("orders", {
      clientId: args.clientId,
      productId: args.productId,
      productName: product.name,
      status,
      autoAccepted: product.autoAccept,
      createdAt: Date.now(),
    });
  },
});

// Франчайзи принимает заказ
export const confirmOrder = mutation({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.orderId, { status: "in_production" });
  },
});

// Цех завершает заказ
export const completeOrder = mutation({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.orderId, { status: "done" });
  },
});

// Real-time подписки
export const getOrdersByStatus = query({
  args: { status: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("orders")
      .withIndex("by_status", q => q.eq("status", args.status as any))
      .collect();
  },
});

export const getClientOrders = query({
  args: { clientId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("orders")
      .filter(q => q.eq(q.field("clientId"), args.clientId))
      .collect();
  },
});
```

---

## Дизайн-система (общая для обоих)

```typescript
// constants/theme.ts - подключают оба разработчика
export const theme = {
  colors: {
    black: "#000000",
    white: "#FFFFFF",
    gray100: "#F5F5F5",
    gray300: "#D4D4D4",
    gray500: "#737373",
    gray700: "#404040",
  },
  typography: {
    heading: { fontFamily: "System", fontWeight: "700", textTransform: "uppercase" },
    body: { fontFamily: "System", fontWeight: "400" },
    caption: { fontFamily: "System", fontWeight: "300", letterSpacing: 2 },
  },
  spacing: { xs: 8, sm: 16, md: 24, lg: 40, xl: 64 },
  borderRadius: 2, // минимальное скругление
  borderWidth: 1,
};
```

---

## Экраны DEV 1: Франчайзи

### Дашборд (`franchisee/index.tsx`)

**Визуал:** Плотная сетка метрик вверху, список заказов внизу.

```
┌────────────────────────────────────┐
│ AVISHU                    СЕРИК А. │
│ Алматы, ул. Достык 89              │
├──────────────┬─────────────────────┤
│ ВЫРУЧКА      │ ПЛАН                │
│ 847,000 ₸    │ ████████░░ 84%      │
├──────────────┴─────────────────────┤
│ АКТИВНЫЕ ЗАКАЗЫ                    │
│ ─────────────────────────────────  │
│  [!] Айгерим К.   Платье   09:42  │
│      Асель М.     Блуза    вчера   │
│      Данияр С.    Рубашка  вчера   │
│ ─────────────────────────────────  │
│ READY-TO-STITCH (авто)             │
│  ✓  Мадина Т.   Футболка  09:51   │
└────────────────────────────────────┘
```

**Поведение:**
- `useQuery(api.orders.getOrdersByStatus, { status: "placed" })` - real-time новые заказы
- Новый заказ появляется без перезагрузки, с анимацией slide-in
- Заказы с `autoAccepted: true` показываются отдельно - серым, уже в работе

### Канбан (`franchisee/orders.tsx`)

Три колонки: НОВЫЕ / В ПОШИВЕ / ГОТОВО  
Карточка заказа - нажатие "Принять" вызывает `confirmOrder`

---

## Экраны DEV 1: Цех (`production/index.tsx`)

**Визуал:** Промышленный, крупный шрифт. Планшетный формат.

```
┌────────────────────────────────────┐
│ ЦЕХ AVISHU              10:24      │
│ ОЧЕРЕДЬ НА ПОШИВ                   │
│                                    │
│ ┌──────────────────────────────┐   │
│ │ АКТИВНАЯ ЗАДАЧА              │   │
│ │                              │   │
│ │  ПЛАТЬЕ "NOIR"               │   │
│ │  Айгерим К.                  │   │
│ │  Срок: сегодня               │   │
│ │                              │   │
│ │  ┌────────────────────────┐  │   │
│ │  │    ЗАВЕРШИТЬ ПОШИВ     │  │   │
│ │  └────────────────────────┘  │   │
│ └──────────────────────────────┘   │
│                                    │
│ СЛЕДУЮЩИЕ В ОЧЕРЕДИ                │
│ ─────────────────────────────────  │
│ Блуза "BLANC"       Асель М.       │
│ Рубашка "FORM"      Данияр С.      │
└────────────────────────────────────┘
```

**Поведение:**
- `useQuery(api.orders.getOrdersByStatus, { status: "in_production" })` - real-time
- Первый в очереди = активная задача
- Кнопка "Завершить" - большая, на всю ширину, черная
- При нажатии `completeOrder` - следующий поднимается автоматически
- Никакой навигации, никаких боковых меню - только очередь

---

## Экраны DEV 2: Клиент

### Витрина (`client/index.tsx`)

Баннер коллекции + сетка товаров 2 колонки.  
Стиль: журнальная верстка, UPPERCASE, черно-белое фото.

### Карточка товара

- Тип `in_stock`: кнопка "ДОБАВИТЬ В КОРЗИНУ"
- Тип `preorder`: кнопка "ПРЕДЗАКАЗ" + Badge "READY-TO-STITCH" если `autoAccept: true`
  - При autoAccept писать: "Пошив начнётся сразу после оформления"

### Трекинг заказа (`client/orders.tsx`)

Прогресс-бар с 4 шагами:

```
ОФОРМЛЕН → ПРИНЯТ → В ПОШИВЕ → ГОТОВО
   ●─────────○──────────○────────○
```

Для autoAccept заказов: шаг "ПРИНЯТ" пропускается визуально, стрелка прыгает сразу на "В ПОШИВЕ".

---

## KILLER FEATURE: Ready-to-Stitch

**Что это:** Товары с `autoAccept: true` в базе - заказ идёт напрямую в цех, минуя подтверждение франчайзи.

**Логика:** В `createOrder` mutation - одна строчка проверки флага.

**Визуальные маркеры:**
- На карточке товара: тонкий badge "READY-TO-STITCH" или "СРАЗУ В ПОШИВ"
- В дашборде франчайзи: такие заказы серым цветом в отдельной секции
- В трекинге клиента: статус меняется на "В ПОШИВЕ" без паузы на "ПРИНЯТ"

**Для питча:** Это не фича UX. Это бизнес-логика которая убирает узкое место.

---

## Seed данные (захардкодить для демо)

```typescript
// convex/seed.ts - запустить один раз
const products = [
  { name: "Платье NOIR", price: 45000, type: "preorder", autoAccept: false, daysToComplete: 12 },
  { name: "Блуза BLANC", price: 28000, type: "preorder", autoAccept: false, daysToComplete: 7 },
  { name: "Футболка FORM", price: 12000, type: "in_stock", autoAccept: true, daysToComplete: 2 },
  { name: "Рубашка LINE", price: 22000, type: "in_stock", autoAccept: true, daysToComplete: 3 },
];

const users = [
  { name: "Айгерим К.", role: "client", email: "client@demo.com" },
  { name: "Серик А.", role: "franchisee", email: "franchisee@demo.com" },
  { name: "Мастер", role: "production", email: "production@demo.com" },
];
```

**Пароль для всех на демо: `avishu2024`**

---

## Демо-сценарий (для презентации)

### Сценарий 1 - обычный заказ (показывает реалтайм)

1. Открыть три устройства / три вкладки
2. **[Клиент]** Войти как Айгерим, открыть каталог, выбрать "Платье NOIR", оформить заказ
3. **[Франчайзи]** Наблюдатели видят: заказ появился в "НОВЫЕ" без перезагрузки
4. **[Франчайзи]** Серик нажимает "Принять"
5. **[Цех]** Заказ появился в очереди
6. **[Цех]** Мастер нажимает "Завершить пошив"
7. **[Клиент]** Статус у Айгерим стал "ГОТОВО"

*Слова:* "Три человека, разные города, один процесс. Ноль звонков."

### Сценарий 2 - Ready-to-Stitch (показывает инсайт)

1. **[Клиент]** Оформить "Футболка FORM" (autoAccept)
2. **[Клиент + Цех]** Статус сразу "В ПОШИВЕ", в цеху появился без участия франчайзи
3. **[Франчайзи]** Заказ виден в дашборде серым - "принят автоматически"

*Слова:* "Базовые позиции не должны ждать. Узкое место исчезает."

---

## Приоритет задач

### Час 1-2 (вместе)
- [ ] Инициализировать Expo + Convex
- [ ] Написать schema.ts
- [ ] Написать orders.ts mutations/queries
- [ ] Сделать seed данные
- [ ] Настроить auth роутинг по ролям
- [ ] Зафиксировать theme.ts

### Час 3-5 (параллельно)
- **DEV 1:** Экран цеха (приоритет - он самый важный визуально)
- **DEV 1:** Дашборд франчайзи + real-time список
- **DEV 2:** Каталог + карточка товара
- **DEV 2:** Экран создания заказа (вызов `createOrder`)

### Час 6-8
- **DEV 1:** Ready-to-Stitch флаг + логика в mutation
- **DEV 2:** Трекинг заказа клиента (real-time статус)
- Оба: полировка UI под дизайн-код AVISHU

### Час 9+ (если есть время)
- Анимации переходов статусов
- Экран "Franchise Kit" у франчайзи (заглушка с нарративом)
- Push-уведомления (опционально)

---

## Питч-фраза

> "Когда AVISHU открывает десятый магазин - франчайзи получает не папку с инструкциями. Он получает работающую операционную систему. Клиент в Алматы и клиент в Астане получают идентичный опыт. Это и есть масштабирование бренда."
