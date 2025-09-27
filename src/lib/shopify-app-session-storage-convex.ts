import "@shopify/shopify-api/adapters/node"
import { Session } from "@shopify/shopify-api"
import type { SessionStorage } from "@shopify/shopify-app-session-storage"
import type { ConvexHttpClient } from "convex/browser"
import { api } from "#/_generated/api"

export class ConvexSessionStorage implements SessionStorage {
  convex

  constructor(convex: ConvexHttpClient) {
    this.convex = convex
  }

  async storeSession(session: Session): Promise<boolean> {
    const {
      id,
      shop,
      state,
      isOnline,
      scope,
      expires,
    } = session

    await this.convex.mutation(api.sessions.storeSession, {
      id,
      shop,
      state,
      isOnline,
      scope,
      expires: expires ? new Date(expires?.getTime()).toISOString() : undefined,
      accessToken: session.accessToken || "",
      userId: session.onlineAccessInfo?.associated_user?.id?.toString(),
      firstName: session.onlineAccessInfo?.associated_user?.first_name,
      lastName: session.onlineAccessInfo?.associated_user?.last_name,
      email: session.onlineAccessInfo?.associated_user?.email,
      accountOwner: session.onlineAccessInfo?.associated_user?.account_owner,
      locale: session.onlineAccessInfo?.associated_user?.locale,
      collaborator: session.onlineAccessInfo?.associated_user?.collaborator,
    })
    return true
  }
  async loadSession(id: string): Promise<Session | undefined> {
    const sessionData = await this.convex.query(api.sessions.getSessionById, {
      sessionId: id,
    })

    if (!sessionData) {
      return undefined
    }

    // Check if session is expired
    if (sessionData.expires && sessionData.expires < new Date().toISOString()) {
      await this.deleteSession(id)
      return undefined
    }

    const session = new Session({
      id: sessionData.id,
      shop: sessionData.shop,
      state: sessionData.state,
      isOnline: sessionData.isOnline,
      scope: sessionData.scope,
      expires: sessionData.expires ? new Date(sessionData.expires) : undefined,
      accessToken: sessionData.accessToken,
    })

    return session
  }
  async deleteSession(id: string): Promise<boolean> {
    return await this.convex.mutation(api.sessions.clearSession, {
      sessionId: id,
    })
  }
  async deleteSessions(ids: string[]): Promise<boolean> {
    return await this.convex.mutation(api.sessions.clearMultipleSessions, {
      sessionIds: ids,
    })
  }

  async findSessionsByShop(shop: string): Promise<Session[]> {
    const sessions = await this.convex.query(api.sessions.getSessionbyShop, {
      shop,
    })

    const shopifySessions = sessions.map((
      session,
    ) => (Session.fromPropertyArray(Object.entries(session))))

    return shopifySessions
  }
}
