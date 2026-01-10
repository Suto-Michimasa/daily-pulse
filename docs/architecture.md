# daily-pulse アーキテクチャ

## システム概要

daily-pulse は Fitbit から取得した健康データを評価し、Slack に通知するシステムです。

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           GitHub Actions                                 │
│  ┌─────────────────────┐        ┌─────────────────────┐                 │
│  │   daily-batch.yml   │        │  weekly-batch.yml   │                 │
│  │   毎日 22:00 JST    │        │  毎週日曜 21:00 JST │                 │
│  └──────────┬──────────┘        └──────────┬──────────┘                 │
└─────────────┼───────────────────────────────┼───────────────────────────┘
              │                               │
              ▼                               ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        packages/batch                                    │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐              │
│  │ daily-batch  │    │ weekly-batch │    │  evaluator   │              │
│  │   .ts        │    │   .ts        │    │   .ts        │              │
│  └──────┬───────┘    └──────┬───────┘    └──────────────┘              │
│         │                   │                                           │
│         ▼                   ▼                                           │
│  ┌──────────────────────────────────────────────────────────┐          │
│  │                     data-fetcher.ts                       │          │
│  │   Fitbit API → Supabase 保存                              │          │
│  └──────────────────────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────────────────────┘
              │                               │
              ▼                               ▼
┌─────────────────────┐          ┌─────────────────────┐
│    Fitbit Web API   │          │      Supabase       │
│    (OAuth 2.0)      │          │    (PostgreSQL)     │
└─────────────────────┘          └─────────────────────┘
                                          │
                                          ▼
                                 ┌─────────────────────┐
                                 │    Slack Web API    │
                                 │  (chat.postMessage) │
                                 └─────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                   packages/auth-worker (Cloudflare Workers)             │
│  ┌──────────────────────────────────────────────────────────┐          │
│  │  /auth     → Fitbit OAuth 認証画面へリダイレクト          │          │
│  │  /callback → トークン取得 → Supabase に保存               │          │
│  └──────────────────────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## ディレクトリ構成

```
daily-pulse/
├── .github/workflows/          # GitHub Actions
│   ├── daily-batch.yml         # 日次バッチ（22:00 JST）
│   └── weekly-batch.yml        # 週次バッチ（日曜 21:00 JST）
├── docs/
│   ├── prd.md                  # 製品要求仕様
│   ├── implementation-plan.md  # 実装計画
│   ├── schema.sql              # データベーススキーマ
│   └── architecture.md         # 本ドキュメント
├── packages/
│   ├── batch/                  # メインバッチ処理
│   │   ├── src/
│   │   │   ├── config/env.ts   # 環境変数設定
│   │   │   ├── lib/
│   │   │   │   ├── fitbit/     # Fitbit API クライアント
│   │   │   │   ├── slack.ts    # Slack 通知
│   │   │   │   └── supabase.ts # Supabase クライアント
│   │   │   ├── services/
│   │   │   │   ├── data-fetcher.ts  # データ取得・保存
│   │   │   │   └── evaluator.ts     # 評価ロジック
│   │   │   ├── scripts/
│   │   │   │   ├── daily-batch.ts   # 日次バッチエントリポイント
│   │   │   │   └── weekly-batch.ts  # 週次バッチエントリポイント
│   │   │   └── types/          # TypeScript 型定義
│   │   └── package.json
│   └── auth-worker/            # OAuth 認証 Worker
│       ├── src/index.ts        # Hono ベースの Worker
│       ├── wrangler.toml       # Cloudflare 設定
│       └── package.json
├── package.json                # ルート（pnpm workspace）
├── pnpm-workspace.yaml
└── biome.json                  # Linter 設定
```

---

## コンポーネント詳細

### 1. packages/batch

日次・週次のバッチ処理を担当するメインパッケージ。

#### 処理フロー（日次）

```
1. Fitbit トークン取得（Supabase から）
   └─ 期限切れの場合 → refresh_token で自動更新
   └─ 更新失敗 → FitbitReauthRequiredError → Slack に再認証リンク通知

2. Fitbit API からデータ取得
   ├─ 睡眠データ
   ├─ 体重データ
   ├─ 運動データ
   └─ 食事データ

3. Supabase に UPSERT

4. 評価ロジック実行
   ├─ 睡眠評価（時間 + 就寝時刻ブレ）
   └─ 食事評価（タンパク質量）

5. Slack に日次サマリー通知
```

#### 評価基準

| 項目 | 👍 | ⚠️ | 😵 |
|------|-----|-----|-----|
| 睡眠 | 7h 以上 & ブレ ≤45分 | 6-7h or ブレ 46-89分 | 6h 未満 or ブレ ≥90分 |
| 食事 | タンパク質 ≥100g | 70-99g | <70g or 記録なし |

### 2. packages/auth-worker

Cloudflare Workers 上で動作する OAuth 認証サーバー。

- **URL**: `https://daily-pulse-auth.msuto.workers.dev`
- **フレームワーク**: Hono

#### エンドポイント

| パス | 説明 |
|------|------|
| `/` | ヘルスチェック |
| `/auth` | Fitbit OAuth 画面へリダイレクト |
| `/callback` | OAuth コールバック、トークンを Supabase に保存 |

