import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useCart, Measurements } from "@/context/cart";
import { useUser } from "@/context/user";
import { feedbackCheckout } from "@/utils/feedback";
import {
  colors,
  spacing,
  borderRadius,
  borderWidth,
} from "@/constants/avishu-theme";

const SIZES = ["XS", "S", "M", "L", "XL"] as const;

export default function CartScreen() {
  const { items, remove, clear, totalPrice, setMeasurements } = useCart();
  const router = useRouter();
  const { user } = useUser();
  const createOrder = useMutation(api.orders.createOrder);
  const [placing, setPlacing] = useState(false);

  async function handleCheckout() {
    if (!user || items.length === 0) return;
    setPlacing(true);
    try {
      await Promise.all(
        items.map((item) =>
          createOrder({
            clientId: user!._id,
            productId: item.product._id,
            measurements: item.measurements,
          }),
        ),
      );
      feedbackCheckout();
      clear();
      router.replace("/client/orders");
    } catch {
      Alert.alert("Ошибка", "Не удалось оформить заказы");
    } finally {
      setPlacing(false);
    }
  }

  if (items.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>КОРЗИНА ПУСТА</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.emptyLink}>← ВЕРНУТЬСЯ В КАТАЛОГ</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.product._id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => (
          <View style={styles.itemBlock}>
            <View style={styles.row}>
              <Image
                source={{ uri: item.product.imageUrl }}
                style={styles.image}
                resizeMode="cover"
              />
              <View style={styles.info}>
                <Text style={styles.name}>{item.product.name}</Text>
                {item.product.autoAccept && (
                  <Text style={styles.rts}>READY-TO-STITCH</Text>
                )}
                <Text style={styles.price}>
                  {item.product.price.toLocaleString("ru-KZ")} ₸
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => remove(item.product._id)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.removeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            {item.product.type === "preorder" && (
              <MeasurementsForm
                value={item.measurements}
                onChange={(m) => setMeasurements(item.product._id, m)}
              />
            )}
          </View>
        )}
        ListFooterComponent={
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>ИТОГО</Text>
            <Text style={styles.totalPrice}>
              {totalPrice.toLocaleString("ru-KZ")} ₸
            </Text>
          </View>
        }
      />

      <View style={styles.cta}>
        <TouchableOpacity
          style={[styles.button, placing && styles.buttonDisabled]}
          onPress={handleCheckout}
          disabled={placing || !user}
          activeOpacity={0.8}
        >
          {placing ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.buttonText}>ОФОРМИТЬ ЗАКАЗ</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

function MeasurementsForm({
  value,
  onChange,
}: {
  value: Measurements | undefined;
  onChange: (m: Measurements) => void;
}) {
  const m = value ?? {};
  const [custom, setCustom] = useState(!!m.height);

  function update(patch: Partial<Measurements>) {
    onChange({ ...m, ...patch });
  }

  return (
    <View style={styles.mForm}>
      <Text style={styles.mTitle}>МЕРКИ</Text>

      {/* Size selector */}
      <View style={styles.sizeRow}>
        {SIZES.map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.sizeBtn, m.size === s && styles.sizeBtnActive]}
            onPress={() => update({ size: m.size === s ? undefined : s })}
            activeOpacity={0.7}
          >
            <Text style={[styles.sizeBtnText, m.size === s && styles.sizeBtnTextActive]}>
              {s}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Toggle custom measurements */}
      <TouchableOpacity
        style={styles.customToggle}
        onPress={() => setCustom((v) => !v)}
        activeOpacity={0.7}
      >
        <Text style={styles.customToggleText}>
          {custom ? "− СКРЫТЬ ТОЧНЫЕ МЕРКИ" : "+ ТОЧНЫЕ МЕРКИ"}
        </Text>
      </TouchableOpacity>

      {custom && (
        <View style={styles.customFields}>
          <MeasurementField
            label="РОСТ"
            unit="см"
            value={m.height}
            onChange={(v) => update({ height: v })}
          />
          <MeasurementField
            label="ГРУДЬ"
            unit="см"
            value={m.chest}
            onChange={(v) => update({ chest: v })}
          />
          <MeasurementField
            label="ТАЛИЯ"
            unit="см"
            value={m.waist}
            onChange={(v) => update({ waist: v })}
          />
          <MeasurementField
            label="БЁДРА"
            unit="см"
            value={m.hips}
            onChange={(v) => update({ hips: v })}
          />
          <View style={styles.notesField}>
            <Text style={styles.fieldLabel}>ПОЖЕЛАНИЯ</Text>
            <TextInput
              style={styles.notesInput}
              value={m.notes ?? ""}
              onChangeText={(t) => update({ notes: t || undefined })}
              placeholder="особые пожелания..."
              placeholderTextColor={colors.gray300}
              multiline
              numberOfLines={2}
            />
          </View>
        </View>
      )}
    </View>
  );
}

