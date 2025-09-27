import { mutation, type MutationCtx, query } from "./_generated/server"
import { v } from "convex/values"

export const getSessionbyShop = query({
  args: {
    shop: v.string(),
  },
  handler: async (ctx, { shop }) => {
    const maybeSessions = await ctx.db.query("sessions").withIndex(
      "byShop",
      (q) => q.eq("shop", shop),
    ).collect()
    if (maybeSessions === null) {
      return []
    }
    const sessions = maybeSessions.map((session) => ({
      id: session.sessionId,
      shop: session.shop,
      state: session.state,
      isOnline: session.isOnline,
      scope: session.scope ? session.scope : false,
      expires: session.expires ? session.expires : false,
      accessToken: session.accessToken ? session.accessToken : false,
    }))
    return sessions
  },
})

export const getSessionById = query({
  args: {
    sessionId: v.string(),
  },
  handler: async (ctx, { sessionId }) => {
    const session = await ctx.db.query("sessions").withIndex(
      "bySessionId",
      (q) => q.eq("sessionId", sessionId),
    ).first()
    if (session === null) return null
    return {
      id: session.sessionId,
      shop: session.shop,
      state: session.state,
      isOnline: session.isOnline,
      scope: session.scope,
      expires: session.expires,
      accessToken: session.accessToken,
      emailVerified: session.emailVerified,
    }
  },
})

export const storeSession = mutation({
  args: {
    id: v.string(),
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
  },
  handler: async (ctx, args) => {
    const existingSession = await ctx.db
      .query("sessions")
      .withIndex("bySessionId", (q) => q.eq("sessionId", args.id))
      .first()

    if (existingSession) {
      // Update existing session
      await ctx.db.patch(existingSession._id, {
        shop: args.shop,
        state: args.state,
        isOnline: args.isOnline,
        scope: args.scope,
        expires: args.expires
          ? new Date(args.expires).toISOString()
          : undefined,
        accessToken: args.accessToken,
        userId: args.userId,
        firstName: args.firstName,
        lastName: args.lastName,
        email: args.email,
        accountOwner: args.accountOwner,
        locale: args.locale,
        collaborator: args.collaborator,
      })
      return existingSession._id
    } else {
      // Insert new session
      return await ctx.db.insert("sessions", {
        sessionId: args.id,
        shop: args.shop,
        state: args.state,
        isOnline: args.isOnline,
        scope: args.scope,
        expires: args.expires
          ? new Date(args.expires).toISOString()
          : undefined,
        accessToken: args.accessToken,
        userId: args.userId,
        firstName: args.firstName,
        lastName: args.lastName,
        email: args.email,
        accountOwner: args.accountOwner,
        locale: args.locale,
        collaborator: args.collaborator,
      })
    }
  },
})

export const clearSession = mutation({
  args: {
    sessionId: v.string(),
  },
  handler: async (ctx, { sessionId }) => {
    const deleted = await deleteSession(ctx, { sessionId })
    return deleted
  },
})

export const clearMultipleSessions = mutation({
  args: {
    sessionIds: v.array(v.string()),
  },
  handler: async (ctx, { sessionIds }) => {
    await Promise.all(
      sessionIds.map(async (shopId) =>
        deleteSession(ctx, { sessionId: shopId })
      ),
    )
    return true
  },
})

//helper
async function deleteSession(
  ctx: MutationCtx,
  { sessionId }: { sessionId: string },
) {
  const maybeSession = await ctx.db.query("sessions").withIndex(
    "bySessionId",
    (q) => q.eq("sessionId", sessionId),
  ).first()

  if (maybeSession === null) {
    return true
  }
  await ctx.db.delete(maybeSession._id)
  return true
}