### 3. GitHub Actions

| ワークフロー | スケジュール | 内容 |
|--------------|--------------|------|
| `daily-batch.yml` | 毎日 22:00 JST | データ取得 → 評価 → Slack 通知 |
| `weekly-batch.yml` | 日曜 21:00 JST | 週間集計 → AI 分析（未実装） |

---

## データベース設計

Supabase (PostgreSQL) を使用。

### テーブル一覧

| テーブル | 説明 |
|----------|------|
| `fitbit_tokens` | OAuth トークン（user_id でユニーク） |
| `sleep_logs` | 睡眠記録（date でユニーク） |
| `nutrition_logs` | 食事記録（date でユニーク） |
| `weight_logs` | 体重記録（date + time でユニーク） |
| `activity_logs` | 個別運動記録 |
| `daily_activity_summaries` | 日次運動集計（date でユニーク） |
| `daily_summaries` | 日次評価結果（date でユニーク） |

### ER 図（簡略）

```
fitbit_tokens (認証)
  - user_id (PK, "default")
  - access_token
  - refresh_token
  - expires_at

sleep_logs (睡眠)             nutrition_logs (食事)
  - date (UNIQUE)               - date (UNIQUE)
  - duration_ms                 - calories
  - start_time                  - protein
  - deep_minutes                - carbs / fat
  - rem_minutes

weight_logs (体重)            activity_logs (運動)
  - date + time (UNIQUE)        - date (INDEX)
  - weight                      - activity_name
  - bmi                         - calories
  - fat_percent                 - duration_ms

daily_activity_summaries (日次運動)    daily_summaries (評価)
  - date (UNIQUE)                        - date (UNIQUE)
  - steps                                - sleep_rating
  - calories_out                         - nutrition_rating
  - very_active_minutes                  - ai_comment
```

---

## 環境変数

### packages/batch

| 変数名 | 必須 | 説明 |
|--------|------|------|
| `SUPABASE_URL` | Yes | Supabase プロジェクト URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase サービスロールキー |
| `FITBIT_CLIENT_ID` | Yes | Fitbit アプリ Client ID |
| `FITBIT_CLIENT_SECRET` | Yes | Fitbit アプリ Client Secret |
| `FITBIT_AUTH_WORKER_URL` | No | 再認証通知用の Worker URL |
| `SLACK_BOT_TOKEN` | No | Slack Bot Token (xoxb-...) |
| `SLACK_CHANNEL_ID` | No | 通知先チャンネル ID |

### packages/auth-worker (Cloudflare Secrets)

| 変数名 | 説明 |
|--------|------|
| `FITBIT_CLIENT_ID` | Fitbit アプリ Client ID |
| `FITBIT_CLIENT_SECRET` | Fitbit アプリ Client Secret |
| `SUPABASE_URL` | Supabase プロジェクト URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase サービスロールキー |

---

## 認証フロー

```
┌─────────┐     ┌──────────────┐     ┌─────────────┐     ┌──────────┐
│  User   │     │ auth-worker  │     │ Fitbit OAuth│     │ Supabase │
└────┬────┘     └──────┬───────┘     └──────┬──────┘     └────┬─────┘
     │                 │                    │                 │
     │  /auth アクセス │                    │                 │
     │────────────────>│                    │                 │
     │                 │                    │                 │
     │                 │  OAuth URL redirect│                 │
     │<────────────────│                    │                 │
     │                 │                    │                 │
     │  Fitbit ログイン│                    │                 │
     │─────────────────────────────────────>│                 │
     │                 │                    │                 │
     │                 │  /callback + code  │                 │
     │                 │<───────────────────│                 │
     │                 │                    │                 │
     │                 │  Token 取得        │                 │
     │                 │───────────────────>│                 │
     │                 │                    │                 │
     │                 │  access_token +    │                 │
     │                 │  refresh_token     │                 │
     │                 │<───────────────────│                 │
     │                 │                    │                 │
     │                 │  Token 保存        │                 │
     │                 │─────────────────────────────────────>│
     │                 │                    │                 │
     │  認証完了       │                    │                 │
     │<────────────────│                    │                 │
```

### トークン更新

- Fitbit access_token は 8 時間で失効
- 日次バッチ実行時に `expires_at` を確認
- 失効していれば `refresh_token` で自動更新
- 更新失敗時は Slack に再認証リンクを通知

---

## 技術スタック

| コンポーネント | 技術 |
|----------------|------|
| 言語 | TypeScript (Node.js 20) |
| パッケージ管理 | pnpm (workspace) |
| データベース | Supabase (PostgreSQL) |
| データ取得 | Fitbit Web API (OAuth 2.0) |
| 通知 | Slack Web API (Bot Token) |
| AI 分析 | Claude API（Phase 7 で実装予定） |
| バッチ実行 | GitHub Actions (cron) |
| OAuth Worker | Cloudflare Workers (Hono) |
| Linter | Biome |

---

## 今後の実装予定

### Phase 7: AI 分析

- [ ] Claude API 連携
- [ ] 週次傾向分析プロンプト設計
- [ ] 日次コメント生成（ルールベース）

### Phase 9: テスト

- [ ] 評価ロジックのユニットテスト
- [ ] API クライアントのモックテスト
