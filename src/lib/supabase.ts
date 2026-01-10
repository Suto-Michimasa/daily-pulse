import { createClient } from "@supabase/supabase-js";
import { env } from "../config/env.js";
import type { Database, Json, Tables } from "../types/database.js";

/** Supabase PostgREST: レコードが見つからない場合のエラーコード */
const SUPABASE_NOT_FOUND = "PGRST116";

const supabase = createClient<Database>(
  env.supabase.url,
  env.supabase.serviceRoleKey
);

/**
 * Supabase クライアントを取得
 */
export function getSupabaseClient() {
  return supabase;
}

// =============================================================================
// Fitbit Tokens
// =============================================================================

export async function getFitbitTokens(): Promise<Tables<"fitbit_tokens"> | null> {
  const { data, error } = await supabase
    .from("fitbit_tokens")
    .select("*")
    .eq("user_id", "default")
    .single();

  if (error) {
    if (error.code === SUPABASE_NOT_FOUND) return null;
    throw error;
  }
  return data;
}

export async function saveFitbitTokens(tokens: {
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
  fitbitUserId?: string;
  scope?: string;
}): Promise<void> {
  const { error } = await supabase.from("fitbit_tokens").upsert(
    {
      user_id: "default",
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
      expires_at: tokens.expiresAt.toISOString(),
      fitbit_user_id: tokens.fitbitUserId ?? null,
      scope: tokens.scope ?? null,
    },
    { onConflict: "user_id" }
  );

  if (error) throw error;
}

// =============================================================================
// Sleep Logs
// =============================================================================

export async function saveSleepLog(data: {
  date: string;
  start_time?: string | null;
  end_time?: string | null;
  duration_ms?: number | null;
  time_in_bed?: number | null;
  efficiency?: number | null;
  deep_minutes?: number | null;
  light_minutes?: number | null;
  rem_minutes?: number | null;
  wake_minutes?: number | null;
  log_type?: string | null;
  sleep_type?: string | null;
  raw_data?: Json;
}): Promise<void> {
  const { error } = await supabase
    .from("sleep_logs")
    .upsert(data, { onConflict: "date" });

  if (error) throw error;
}

export async function getSleepLog(
  date: string
): Promise<Tables<"sleep_logs"> | null> {
  const { data, error } = await supabase
    .from("sleep_logs")
    .select("*")
    .eq("date", date)
    .single();

  if (error) {
    if (error.code === SUPABASE_NOT_FOUND) return null;
    throw error;
  }
  return data;
}

// =============================================================================
// Nutrition Logs
// =============================================================================

export async function saveNutritionLog(data: {
  date: string;
  calories?: number | null;
  protein?: number | null;
  carbs?: number | null;
  fat?: number | null;
  fiber?: number | null;
  sodium?: number | null;
  water?: number | null;
  calories_goal?: number | null;
  raw_data?: Json;
}): Promise<void> {
  const { error } = await supabase
    .from("nutrition_logs")
    .upsert(data, { onConflict: "date" });

  if (error) throw error;
}

export async function getNutritionLog(
  date: string
): Promise<Tables<"nutrition_logs"> | null> {
  const { data, error } = await supabase
    .from("nutrition_logs")
    .select("*")
    .eq("date", date)
    .single();

  if (error) {
    if (error.code === SUPABASE_NOT_FOUND) return null;
    throw error;
  }
  return data;
}

// =============================================================================
// Weight Logs
// =============================================================================

export async function saveWeightLog(data: {
  date: string;
  time?: string | null;
  weight?: number | null;
  bmi?: number | null;
  fat_percent?: number | null;
  source?: string | null;
  log_id?: number | null;
  raw_data?: Json;
}): Promise<void> {
  const { error } = await supabase
    .from("weight_logs")
    .upsert(data, { onConflict: "date,time" });

  if (error) throw error;
}

export async function getWeightLogs(
  date: string
): Promise<Tables<"weight_logs">[]> {
  const { data, error } = await supabase
    .from("weight_logs")
    .select("*")
    .eq("date", date)
    .order("time");

  if (error) throw error;
  return data ?? [];
}

// =============================================================================
// Activity Logs
// =============================================================================

