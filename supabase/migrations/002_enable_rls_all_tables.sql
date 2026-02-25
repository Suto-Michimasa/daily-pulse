-- 全テーブルに RLS を有効化
-- Supabase セキュリティ通知対応: public スキーマのテーブルに RLS を設定
-- service_role は RLS をバイパスするため、バッチ処理への影響なし

-- sleep_logs
ALTER TABLE sleep_logs ENABLE ROW LEVEL SECURITY;

-- nutrition_logs
ALTER TABLE nutrition_logs ENABLE ROW LEVEL SECURITY;

-- weight_logs
ALTER TABLE weight_logs ENABLE ROW LEVEL SECURITY;

-- activity_logs
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- daily_activity_summaries
ALTER TABLE daily_activity_summaries ENABLE ROW LEVEL SECURITY;

-- daily_summaries
ALTER TABLE daily_summaries ENABLE ROW LEVEL SECURITY;
