import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

export const sessionFields = v.object({
  shop: v.string(),
  state: v.string(),
  isOnline: v.boolean(),
  scope: v.optional(v.string()),
  expires: v.optional(v.string()),
  accessToken: v.optional(v.string()),
  userId: v.optional(v.string()),
  firstName: v.optional(v.string()),
  lastName: v.optional(v.string()),
  email: v.optional(v.string()),
  accountOwner: v.optional(v.boolean()),
  locale: v.optional(v.string()),
  collaborator: v.optional(v.boolean()),
  emailVerified: v.optional(v.boolean()),
  sessionId: v.string(),
})

export const productFields = v.object({
  shopifyId: v.string(),
  title: v.string(),
  shop: v.string(),
  shopId: v.id("sessionFields"),
  bundleId: v.id("bundles"),
})
export const bundleFields = v.object({
  shopifyId: v.string(),
  title: v.string(),
  shop: v.optional(v.string()),
  shopId: v.string(),
})

const schema = defineSchema({
  sessions: defineTable(sessionFields)
    .index("bySessionId", ["sessionId"])
    .index("byShop", ["shop"]),
  bundles: defineTable(bundleFields)
    .index("byShopifyId", ["shopifyId"])
    .index("byShopId", ["shopId"])
    .index("byShop", ["shop"]),
  products: defineTable(productFields)
    .index("byShopifyId", ["shopifyId"])
    .index("byShop", ["shop"])
    .index("byBundleId", ["bundleId"]),
})

export default schema