export async function saveActivityLog(data: {
  date: string;
  activity_id?: number | null;
  activity_name: string;
  activity_parent_name?: string | null;
  calories?: number | null;
  duration_ms?: number | null;
  distance?: number | null;
  steps?: number | null;
  start_time?: string | null;
  log_id?: number | null;
  raw_data?: Json;
}): Promise<void> {
  if (data.log_id != null) {
    // Fitbit log_id がある場合は upsert で重複防止
    const { error } = await supabase
      .from("activity_logs")
      .upsert(data, { onConflict: "log_id" });
    if (error) throw error;
  } else {
    // log_id がない場合は insert
    const { error } = await supabase.from("activity_logs").insert(data);
    if (error) throw error;
  }
}

export async function getActivityLogs(
  date: string
): Promise<Tables<"activity_logs">[]> {
  const { data, error } = await supabase
    .from("activity_logs")
    .select("*")
    .eq("date", date);

  if (error) throw error;
  return data ?? [];
}

export async function deleteActivityLogs(date: string): Promise<void> {
  const { error } = await supabase
    .from("activity_logs")
    .delete()
    .eq("date", date);

  if (error) throw error;
}

// =============================================================================
// Daily Activity Summaries
// =============================================================================

export async function saveDailyActivitySummary(data: {
  date: string;
  calories_out?: number | null;
  calories_bmr?: number | null;
  activity_calories?: number | null;
  steps?: number | null;
  floors?: number | null;
  elevation?: number | null;
  sedentary_minutes?: number | null;
  lightly_active_minutes?: number | null;
  fairly_active_minutes?: number | null;
  very_active_minutes?: number | null;
  raw_data?: Json;
}): Promise<void> {
  const { error } = await supabase
    .from("daily_activity_summaries")
    .upsert(data, { onConflict: "date" });

  if (error) throw error;
}

export async function getDailyActivitySummary(
  date: string
): Promise<Tables<"daily_activity_summaries"> | null> {
  const { data, error } = await supabase
    .from("daily_activity_summaries")
    .select("*")
    .eq("date", date)
    .single();

  if (error) {
    if (error.code === SUPABASE_NOT_FOUND) return null;
    throw error;
  }
  return data;
}

// =============================================================================
// Daily Summaries (通知履歴)
// =============================================================================

export async function saveDailySummary(data: {
  date: string;
  sleep_rating?: string | null;
  nutrition_rating?: string | null;
  ai_comment?: string | null;
  notified_at?: string | null;
}): Promise<void> {
  const { error } = await supabase
    .from("daily_summaries")
    .upsert(data, { onConflict: "date" });

  if (error) throw error;
}

export async function getDailySummary(
  date: string
): Promise<Tables<"daily_summaries"> | null> {
  const { data, error } = await supabase
    .from("daily_summaries")
    .select("*")
    .eq("date", date)
    .single();

  if (error) {
    if (error.code === SUPABASE_NOT_FOUND) return null;
    throw error;
  }
  return data;
}

// =============================================================================
// 週次データ取得
// =============================================================================

export async function getWeeklyData(startDate: string, endDate: string) {
  const [
    sleepResult,
    nutritionResult,
    weightResult,
    activityResult,
    summaryResult,
  ] = await Promise.all([
    supabase
      .from("sleep_logs")
      .select("*")
      .gte("date", startDate)
      .lte("date", endDate)
      .order("date"),
    supabase
      .from("nutrition_logs")
      .select("*")
      .gte("date", startDate)
      .lte("date", endDate)
      .order("date"),
    supabase
      .from("weight_logs")
      .select("*")
      .gte("date", startDate)
      .lte("date", endDate)
      .order("date"),
    supabase
      .from("activity_logs")
      .select("*")
      .gte("date", startDate)
      .lte("date", endDate)
      .order("date"),
    supabase
      .from("daily_activity_summaries")
      .select("*")
      .gte("date", startDate)
      .lte("date", endDate)
      .order("date"),
  ]);

  if (sleepResult.error) throw sleepResult.error;
  if (nutritionResult.error) throw nutritionResult.error;
  if (weightResult.error) throw weightResult.error;
  if (activityResult.error) throw activityResult.error;
  if (summaryResult.error) throw summaryResult.error;

  return {
    sleepLogs: sleepResult.data ?? [],
    nutritionLogs: nutritionResult.data ?? [],
    weightLogs: weightResult.data ?? [],
    activityLogs: activityResult.data ?? [],
    activitySummaries: summaryResult.data ?? [],
  };
}
