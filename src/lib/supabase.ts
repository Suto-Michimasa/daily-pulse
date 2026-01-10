// TODO: Phase 2 で実装
// Supabase クライアントの初期化と DB 操作関数

import { env } from "../config/env.js";

// Supabase クライアントは @supabase/supabase-js をインストール後に実装
// pnpm add @supabase/supabase-js

export const supabaseConfig = {
  url: env.supabase.url,
  anonKey: env.supabase.anonKey,
  serviceRoleKey: env.supabase.serviceRoleKey,
};

// プレースホルダー: Phase 2 で実装
export function getSupabaseClient() {
  throw new Error("Not implemented yet. Run: pnpm add @supabase/supabase-js");
}
