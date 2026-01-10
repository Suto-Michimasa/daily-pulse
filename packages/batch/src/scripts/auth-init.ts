/**
 * Fitbit OAuth 初回認証スクリプト
 *
 * 使用方法:
 * 1. pnpm auth-init を実行
 * 2. 表示された URL をブラウザで開く
 * 3. Fitbit でログイン・認可
 * 4. 自動的にコールバックを受け取りトークンを取得
 */

import "dotenv/config";
import { createServer } from "node:http";
import { URL } from "node:url";
import {
  exchangeCodeForTokens,
  getAuthorizationUrl,
} from "../lib/fitbit/index.js";
import { saveFitbitTokens } from "../lib/supabase.js";

async function main() {
  console.log("=== Fitbit OAuth 初回認証 ===\n");

  const authUrl = getAuthorizationUrl();
  console.log("以下の URL をブラウザで開いてください:\n");
  console.log(authUrl);
  console.log("\n認可後、リダイレクトを待機中...\n");

  // ローカルサーバーでコールバックを受け取る
  const code = await waitForCallback();

  console.log("\n認可コードを受け取りました。トークンを取得中...\n");

  const tokens = await exchangeCodeForTokens(code);

  console.log("=== トークン取得成功 ===\n");
  console.log("Access Token:", `${tokens.access_token.substring(0, 20)}...`);
  console.log("Refresh Token:", `${tokens.refresh_token.substring(0, 20)}...`);
  console.log("Expires In:", tokens.expires_in, "seconds");
  console.log("User ID:", tokens.user_id);

  // Supabase に保存
  console.log("\nSupabase にトークンを保存中...");
  await saveFitbitTokens({
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiresAt: new Date(Date.now() + tokens.expires_in * 1000),
    fitbitUserId: tokens.user_id,
    scope: tokens.scope,
  });

  console.log("トークンを Supabase に保存しました！");
  console.log("\nこれで pnpm daily-batch を実行できます。");
}

function waitForCallback(): Promise<string> {
  return new Promise((resolve, reject) => {
    const server = createServer((req, res) => {
      const url = new URL(req.url ?? "", "http://localhost:3000");
      const code = url.searchParams.get("code");

      if (code) {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end("<h1>認証成功！このウィンドウを閉じてください。</h1>");
        server.close();
        resolve(code);
      } else {
        res.writeHead(400, { "Content-Type": "text/html; charset=utf-8" });
        res.end("<h1>認証に失敗しました</h1>");
      }
    });

    server.listen(3000, () => {
      console.log("コールバックサーバーが localhost:3000 で起動しました");
    });

    server.on("error", reject);

    // 5分でタイムアウト
    setTimeout(
      () => {
        server.close();
        reject(new Error("認証がタイムアウトしました"));
      },
      5 * 60 * 1000
    );
  });
}

main().catch(console.error);
