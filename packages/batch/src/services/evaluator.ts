/**
 * 睡眠・食事の評価ロジック
 */

import { env } from "../config/env.js";
import type { Tables } from "../types/database.js";

export type RatingEmoji = "👍" | "⚠️" | "😵";

export interface EvaluationResult {
  sleepRating: RatingEmoji | null;
  nutritionRating: RatingEmoji | null;
}

/**
 * 睡眠評価
 * - 👍: 7時間以上 かつ 就寝時刻ブレ ≤45分
 * - ⚠️: 6〜7時間 または 就寝時刻ブレ 46〜89分
 * - 😵: 6時間未満 または 就寝時刻ブレ ≥90分
 */
export function evaluateSleep(
  sleep: Tables<"sleep_logs"> | null
): RatingEmoji | null {
  if (!sleep || !sleep.duration_ms) {
    return null;
  }

  const hours = sleep.duration_ms / (1000 * 60 * 60);
  const bedtimeDeviation = calculateBedtimeDeviation(sleep.start_time);

  // 😵 条件
  if (hours < 6 || bedtimeDeviation >= 90) {
    return "😵";
  }

  // 👍 条件
  if (hours >= env.targets.sleepHours && bedtimeDeviation <= 45) {
    return "👍";
  }

  // それ以外は ⚠️
  return "⚠️";
}

/**
 * 目標就寝時刻との差分を分で計算
 */
function calculateBedtimeDeviation(startTime: string | null): number {
  if (!startTime) return 999;

  const bedtime = new Date(startTime);
  const [targetHour, targetMinute] = env.targets.bedtime.split(":").map(Number);

  // 目標時刻を分に変換（深夜またぎを考慮）
  let targetMinutes = targetHour * 60 + targetMinute;
  if (targetHour < 12) {
    // 深夜（0-11時）の場合、24時間足す
    targetMinutes += 24 * 60;
  }

  // 就寝時刻を分に変換
  const bedtimeHour = bedtime.getHours();
  let bedtimeMinutes = bedtimeHour * 60 + bedtime.getMinutes();
  if (bedtimeHour < 12) {
    // 深夜（0-11時）の場合、24時間足す
    bedtimeMinutes += 24 * 60;
  }

  return Math.abs(bedtimeMinutes - targetMinutes);
}

/**
 * 食事評価
 * - 👍: タンパク質 ≥100g
 * - ⚠️: タンパク質 70〜99g
 * - 😵: タンパク質 <70g または 記録なし
 */
export function evaluateNutrition(
  nutrition: Tables<"nutrition_logs"> | null
): RatingEmoji {
  if (!nutrition || nutrition.protein === null) {
    return "😵";
  }

  const protein = Number(nutrition.protein);

  if (protein >= env.targets.proteinG) {
    return "👍";
  }

  if (protein >= 70) {
    return "⚠️";
  }

  return "😵";
}

/**
 * 日次データを評価
 */
export function evaluateDaily(
  sleep: Tables<"sleep_logs"> | null,
  nutrition: Tables<"nutrition_logs"> | null
): EvaluationResult {
  return {
    sleepRating: evaluateSleep(sleep),
    nutritionRating: evaluateNutrition(nutrition),
  };
}
