-- daily-pulse 初期スキーマ
-- Fitbit API レスポンスに基づく設計
-- Supabase SQL Editor で実行

-- Fitbit OAuth トークン管理
CREATE TABLE fitbit_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL DEFAULT 'default',
  access_token TEXT NOT NULL,
  refresh_token TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  fitbit_user_id TEXT,
  scope TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- RLS 有効化（Service Role Key のみアクセス可能）
ALTER TABLE fitbit_tokens ENABLE ROW LEVEL SECURITY;

-- 睡眠データ (Fitbit Sleep API based)
CREATE TABLE sleep_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  -- 正規化フィールド（評価ロジック用）
  start_time TIMESTAMPTZ,           -- 就寝時刻
  end_time TIMESTAMPTZ,             -- 起床時刻
  duration_ms BIGINT,               -- 睡眠時間（ミリ秒）
  time_in_bed INTEGER,              -- ベッドにいた時間（分）
  efficiency INTEGER,               -- 睡眠効率スコア
  -- 睡眠ステージ（分）
  deep_minutes INTEGER,
  light_minutes INTEGER,
  rem_minutes INTEGER,
  wake_minutes INTEGER,
  -- メタデータ
  log_type TEXT,                    -- 'auto_detected' | 'manual'
  sleep_type TEXT,                  -- 'classic' | 'stages'
  -- 生データ保存
  raw_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(date)
);

-- 食事データ (Fitbit Food Log API based)
CREATE TABLE nutrition_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  -- 正規化フィールド（評価ロジック用）
  calories INTEGER,
  protein NUMERIC(7,2),             -- タンパク質(g)
  carbs NUMERIC(7,2),               -- 炭水化物(g)
  fat NUMERIC(7,2),                 -- 脂質(g)
  fiber NUMERIC(7,2),               -- 食物繊維(g)
  sodium NUMERIC(7,2),              -- ナトリウム(mg)
  water NUMERIC(7,2),               -- 水分(ml)
  -- 目標値
  calories_goal INTEGER,
  -- 生データ保存
  raw_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(date)
);

-- 体重データ (Fitbit Weight Log API based)
CREATE TABLE weight_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  time TIME,                        -- 測定時刻
  -- 正規化フィールド
  weight NUMERIC(5,2),              -- 体重(kg)
  bmi NUMERIC(4,2),                 -- BMI
  fat_percent NUMERIC(4,2),         -- 体脂肪率(%)
  -- メタデータ
  source TEXT,                      -- 'API' | 'Aria' | 'AriaAir' | 'Withings'
  log_id BIGINT,                    -- Fitbit log ID
  -- 生データ保存
  raw_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- weight_logs: NULL time 対応の部分インデックス
CREATE UNIQUE INDEX idx_weight_logs_date_with_time
ON weight_logs(date, time)
WHERE time IS NOT NULL;

CREATE UNIQUE INDEX idx_weight_logs_date_null_time
ON weight_logs(date)
WHERE time IS NULL;

-- 運動データ (Fitbit Activity API based)
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  -- 正規化フィールド
  activity_id BIGINT,               -- Fitbit activity ID
  activity_name TEXT NOT NULL,      -- 'Run', 'Walk' など
  activity_parent_name TEXT,        -- 親カテゴリ
  calories INTEGER,                 -- 消費カロリー
  duration_ms BIGINT,               -- 運動時間（ミリ秒）
  distance NUMERIC(8,3),            -- 距離(km)
  steps INTEGER,                    -- 歩数
  -- メタデータ
  start_time TIMESTAMPTZ,
  log_id BIGINT,                    -- Fitbit log ID
  -- 生データ保存
  raw_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- activity_logs: log_id による重複防止（部分インデックス）
CREATE UNIQUE INDEX idx_activity_logs_log_id
ON activity_logs(log_id)
WHERE log_id IS NOT NULL;

-- activity_logs: 日付検索用インデックス
CREATE INDEX idx_activity_logs_date ON activity_logs(date);

-- 日次アクティビティサマリー (Fitbit Daily Activity Summary based)
CREATE TABLE daily_activity_summaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  -- カロリー
  calories_out INTEGER,             -- 総消費カロリー
  calories_bmr INTEGER,             -- 基礎代謝
  activity_calories INTEGER,        -- 活動消費カロリー
  -- 歩数・距離
  steps INTEGER,
  floors INTEGER,
  elevation NUMERIC(8,2),           -- 標高(m)
  -- アクティブ時間（分）
  sedentary_minutes INTEGER,
  lightly_active_minutes INTEGER,
  fairly_active_minutes INTEGER,
  very_active_minutes INTEGER,
  -- 生データ保存
  raw_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(date)
);

-- 日次サマリー（通知履歴・評価結果）
CREATE TABLE daily_summaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  sleep_rating TEXT,                -- '👍' | '⚠️' | '😵'
  nutrition_rating TEXT,
  ai_comment TEXT,
  notified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(date)
);

-- updated_at 自動更新トリガー
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER fitbit_tokens_updated_at
  BEFORE UPDATE ON fitbit_tokens
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
