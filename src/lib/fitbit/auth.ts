import { env } from "../../config/env.js";
import type { FitbitOAuthTokenResponse } from "./types.js";

const FITBIT_AUTH_URL = "https://www.fitbit.com/oauth2/authorize";
const FITBIT_TOKEN_URL = "https://api.fitbit.com/oauth2/token";

const SCOPES = ["sleep", "weight", "activity", "nutrition"].join(" ");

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
