/**
 * 日次バッチ処理
 *
 * 毎日 22:00 (JST) に GitHub Actions から実行
 *
 * 処理内容:
 * 1. Fitbit API からデータ取得
 * 2. データを Supabase に保存
 * 3. 評価ロジックを適用
 * 4. Slack に通知
 */

import { env } from "../config/env.js";
import {
  FitbitReauthRequiredError,
  getValidFitbitClient,
} from "../lib/fitbit/auth.js";
import { sendDailySummary, sendSlackText } from "../lib/slack.js";
import {
  getDailyActivitySummary,
  getNutritionLog,
  getSleepLog,
  getWeightLogs,
  saveDailySummary,
} from "../lib/supabase.js";
import { fetchAndSaveData } from "../services/data-fetcher.js";
import { evaluateDaily } from "../services/evaluator.js";

async function main() {
  console.log("=== 日次バッチ処理 ===\n");

  // 対象日を決定（引数があればその日、なければ今日）
  const targetDate = process.argv[2] || new Date().toISOString().split("T")[0];
  console.log("対象日:", targetDate);

  // 1. 有効なトークンで FitbitClient を取得
  console.log("\n[1/4] Fitbit 認証を確認中...");
  const client = await getValidFitbitClient();
  console.log("認証 OK");

  // 2. データを取得して Supabase に保存
  console.log("\n[2/4] Fitbit API からデータを取得中...");
  const result = await fetchAndSaveData(client, targetDate);

  console.log("\nデータ取得結果:");
  console.log(`  睡眠: ${result.sleep ? "✓" : "✗"}`);
  console.log(`  食事: ${result.nutrition ? "✓" : "✗"}`);
  console.log(`  体重: ${result.weight ? "✓" : "✗"}`);
  console.log(`  運動: ${result.activity ? "✓" : "✗"}`);

  if (result.errors.length > 0) {
    console.log("\nエラー:");
    for (const error of result.errors) {
      console.log(`  - ${error}`);
    }
  }

  // 3. 評価ロジックを適用
  console.log("\n[3/4] 評価を計算中...");
  const sleepLog = await getSleepLog(targetDate);
  const nutritionLog = await getNutritionLog(targetDate);
  const activitySummary = await getDailyActivitySummary(targetDate);
  const weightLogs = await getWeightLogs(targetDate);
  // 体重は最新のものを使用（複数計測がある場合）
  const latestWeight = weightLogs.length > 0 ? weightLogs[weightLogs.length - 1] : null;

  const evaluation = evaluateDaily(sleepLog, nutritionLog);

  console.log("\n評価結果:");
  console.log(`  睡眠: ${evaluation.sleepRating ?? "データなし"}`);
  console.log(`  食事: ${evaluation.nutritionRating}`);

  // 評価結果を保存
  await saveDailySummary({
    date: targetDate,
    sleep_rating: evaluation.sleepRating,
    nutrition_rating: evaluation.nutritionRating,
    notified_at: new Date().toISOString(),
  });
  console.log("\n評価を保存しました");

  // 4. Slack 通知
  console.log("\n[4/4] Slack に通知中...");
  await sendDailySummary(
    targetDate,
    evaluation,
    sleepLog,
    nutritionLog,
    activitySummary,
    latestWeight
  );
  console.log("通知完了");

  console.log("\n=== 日次バッチ処理が完了しました ===");
}

main().catch(async (error) => {
  console.error("日次バッチ処理でエラーが発生しました:", error);

  // 再認証が必要な場合は Slack に通知
  if (error instanceof FitbitReauthRequiredError) {
    const authUrl = env.fitbit.authWorkerUrl
      ? `${env.fitbit.authWorkerUrl}/auth`
      : "（AUTH_WORKER_URL 未設定）";

    await sendSlackText(
      `⚠️ *Fitbit 再認証が必要です*\n\n${error.message}\n\n👉 <${authUrl}|こちらから再認証>`
    );
  }

  process.exit(1);
});
