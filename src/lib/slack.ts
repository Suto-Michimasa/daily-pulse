import { env } from "../config/env.js";
import type { EvaluationResult } from "../services/evaluator.js";
import type { Tables } from "../types/database.js";

interface SlackMessage {
  text: string;
  blocks?: SlackBlock[];
}

interface SlackBlock {
  type: string;
  text?: {
    type: string;
    text: string;
    emoji?: boolean;
  };
}

/**
 * Slack に通知を送信
 */
export async function sendSlackNotification(message: SlackMessage) {
  if (!env.slack.webhookUrl) {
    console.log("[Slack] Webhook URL が設定されていないためスキップ");
    return;
  }

  const response = await fetch(env.slack.webhookUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(message),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(
      `Failed to send Slack notification: ${response.status} - ${error}`
    );
  }
}

/**
 * シンプルなテキストメッセージを送信
 */
export async function sendSlackText(text: string) {
  return sendSlackNotification({ text });
}

/**
 * 日次サマリーを Slack に送信
 */
export async function sendDailySummary(
  date: string,
  evaluation: EvaluationResult,
  sleep: Tables<"sleep_logs"> | null,
  nutrition: Tables<"nutrition_logs"> | null,
  activity: Tables<"daily_activity_summaries"> | null
) {
  const message = formatDailySummary(
    date,
    evaluation,
    sleep,
    nutrition,
    activity
  );
  await sendSlackNotification({ text: message });
}

/**
 * 日次サマリーメッセージをフォーマット
 */
function formatDailySummary(
  date: string,
  evaluation: EvaluationResult,
  sleep: Tables<"sleep_logs"> | null,
  nutrition: Tables<"nutrition_logs"> | null,
  activity: Tables<"daily_activity_summaries"> | null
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

  return lines.join("\n");
}
