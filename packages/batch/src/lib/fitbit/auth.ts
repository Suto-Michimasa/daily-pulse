import { env } from "../../config/env.js";
import { getFitbitTokens, saveFitbitTokens } from "../supabase.js";
import { FitbitClient } from "./client.js";
import type { FitbitOAuthTokenResponse } from "./types.js";

const FITBIT_AUTH_URL = "https://www.fitbit.com/oauth2/authorize";
const FITBIT_TOKEN_URL = "https://api.fitbit.com/oauth2/token";

const SCOPES = ["sleep", "weight", "activity", "nutrition"].join(" ");

/**
 * 再認証が必要なエラー
 */
export class FitbitReauthRequiredError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FitbitReauthRequiredError";
  }
}

/**
 * Fitbit OAuth 認証 URL を生成
 */
export function getAuthorizationUrl(): string {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: env.fitbit.clientId,
    redirect_uri: env.fitbit.redirectUri,
    scope: SCOPES,
  });

  return `${FITBIT_AUTH_URL}?${params.toString()}`;
}

/**
 * 認可コードからアクセストークンを取得
 */
export async function exchangeCodeForTokens(
  code: string
): Promise<FitbitOAuthTokenResponse> {
  const credentials = Buffer.from(
    `${env.fitbit.clientId}:${env.fitbit.clientSecret}`
  ).toString("base64");

  const response = await fetch(FITBIT_TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: env.fitbit.redirectUri,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to exchange code for tokens: ${error}`);
  }

  return response.json() as Promise<FitbitOAuthTokenResponse>;
}

/**
 * リフレッシュトークンでアクセストークンを更新
 */
export async function refreshAccessToken(
  refreshToken: string
): Promise<FitbitOAuthTokenResponse> {
  const credentials = Buffer.from(
    `${env.fitbit.clientId}:${env.fitbit.clientSecret}`
  ).toString("base64");

  const response = await fetch(FITBIT_TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to refresh access token: ${error}`);
  }

  return response.json() as Promise<FitbitOAuthTokenResponse>;
}

/**
 * 有効な FitbitClient を取得
 * トークンが期限切れの場合は自動的にリフレッシュ
 */
export async function getValidFitbitClient(): Promise<FitbitClient> {
  const tokens = await getFitbitTokens();

  if (!tokens) {
    throw new FitbitReauthRequiredError("Fitbit tokens not found.");
  }

  const expiresAt = new Date(tokens.expires_at);
  const now = new Date();

  // 5分前に期限切れとみなす（バッファ）
  const bufferMs = 5 * 60 * 1000;

  if (expiresAt.getTime() - bufferMs <= now.getTime()) {
    console.log("[Auth] Token expired, refreshing...");

    try {
      const newTokens = await refreshAccessToken(tokens.refresh_token);

      await saveFitbitTokens({
        accessToken: newTokens.access_token,
        refreshToken: newTokens.refresh_token,
        expiresAt: new Date(Date.now() + newTokens.expires_in * 1000),
        fitbitUserId: newTokens.user_id,
        scope: newTokens.scope,
      });

      console.log("[Auth] Token refreshed successfully");
      return new FitbitClient(newTokens.access_token);
    } catch (error) {
      throw new FitbitReauthRequiredError(
        `Token refresh failed: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  return new FitbitClient(tokens.access_token);
}
