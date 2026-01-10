# daily-pulse 実装計画

## 技術スタック（確定）

| コンポーネント | 技術 |
|---------------|------|
| 言語 | TypeScript (Node.js) |
| データベース | Supabase (PostgreSQL) |
| データ取得 | Fitbit Web API (OAuth 2.0) |
| 通知 | Slack Web API (Bot Token) |
| AI 分析 | Claude API |
| バッチ実行 | GitHub Actions |
| OAuth Worker | Cloudflare Workers |
| パッケージ管理 | pnpm (workspace) |
| Linter | Biome |

---

## Phase 1: 環境構築・外部サービス設定 ✅ 完了

### 1.1 プロジェクト初期化

- [x] Node.js プロジェクト初期化（pnpm init）
- [x] TypeScript 設定（tsconfig.json）
- [x] Biome 設定（biome.json）
- [x] .env.example 作成
- [x] .gitignore 設定

### 1.2 Fitbit 開発者登録・アプリ作成

- [x] Fitbit 開発者ポータルでアカウント作成
- [x] 新規アプリケーション登録
- [x] Client ID / Client Secret 取得
- [x] 必要なスコープの確認（sleep, weight, activity, nutrition）

### 1.3 Supabase プロジェクト作成

- [x] Supabase でプロジェクト作成
- [x] プロジェクト URL / service_role key 取得
- [x] データベーススキーマ作成

### 1.4 Slack 設定

- [x] Slack App 作成
- [x] Bot Token + Channel ID 取得
- [x] 通知先チャンネル設定

### 1.5 Claude API 設定

- [ ] Anthropic Console で API Key 取得（Phase 7 で使用）

---

## Phase 2: データベース設計・構築 ✅ 完了

### 2.1 スキーマ設計

- [x] fitbit_tokens テーブル
- [x] sleep_logs テーブル
- [x] nutrition_logs テーブル
- [x] weight_logs テーブル
- [x] activity_logs テーブル
- [x] daily_activity_summaries テーブル
- [x] daily_summaries テーブル

### 2.2 マイグレーション実行

- [x] Supabase でスキーマ作成
- [x] インデックス設定

---

## Phase 3: Fitbit API 認証基盤 ✅ 完了

### 3.1 OAuth 2.0 認証フロー実装

- [x] 認証 URL 生成ユーティリティ
- [x] コールバックハンドラー（Cloudflare Workers）
- [x] トークンの Supabase 保存
- [x] リフレッシュトークンによる自動更新

---

## Phase 4: データ取得機能 ✅ 完了

### 4.1 Fitbit API クライアント実装

- [x] 睡眠データ取得
- [x] 体重データ取得
- [x] 運動データ取得
- [x] 食事データ取得
- [x] エラーハンドリング

### 4.2 データ保存処理

- [x] 取得データを各テーブルに UPSERT
- [x] data-fetcher.ts 実装

---

## Phase 5: 評価ロジック実装 ✅ 完了

### 5.1 睡眠評価

- [x] 睡眠時間評価関数
- [x] 就寝時刻ブレ計算（目標との差分）
- [x] 総合評価決定ロジック（👍/⚠️/😵）

### 5.2 食事評価

- [x] タンパク質評価関数
- [x] 欠損データ処理

---

## Phase 6: Slack 通知実装 ✅ 完了

### 6.1 日次サマリー通知（22:00）

- [x] メッセージフォーマッター
- [x] Slack Web API (chat.postMessage) 送信関数
- [x] 欠損データ表示ロジック

### 6.2 週次レポート通知（日曜 21:00）

- [ ] 週間データ集計クエリ（Phase 7 で実装）
- [ ] LLM による傾向分析（Phase 7 で実装）

---

## Phase 7: AI 分析実装 ⏳ 未着手

### 7.1 日次コメント生成

- [ ] ルールベースコメント生成
- [ ] 条件分岐パターン定義

### 7.2 週次傾向分析

- [ ] Claude API 連携
- [ ] プロンプト設計
- [ ] 週間データのコンテキスト生成
- [ ] レスポンス整形

---

## Phase 8: バッチ処理・スケジューリング ✅ 完了

### 8.1 GitHub Actions ワークフロー

- [x] 日次バッチワークフロー（daily-batch.yml）
- [x] 週次バッチワークフロー（weekly-batch.yml）
- [x] GitHub Secrets 設定

### 8.2 Cloudflare Workers（OAuth）

- [x] auth-worker デプロイ
- [x] Fitbit OAuth コールバック処理
- [x] 再認証エラー時の Slack 通知

---

## Phase 9: テスト・動作確認 ⏳ 一部完了

### 9.1 手動テスト

- [x] Fitbit API 実データ取得テスト
- [x] Supabase CRUD テスト
- [x] Slack 通知テスト
- [x] GitHub Actions 実行テスト

### 9.2 自動テスト

- [ ] 評価ロジックのテスト
- [ ] API クライアントのモックテスト

---

## 進捗サマリー

| Phase | 内容 | 状態 |
|-------|------|------|
| 1 | 環境構築 | ✅ 完了 |
| 2 | データベース | ✅ 完了 |
| 3 | Fitbit 認証 | ✅ 完了 |
| 4 | データ取得 | ✅ 完了 |
| 5 | 評価ロジック | ✅ 完了 |
| 6 | Slack 通知 | ✅ 完了 |
| 7 | AI 分析 | ⏳ 未着手 |
| 8 | GitHub Actions | ✅ 完了 |
| 9 | テスト | ⏳ 一部完了 |

**現在の状態**: 日次バッチが GitHub Actions で自動実行される状態。週次レポートと AI 分析は未実装。
