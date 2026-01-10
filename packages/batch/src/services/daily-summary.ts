// TODO: Phase 6 で実装
// 日次サマリーの生成と通知

import type { DailySummary } from "../types/index.js";

/**
 * 日次サマリーを生成
 */
export async function generateDailySummary(
  _date: string
): Promise<DailySummary> {
  throw new Error("Not implemented yet");
}

/**
 * 日次サマリーを Slack 通知用にフォーマット
 */
export function formatDailySummaryMessage(_summary: DailySummary): string {
  throw new Error("Not implemented yet");
}
