import { mutation } from "./_generated/server";

export const seedData = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if data already exists
    const existingProducts = await ctx.db.query("products").first();
    if (existingProducts) return;

    // Products
    await ctx.db.insert("products", {
      name: "Платье NOIR",
      type: "preorder",
      autoAccept: false,
      price: 45000,
      daysToComplete: 12,
      imageUrl: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400",
    });
    await ctx.db.insert("products", {
      name: "Блуза BLANC",
      type: "preorder",
      autoAccept: false,
      price: 28000,
      daysToComplete: 7,
      imageUrl: "https://images.unsplash.com/photo-1598554747436-c9293d6a588f?w=400",
    });
    await ctx.db.insert("products", {
      name: "Футболка FORM",
      type: "in_stock",
      autoAccept: true,
      price: 12000,
      daysToComplete: 2,
      imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400",
    });
    await ctx.db.insert("products", {
      name: "Рубашка LINE",
      type: "in_stock",
      autoAccept: true,
      price: 22000,
      daysToComplete: 3,
      imageUrl: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400",
    });

    // Users
    await ctx.db.insert("users", {
      name: "Айгерим К.",
      role: "client",
      email: "client@demo.com",
    });
    await ctx.db.insert("users", {
      name: "Серик А.",
      role: "franchisee",
      email: "franchisee@demo.com",
    });
    await ctx.db.insert("users", {
      name: "Мастер",
      role: "production",
      email: "production@demo.com",
    });
  },
});
