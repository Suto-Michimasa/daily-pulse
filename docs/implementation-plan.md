# daily-pulse 実装計画

## 技術スタック（確定）

| コンポーネント | 技術 |
|---------------|------|
| 言語 | TypeScript (Node.js) |
| データベース | Supabase (PostgreSQL) |
| データ取得 | Fitbit Web API (OAuth 2.0) |
| 通知 | Slack Incoming Webhook |
| AI 分析 | Claude API |
| バッチ実行 | GitHub Actions |
| パッケージ管理 | pnpm |

---

## Phase 1: 環境構築・外部サービス設定

### 1.1 プロジェクト初期化

- [ ] Node.js プロジェクト初期化（pnpm init）
- [ ] TypeScript 設定（tsconfig.json）
- [ ] ESLint / Prettier 設定
- [ ] .env.example 作成
- [ ] .gitignore 設定

### 1.2 Fitbit 開発者登録・アプリ作成

- [ ] [Fitbit 開発者ポータル](https://dev.fitbit.com/) でアカウント作成
- [ ] 新規アプリケーション登録
  - Application Name: `daily-pulse`
  - OAuth 2.0 Application Type: `Personal`
  - Callback URL: `http://localhost:3000/callback`（初回認証用）
  - Default Access Type: `Read-Only`
- [ ] Client ID / Client Secret 取得
- [ ] 必要なスコープの確認
  - `sleep` - 睡眠データ
  - `weight` - 体重データ
  - `activity` - 運動データ
  - `nutrition` - 食事データ（カロミル連携）

### 1.3 Supabase プロジェクト作成

- [ ] [Supabase](https://supabase.com/) でプロジェクト作成
- [ ] プロジェクト URL / anon key / service_role key 取得
- [ ] データベーススキーマ作成（後述）

### 1.4 Slack Webhook 設定

- [ ] Slack App 作成または Incoming Webhook 追加
- [ ] Webhook URL 取得
- [ ] 通知先チャンネル設定

### 1.5 Claude API 設定

- [ ] Anthropic Console で API Key 取得

---

## Phase 2: データベース設計・構築

### 2.1 スキーマ設計

```sql
-- ユーザー設定（将来の複数ユーザー対応用）
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fitbit_user_id TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Fitbit OAuth トークン管理
CREATE TABLE fitbit_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  access_token TEXT NOT NULL,
  refresh_token TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- 睡眠データ
CREATE TABLE sleep_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  bedtime TIMESTAMPTZ,
  wake_time TIMESTAMPTZ,
  duration_minutes INTEGER,
  deep_minutes INTEGER,
  light_minutes INTEGER,
  rem_minutes INTEGER,
  awake_minutes INTEGER,
  is_missing BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- 食事データ
CREATE TABLE nutrition_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  calories INTEGER,
  protein_g NUMERIC(6,2),
  carbs_g NUMERIC(6,2),
  fat_g NUMERIC(6,2),
  is_missing BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- 体重データ
CREATE TABLE weight_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  weight_kg NUMERIC(5,2),
  is_missing BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- 運動データ
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  activity_type TEXT NOT NULL,
  duration_minutes INTEGER,
  distance_km NUMERIC(6,2),
  calories_burned INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 日次サマリー（通知履歴）
CREATE TABLE daily_summaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  sleep_rating TEXT, -- '👍' | '⚠️' | '😵'
  nutrition_rating TEXT,
  ai_comment TEXT,
  notified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);
```

### 2.2 マイグレーション実行

- [ ] Supabase SQL Editor でスキーマ作成
- [ ] RLS (Row Level Security) ポリシー設定（必要に応じて）

---

## Phase 3: Fitbit API 認証基盤

### 3.1 OAuth 2.0 認証フロー実装

- [ ] 認証 URL 生成ユーティリティ
- [ ] コールバックハンドラー（初回トークン取得）
- [ ] トークンの Supabase 保存
- [ ] リフレッシュトークンによる自動更新

### 3.2 ディレクトリ構成

```
src/
├── config/
│   └── env.ts              # 環境変数管理
├── lib/
│   ├── supabase.ts         # Supabase クライアント
│   ├── fitbit/
│   │   ├── auth.ts         # OAuth 認証
│   │   ├── client.ts       # API クライアント
│   │   └── types.ts        # 型定義
│   ├── slack.ts            # Slack 通知
│   └── claude.ts           # Claude API
├── services/
│   ├── data-fetcher.ts     # データ取得
│   ├── evaluator.ts        # 評価ロジック
│   ├── daily-summary.ts    # 日次サマリー生成
│   └── weekly-report.ts    # 週次レポート生成
├── scripts/
│   ├── auth-init.ts        # 初回認証スクリプト
│   ├── daily-batch.ts      # 日次バッチ
│   └── weekly-batch.ts     # 週次バッチ
└── types/
    └── index.ts            # 共通型定義
```

---

## Phase 4: データ取得機能

### 4.1 Fitbit API クライアント実装

- [ ] 睡眠データ取得 (`GET /1.2/user/-/sleep/date/{date}.json`)
- [ ] 体重データ取得 (`GET /1/user/-/body/log/weight/date/{date}.json`)
- [ ] 運動データ取得 (`GET /1/user/-/activities/date/{date}.json`)
- [ ] 食事データ取得 (`GET /1/user/-/foods/log/date/{date}.json`)
- [ ] エラーハンドリング（レート制限、認証エラー）
- [ ] リトライロジック

### 4.2 データ保存処理

- [ ] 取得データを各テーブルに UPSERT
- [ ] 欠損フラグの設定ロジック
- [ ] トランザクション処理

---

## Phase 5: 評価ロジック実装

### 5.1 睡眠評価

```typescript
// 評価基準
// 👍: 7時間以上 かつ 就寝時刻ブレ ≤45分
// ⚠️: 6〜7時間 または 就寝時刻ブレ 46〜89分
// 😵: 6時間未満 または 就寝時刻ブレ ≥90分
```

- [ ] 睡眠時間評価関数
- [ ] 就寝時刻ブレ計算（目標 1:00 との差分）
- [ ] 総合評価決定ロジック

### 5.2 食事評価

```typescript
// 評価基準
// 👍: タンパク質 ≥100g
// ⚠️: タンパク質 70〜99g
// 😵: タンパク質 <70g または 記録なし
```

- [ ] タンパク質評価関数
- [ ] 欠損データ処理

### 5.3 運動評価

- [ ] ランニング検出ロジック
- [ ] 連続未運動日数カウント

---

## Phase 6: Slack 通知実装

### 6.1 日次サマリー通知（22:00）

- [ ] メッセージフォーマッター
- [ ] Slack Webhook 送信関数
- [ ] 欠損データ表示ロジック
- [ ] AI コメント生成（ルールベース）

### 6.2 週次レポート通知（日曜 21:00）

- [ ] 週間データ集計クエリ
- [ ] 統計計算（平均、標準偏差）
- [ ] 評価別日数カウント
- [ ] 体重推移計算
- [ ] LLM による傾向分析

---

## Phase 7: AI 分析実装

### 7.1 日次コメント生成

- [ ] ルールベースコメント生成
- [ ] 条件分岐パターン定義
- [ ] （オプション）LLM 補助コメント

### 7.2 週次傾向分析

- [ ] Claude API 連携
- [ ] プロンプト設計
- [ ] 週間データのコンテキスト生成
- [ ] レスポンス整形

---

## Phase 8: バッチ処理・スケジューリング

### 8.1 GitHub Actions ワークフロー

```yaml
# .github/workflows/daily-batch.yml
name: Daily Health Summary
on:
  schedule:
    - cron: '50 12 * * *'  # UTC 12:50 = JST 21:50
  workflow_dispatch:  # 手動実行用

jobs:
  notify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
      - run: pnpm install
      - run: pnpm run daily-batch
        env:
          SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
          SUPABASE_KEY: ${{ secrets.SUPABASE_KEY }}
          SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK_URL }}
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
```

- [ ] 日次バッチワークフロー作成
- [ ] 週次バッチワークフロー作成
- [ ] GitHub Secrets 設定

### 8.2 バッチスクリプト

- [ ] `daily-batch.ts` - データ取得 → 評価 → 通知
- [ ] `weekly-batch.ts` - 週間集計 → 分析 → 通知
- [ ] エラー通知（Slack or メール）

---

## Phase 9: テスト・動作確認

### 9.1 単体テスト

- [ ] 評価ロジックのテスト
- [ ] メッセージフォーマッターのテスト
- [ ] API クライアントのモックテスト

### 9.2 統合テスト

- [ ] Fitbit API 実データ取得テスト
- [ ] Supabase CRUD テスト
- [ ] Slack 通知テスト

### 9.3 E2E テスト

- [ ] 日次バッチ全体フローテスト
- [ ] 週次バッチ全体フローテスト

---

## 実装順序（推奨）

```
Week 1: Phase 1-2
  - 環境構築
  - Fitbit/Supabase/Slack 設定
  - DB スキーマ作成

Week 2: Phase 3-4
  - Fitbit OAuth 実装
  - データ取得機能

Week 3: Phase 5-6
  - 評価ロジック
  - Slack 通知（日次）

Week 4: Phase 7-8
  - AI 分析
  - GitHub Actions 設定
  - 週次レポート

Week 5: Phase 9
  - テスト
  - 本番運用開始
```

---

## 調査・確認事項

### Fitbit API 関連

- [ ] レート制限の確認（150 requests/hour/user）
- [ ] カロミルデータが Fitbit API 経由で取得できるか検証
  - カロミルが Fitbit に同期していれば `foods/log` エンドポイントで取得可能
  - 同期されていない場合の代替案検討

### 運用関連

- [ ] GitHub Actions の無料枠確認（2,000 分/月）
- [ ] Supabase 無料枠確認（500MB DB、50,000 rows）
- [ ] Claude API コスト見積もり

---

## リスク・懸念事項

| リスク | 影響 | 対策 |
|--------|------|------|
| カロミルデータが取得できない | 食事データが欠損 | 手動入力 UI or 別 API 検討 |
| Fitbit API 仕様変更 | データ取得失敗 | エラー監視・アラート設定 |
| GitHub Actions 遅延 | 通知時刻がずれる | 許容範囲内（±10分）なら OK |
| トークン有効期限切れ | データ取得失敗 | 自動リフレッシュ + アラート |
