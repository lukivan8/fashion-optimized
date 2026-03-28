import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    name: v.string(),
    role: v.union(
      v.literal("client"),
      v.literal("franchisee"),
      v.literal("production"),
    ),
    email: v.string(),
  }),

  products: defineTable({
    name: v.string(),
    price: v.number(),
    imageUrl: v.string(),
    type: v.union(v.literal("in_stock"), v.literal("preorder")),
    autoAccept: v.boolean(),
    daysToComplete: v.number(),
  }),

  orders: defineTable({
    clientId: v.id("users"),
    franchiseeId: v.id("users"),
    productId: v.id("products"),
    productName: v.string(),
    status: v.union(
      v.literal("placed"),
      v.literal("confirmed"),
      v.literal("in_production"),
      v.literal("done"),
    ),
    autoAccepted: v.boolean(),
    price: v.optional(v.number()),
    measurements: v.optional(
      v.object({
        size: v.optional(v.union(v.literal("XS"), v.literal("S"), v.literal("M"), v.literal("L"), v.literal("XL"))),
        height: v.optional(v.number()),
        chest: v.optional(v.number()),
        waist: v.optional(v.number()),
        hips: v.optional(v.number()),
        notes: v.optional(v.string()),
      }),
    ),
    createdAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_clientId", ["clientId"])
    .index("by_franchiseeId", ["franchiseeId"]),
});
