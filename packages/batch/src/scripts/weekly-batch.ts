/**
 * 週次バッチ処理
 *
 * 毎週日曜 21:00 (JST) に GitHub Actions から実行
 *
 * 処理内容:
 * 1. 週間データを集計
 * 2. LLM で傾向分析
 * 3. Slack に週次レポートを通知
 */

import "dotenv/config";

// TODO: Phase 7 で実装

async function main() {
  console.log("=== 週次バッチ処理 ===\n");

  const today = new Date();
  const endDate = today.toISOString().split("T")[0];

  // 7日前を計算
  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - 6);
  const startDateStr = startDate.toISOString().split("T")[0];

  console.log("対象期間:", startDateStr, "〜", endDate);

  // TODO: 実装
  // 1. 週間データを Supabase から取得
  // 2. 統計を計算（平均睡眠時間、平均タンパク質など）
  // 3. LLM で傾向分析
  // 4. Slack に週次レポートを通知

  console.log("\n週次バッチ処理が完了しました");
}

main().catch((error) => {
  console.error("週次バッチ処理でエラーが発生しました:", error);
  process.exit(1);
});
