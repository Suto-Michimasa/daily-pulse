// 評価結果の型
export type Rating = "good" | "warning" | "bad";
export type RatingEmoji = "👍" | "⚠️" | "😵";

// 睡眠データ
export interface SleepLog {
  date: string;
  bedtime: Date | null;
  wakeTime: Date | null;
  durationMinutes: number | null;
  deepMinutes: number | null;
  lightMinutes: number | null;
  remMinutes: number | null;
  awakeMinutes: number | null;
  isMissing: boolean;
}

// 食事データ
export interface NutritionLog {
  date: string;
  calories: number | null;
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
  isMissing: boolean;
}

// 体重データ
export interface WeightLog {
  date: string;
  weightKg: number | null;
  isMissing: boolean;
}

// 運動データ
export interface ActivityLog {
  date: string;
  activityType: string;
  durationMinutes: number | null;
  distanceKm: number | null;
  caloriesBurned: number | null;
}

// 日次サマリー
export interface DailySummary {
  date: string;
  sleep: SleepLog;
  nutrition: NutritionLog;
  activities: ActivityLog[];
  sleepRating: RatingEmoji | null;
  nutritionRating: RatingEmoji | null;
  aiComment: string;
}

// 週次レポート
export interface WeeklyReport {
  startDate: string;
  endDate: string;
  avgSleepMinutes: number;
  avgBedtimeDeviation: number;
  sleepRatingCounts: Record<RatingEmoji, number>;
  avgCalories: number;
  avgProteinG: number;
  recordedDays: number;
  runningCount: number;
  weightStart: number | null;
  weightEnd: number | null;
  aiInsights: string;
}

// Fitbit OAuth トークン
export interface FitbitTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
}
