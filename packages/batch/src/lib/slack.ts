import { env } from "../config/env.js";
import type { EvaluationResult } from "../services/evaluator.js";
import type { Tables } from "../types/database.js";

interface SlackPostMessageResponse {
  ok: boolean;
  error?: string;
  ts?: string;
  channel?: string;
}

/**
 * Slack に通知を送信（Web API chat.postMessage）
 */
export async function sendSlackNotification(text: string) {
  if (!env.slack.botToken || !env.slack.channelId) {
    console.log(
      "[Slack] Bot Token または Channel ID が設定されていないためスキップ"
    );
    return;
  }

  const response = await fetch("https://slack.com/api/chat.postMessage", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.slack.botToken}`,
    },
    body: JSON.stringify({
      channel: env.slack.channelId,
      text,
    }),
  });

  const result = (await response.json()) as SlackPostMessageResponse;

  if (!result.ok) {
    throw new Error(`Failed to send Slack notification: ${result.error}`);
  }

  return result;
}

/**
 * シンプルなテキストメッセージを送信
 */
export async function sendSlackText(text: string) {
  return sendSlackNotification(text);
}

/**
 * 日次サマリーを Slack に送信
 */
export async function sendDailySummary(
  date: string,
  evaluation: EvaluationResult,
  sleep: Tables<"sleep_logs"> | null,
  nutrition: Tables<"nutrition_logs"> | null,
  activity: Tables<"daily_activity_summaries"> | null,
  weight: Tables<"weight_logs"> | null
) {
  const message = formatDailySummary(
    date,
    evaluation,
    sleep,
    nutrition,
    activity,
    weight
  );
  await sendSlackNotification(message);
}

/**
 * 日次サマリーメッセージをフォーマット
 */
function formatDailySummary(
  date: string,
  evaluation: EvaluationResult,
  sleep: Tables<"sleep_logs"> | null,
  nutrition: Tables<"nutrition_logs"> | null,
  activity: Tables<"daily_activity_summaries"> | null,
  weight: Tables<"weight_logs"> | null
): string {
  const lines: string[] = [];

  // ヘッダー
  lines.push(`📊 *${date} の健康サマリー*`);
  lines.push("");

  // 睡眠
  lines.push("*🛏️ 睡眠*");
  if (sleep?.duration_ms) {
    const hours = (sleep.duration_ms / (1000 * 60 * 60)).toFixed(1);
    const startTime = sleep.start_time
      ? new Date(sleep.start_time).toLocaleTimeString("ja-JP", {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "不明";
    lines.push(
      `  ${evaluation.sleepRating ?? "−"} ${hours}時間（就寝: ${startTime}）`
    );

    if (sleep.deep_minutes || sleep.rem_minutes) {
      const deep = sleep.deep_minutes ?? 0;
      const rem = sleep.rem_minutes ?? 0;
      lines.push(`  深い睡眠: ${deep}分 / REM: ${rem}分`);
    }
  } else {
    lines.push(`  ${evaluation.sleepRating ?? "−"} データなし`);
  }
  lines.push("");

  // 食事
  lines.push("*🍽️ 食事*");
  if (nutrition?.calories) {
    const protein = nutrition.protein
      ? Number(nutrition.protein).toFixed(0)
      : "−";
    lines.push(
      `  ${evaluation.nutritionRating} ${nutrition.calories}kcal / P${protein}g`
    );
  } else {
    lines.push(`  ${evaluation.nutritionRating} 記録なし`);
  }
  lines.push("");

  // 運動
  lines.push("*🏃 運動*");
  if (activity) {
    const steps = activity.steps?.toLocaleString() ?? "−";
    lines.push(`  ${steps} 歩`);
  } else {
    lines.push("  データなし");
  }
  lines.push("");

  // 体重
  lines.push("*⚖️ 体重*");
  if (weight?.weight) {
    const weightKg = Number(weight.weight).toFixed(1);
    const bmi = weight.bmi ? Number(weight.bmi).toFixed(1) : null;
    const fatPercent = weight.fat_percent
      ? Number(weight.fat_percent).toFixed(1)
      : null;

    let weightLine = `  ${weightKg}kg`;
    if (bmi) weightLine += ` / BMI ${bmi}`;
    if (fatPercent) weightLine += ` / 体脂肪率 ${fatPercent}%`;
    lines.push(weightLine);
  } else {
    lines.push("  データなし");
  }

  return lines.join("\n");
}
