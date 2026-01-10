/**
 * Fitbit API からデータを取得して Supabase に保存
 */

import type { FitbitClient } from "../lib/fitbit/client.js";
import type {
  FitbitActivityResponse,
  FitbitFoodResponse,
  FitbitSleepResponse,
  FitbitWeightResponse,
} from "../lib/fitbit/types.js";
import {
  deleteActivityLogs,
  saveActivityLog,
  saveDailyActivitySummary,
  saveNutritionLog,
  saveSleepLog,
  saveWeightLog,
} from "../lib/supabase.js";
import type { Json } from "../types/database.js";

export interface FetchResult {
  date: string;
  sleep: boolean;
  nutrition: boolean;
  weight: boolean;
  activity: boolean;
  errors: string[];
}

/**
 * 指定日のデータを Fitbit API から取得して Supabase に保存
 */
export async function fetchAndSaveData(
  client: FitbitClient,
  date: string
): Promise<FetchResult> {
  const result: FetchResult = {
    date,
    sleep: false,
    nutrition: false,
    weight: false,
    activity: false,
    errors: [],
  };

  // 並列でデータ取得
  const [sleepResult, nutritionResult, weightResult, activityResult] =
    await Promise.allSettled([
      fetchAndSaveSleep(client, date),
      fetchAndSaveNutrition(client, date),
      fetchAndSaveWeight(client, date),
      fetchAndSaveActivity(client, date),
    ]);

  // 結果を集計
  if (sleepResult.status === "fulfilled") {
    result.sleep = sleepResult.value;
  } else {
    result.errors.push(`Sleep: ${sleepResult.reason}`);
  }

  if (nutritionResult.status === "fulfilled") {
    result.nutrition = nutritionResult.value;
  } else {
    result.errors.push(`Nutrition: ${nutritionResult.reason}`);
  }

  if (weightResult.status === "fulfilled") {
    result.weight = weightResult.value;
  } else {
    result.errors.push(`Weight: ${weightResult.reason}`);
  }

  if (activityResult.status === "fulfilled") {
    result.activity = activityResult.value;
  } else {
    result.errors.push(`Activity: ${activityResult.reason}`);
  }

  return result;
}

/**
 * 睡眠データを取得・保存
 */
async function fetchAndSaveSleep(
  client: FitbitClient,
  date: string
): Promise<boolean> {
  const response: FitbitSleepResponse = await client.getSleep(date);

  if (response.sleep.length === 0) {
    console.log(`[Sleep] No data for ${date}`);
    return false;
  }

  // メインの睡眠記録を取得（最も長いもの）
  const mainSleep = response.sleep.reduce((longest, current) =>
    current.duration > longest.duration ? current : longest
  );

  await saveSleepLog({
    date,
    start_time: mainSleep.startTime,
    end_time: mainSleep.endTime,
    duration_ms: mainSleep.duration,
    time_in_bed: Math.round(mainSleep.duration / 60000),
    efficiency: mainSleep.efficiency,
    deep_minutes: mainSleep.levels?.summary?.deep?.minutes ?? null,
    light_minutes: mainSleep.levels?.summary?.light?.minutes ?? null,
    rem_minutes: mainSleep.levels?.summary?.rem?.minutes ?? null,
    wake_minutes: mainSleep.levels?.summary?.wake?.minutes ?? null,
    log_type: "auto_detected",
    sleep_type: mainSleep.levels?.summary?.deep ? "stages" : "classic",
    raw_data: response as unknown as Json,
  });

  console.log(`[Sleep] Saved for ${date}: ${mainSleep.duration / 3600000}h`);
  return true;
}

/**
 * 食事データを取得・保存
 */
async function fetchAndSaveNutrition(
  client: FitbitClient,
  date: string
): Promise<boolean> {
  const response: FitbitFoodResponse = await client.getFood(date);

  const { summary } = response;

  // カロリーが0の場合はデータなしとみなす
  if (summary.calories === 0) {
    console.log(`[Nutrition] No data for ${date}`);
    return false;
  }

  await saveNutritionLog({
    date,
    calories: summary.calories,
    protein: summary.protein,
    carbs: summary.carbs,
    fat: summary.fat,
    water: summary.water,
    raw_data: response as unknown as Json,
  });

  console.log(
    `[Nutrition] Saved for ${date}: ${summary.calories}kcal, P${summary.protein}g`
  );
  return true;
}

/**
 * 体重データを取得・保存
 */
async function fetchAndSaveWeight(
  client: FitbitClient,
  date: string
): Promise<boolean> {
  const response: FitbitWeightResponse = await client.getWeight(date);

  if (response.weight.length === 0) {
    console.log(`[Weight] No data for ${date}`);
    return false;
  }

  // 全ての体重記録を保存
  for (const record of response.weight) {
    await saveWeightLog({
      date: record.date,
      time: record.time,
      weight: record.weight,
      bmi: record.bmi,
      source: "API",
      raw_data: record as unknown as Json,
    });
  }

  console.log(`[Weight] Saved ${response.weight.length} record(s) for ${date}`);
  return true;
}

/**
 * アクティビティデータを取得・保存
 */
async function fetchAndSaveActivity(
  client: FitbitClient,
  date: string
): Promise<boolean> {
  const response: FitbitActivityResponse = await client.getActivities(date);

  // 日次サマリーを保存
  await saveDailyActivitySummary({
    date,
    calories_out: response.summary.caloriesOut,
    steps: response.summary.steps,
    raw_data: response as unknown as Json,
  });

  // 既存のアクティビティログを削除してから再挿入
  await deleteActivityLogs(date);

  // 個別アクティビティを保存
  for (const activity of response.activities) {
    await saveActivityLog({
      date,
      activity_id: activity.activityId,
      activity_name: activity.name,
      activity_parent_name: activity.activityParentName,
      calories: activity.calories,
      duration_ms: activity.duration,
      distance: activity.distance ?? null,
      start_time: `${date}T${activity.startTime}`,
      log_id: activity.activityId,
      raw_data: activity as unknown as Json,
    });
  }

  console.log(
    `[Activity] Saved for ${date}: ${response.summary.steps} steps, ${response.activities.length} activities`
  );
  return true;
}