function MeasurementField({
  label,
  unit,
  value,
  onChange,
}: {
  label: string;
  unit: string;
  value: number | undefined;
  onChange: (v: number | undefined) => void;
}) {
  return (
    <View style={styles.fieldRow}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.fieldInputWrap}>
        <TextInput
          style={styles.fieldInput}
          value={value !== undefined ? String(value) : ""}
          onChangeText={(t) => {
            const n = parseFloat(t);
            onChange(isNaN(n) ? undefined : n);
          }}
          keyboardType="numeric"
          placeholder="—"
          placeholderTextColor={colors.gray300}
        />
        <Text style={styles.fieldUnit}>{unit}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  list: {
    padding: spacing.sm,
    paddingBottom: spacing.lg,
  },
  separator: {
    height: borderWidth,
    backgroundColor: colors.gray300,
    marginVertical: spacing.sm,
  },
  itemBlock: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  image: {
    width: 72,
    height: 96,
    backgroundColor: colors.gray100,
    borderRadius,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    color: colors.black,
    textTransform: "uppercase",
  },
  rts: {
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 2,
    color: colors.gray500,
  },
  price: {
    fontSize: 14,
    color: colors.black,
    marginTop: 4,
  },
  removeBtn: {
    fontSize: 14,
    color: colors.gray500,
    padding: 4,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: borderWidth,
    borderTopColor: colors.black,
  },
  totalLabel: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 3,
    color: colors.black,
  },
  totalPrice: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.black,
  },
  cta: {
    padding: spacing.sm,
    borderTopWidth: borderWidth,
    borderTopColor: colors.gray300,
    backgroundColor: colors.white,
  },
  button: {
    backgroundColor: colors.black,
    paddingVertical: spacing.sm,
    alignItems: "center",
    borderRadius,
  },
  buttonDisabled: {
    backgroundColor: colors.gray500,
  },
  buttonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 3,
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.white,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 4,
    color: colors.black,
  },
  emptyLink: {
    fontSize: 11,
    letterSpacing: 2,
    color: colors.gray500,
  },
  // Measurements form
  mForm: {
    borderWidth,
    borderColor: colors.gray300,
    borderRadius,
    padding: spacing.xs,
    gap: spacing.xs,
  },
  mTitle: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 3,
    color: colors.gray500,
  },
  sizeRow: {
    flexDirection: "row",
    gap: 6,
  },
  sizeBtn: {
    width: 36,
    height: 36,
    borderWidth,
    borderColor: colors.gray300,
    borderRadius,
    alignItems: "center",
    justifyContent: "center",
  },
  sizeBtnActive: {
    backgroundColor: colors.black,
    borderColor: colors.black,
  },
  sizeBtnText: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.gray500,
  },
  sizeBtnTextActive: {
    color: colors.white,
  },
  customToggle: {
    paddingVertical: 4,
  },
  customToggleText: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 2,
    color: colors.black,
  },
  customFields: {
    gap: spacing.xs,
  },
  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  fieldLabel: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    color: colors.gray500,
    flex: 1,
  },
  fieldInputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderBottomWidth: borderWidth,
    borderBottomColor: colors.gray300,
    paddingBottom: 2,
    minWidth: 64,
  },
  fieldInput: {
    fontSize: 13,
    color: colors.black,
    textAlign: "right",
    flex: 1,
    padding: 0,
  },
  fieldUnit: {
    fontSize: 10,
    color: colors.gray500,
  },
  notesField: {
    gap: 4,
  },
  notesInput: {
    fontSize: 12,
    color: colors.black,
    borderWidth,
    borderColor: colors.gray300,
    borderRadius,
    padding: spacing.xs,
    minHeight: 48,
    textAlignVertical: "top",
  },
});
