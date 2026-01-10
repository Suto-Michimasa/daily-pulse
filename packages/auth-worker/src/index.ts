import { createClient } from "@supabase/supabase-js";
import { Hono } from "hono";

type Bindings = {
  FITBIT_CLIENT_ID: string;
  FITBIT_CLIENT_SECRET: string;
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
};

const app = new Hono<{ Bindings: Bindings }>();

/**
 * 認証開始 - Fitbit OAuth URL にリダイレクト
 */
app.get("/auth", (c) => {
  const redirectUri = new URL("/callback", c.req.url).toString();
  const scopes = ["sleep", "weight", "activity", "nutrition"].join(" ");

  const authUrl = new URL("https://www.fitbit.com/oauth2/authorize");
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("client_id", c.env.FITBIT_CLIENT_ID);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("scope", scopes);

  return c.redirect(authUrl.toString());
});

/**
 * OAuth コールバック - トークン取得して Supabase に保存
 */
app.get("/callback", async (c) => {
  const code = c.req.query("code");
  const error = c.req.query("error");

  if (error) {
    return c.html(`<h1>認証エラー</h1><p>${error}</p>`, 400);
  }

  if (!code) {
    return c.html("<h1>認証コードがありません</h1>", 400);
  }

  const redirectUri = new URL("/callback", c.req.url).toString();

  // トークン取得
  const credentials = btoa(
    `${c.env.FITBIT_CLIENT_ID}:${c.env.FITBIT_CLIENT_SECRET}`
  );

  const tokenResponse = await fetch("https://api.fitbit.com/oauth2/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    }),
  });

  if (!tokenResponse.ok) {
    const errorText = await tokenResponse.text();
    return c.html(`<h1>トークン取得エラー</h1><pre>${errorText}</pre>`, 500);
  }

  const tokens = (await tokenResponse.json()) as {
    access_token: string;
    refresh_token: string;
    expires_in: number;
    user_id: string;
    scope: string;
  };

  // Supabase に保存
  const supabase = createClient(
    c.env.SUPABASE_URL,
    c.env.SUPABASE_SERVICE_ROLE_KEY
  );

  const expiresAt = new Date(Date.now() + tokens.expires_in * 1000);

  const { error: dbError } = await supabase.from("fitbit_tokens").upsert(
    {
      user_id: "default",
      fitbit_user_id: tokens.user_id,
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expires_at: expiresAt.toISOString(),
      scope: tokens.scope,
    },
    { onConflict: "user_id" }
  );

  if (dbError) {
    return c.html(`<h1>DB保存エラー</h1><pre>${dbError.message}</pre>`, 500);
  }

  return c.html(`
    <h1>認証成功</h1>
    <p>Fitbit アカウントが連携されました。</p>
    <p>このウィンドウを閉じてください。</p>
  `);
});

/**
 * ヘルスチェック
 */
app.get("/", (c) => {
  return c.json({ status: "ok", service: "daily-pulse-auth" });
});

export default app;
