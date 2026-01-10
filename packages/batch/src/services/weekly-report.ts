// TODO: Phase 7 で実装
// 週次レポートの生成と通知

import type { WeeklyReport } from "../types/index.js";

/**
 * 週次レポートを生成
 */
export async function generateWeeklyReport(
  _startDate: string,
  _endDate: string
): Promise<WeeklyReport> {
  throw new Error("Not implemented yet");
}

/**
 * 週次レポートを Slack 通知用にフォーマット
 */
export function formatWeeklyReportMessage(_report: WeeklyReport): string {
  throw new Error("Not implemented yet");
}
