import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createOrder = mutation({
  args: {
    clientId: v.id("users"),
    productId: v.id("products"),
  },
  handler: async (ctx, args) => {
    const product = await ctx.db.get(args.productId);
    if (!product) throw new Error("Product not found");

    const franchisee = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("role"), "franchisee"))
      .first();
    if (!franchisee) throw new Error("No franchisee found");

    const autoAccepted = product.autoAccept;

    return await ctx.db.insert("orders", {
      clientId: args.clientId,
      franchiseeId: franchisee._id,
      productId: args.productId,
      productName: product.name,
      status: autoAccepted ? "in_production" : "placed",
      autoAccepted,
      createdAt: Date.now(),
    });
  },
});

export const confirmOrder = mutation({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.orderId, { status: "in_production" });
  },
});

export const completeOrder = mutation({
  args: { orderId: v.id("orders") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.orderId, { status: "done" });
  },
});

export const getOrdersByStatus = query({
  args: {
    status: v.union(
      v.literal("placed"),
      v.literal("confirmed"),
      v.literal("in_production"),
      v.literal("done"),
    ),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("orders")
      .withIndex("by_status", (q) => q.eq("status", args.status))
      .collect();
  },
});

export const getClientOrders = query({
  args: { clientId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("orders")
      .withIndex("by_clientId", (q) => q.eq("clientId", args.clientId))
      .collect();
  },
});
