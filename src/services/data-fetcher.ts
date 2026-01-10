// TODO: Phase 4 で実装
// Fitbit API からデータを取得して整形するサービス

import type {
  ActivityLog,
  NutritionLog,
  SleepLog,
  WeightLog,
} from "../types/index.js";

/**
 * 指定日の睡眠データを取得
 */
export async function fetchSleepData(_date: string): Promise<SleepLog> {
  throw new Error("Not implemented yet");
}

/**
 * 指定日の食事データを取得
 */
export async function fetchNutritionData(_date: string): Promise<NutritionLog> {
  throw new Error("Not implemented yet");
}

/**
 * 指定日の体重データを取得
 */
export async function fetchWeightData(_date: string): Promise<WeightLog> {
  throw new Error("Not implemented yet");
}

/**
 * 指定日の運動データを取得
 */
export async function fetchActivityData(_date: string): Promise<ActivityLog[]> {
  throw new Error("Not implemented yet");
}
