// TODO: Phase 5 で実装
// 睡眠・食事・運動の評価ロジック

import { env } from "../config/env.js";
import type { NutritionLog, RatingEmoji, SleepLog } from "../types/index.js";

/**
 * 睡眠評価
 * - 👍: 7時間以上 かつ 就寝時刻ブレ ≤45分
 * - ⚠️: 6〜7時間 または 就寝時刻ブレ 46〜89分
 * - 😵: 6時間未満 または 就寝時刻ブレ ≥90分
 */
export function evaluateSleep(sleep: SleepLog): RatingEmoji | null {
  if (sleep.isMissing || sleep.durationMinutes === null) {
    return null;
  }

  const hours = sleep.durationMinutes / 60;
  const bedtimeDeviation = calculateBedtimeDeviation(sleep.bedtime);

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
function calculateBedtimeDeviation(bedtime: Date | null): number {
  if (!bedtime) return 999;

  const [targetHour, targetMinute] = env.targets.bedtime.split(":").map(Number);
  const targetMinutes = targetHour * 60 + targetMinute;

  const bedtimeHour = bedtime.getHours();
  const bedtimeMinutes = bedtimeHour * 60 + bedtime.getMinutes();

  // 日付をまたぐ場合を考慮（24時間を足す）
  let deviation = Math.abs(bedtimeMinutes - targetMinutes);
  if (deviation > 12 * 60) {
    deviation = 24 * 60 - deviation;
  }

  return deviation;
}

/**
 * 食事評価
 * - 👍: タンパク質 ≥100g
 * - ⚠️: タンパク質 70〜99g
 * - 😵: タンパク質 <70g または 記録なし
 */
export function evaluateNutrition(nutrition: NutritionLog): RatingEmoji {
  if (nutrition.isMissing || nutrition.proteinG === null) {
    return "😵";
  }

  const protein = nutrition.proteinG;

  if (protein >= env.targets.proteinG) {
    return "👍";
  }

  if (protein >= 70) {
    return "⚠️";
  }

  return "😵";
}
