// TODO: Phase 7 で実装
// Claude API クライアント

import { env } from "../config/env.js";

// Claude クライアントは @anthropic-ai/sdk をインストール後に実装
// pnpm add @anthropic-ai/sdk

export const anthropicConfig = {
  apiKey: env.anthropic.apiKey,
};

// プレースホルダー: Phase 7 で実装
export function generateComment(_context: string): Promise<string> {
  throw new Error("Not implemented yet. Run: pnpm add @anthropic-ai/sdk");
}
