import { config } from "dotenv";

// ローカル実行時は ../../.env から読み込む（GitHub Actions では環境変数が設定済み）
config({ path: "../../.env" });

function getEnvVar(name: string, required = true): string {
  const value = process.env[name];
  if (required && !value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value ?? "";
}

export const env = {
  // Supabase
  supabase: {
    url: getEnvVar("SUPABASE_URL"),
    serviceRoleKey: getEnvVar("SUPABASE_SERVICE_ROLE_KEY"),
  },

  // Fitbit
  fitbit: {
    clientId: getEnvVar("FITBIT_CLIENT_ID"),
    clientSecret: getEnvVar("FITBIT_CLIENT_SECRET"),
    redirectUri: getEnvVar("FITBIT_REDIRECT_URI", false),
    authWorkerUrl: getEnvVar("FITBIT_AUTH_WORKER_URL", false),
  },

  // Slack (Phase 6 で使用)
  slack: {
    botToken: getEnvVar("SLACK_BOT_TOKEN", false),
    channelId: getEnvVar("SLACK_CHANNEL_ID", false),
  },

  // Claude (Phase 7 で使用)
  anthropic: {
    apiKey: getEnvVar("ANTHROPIC_API_KEY", false),
  },

  // App Settings
  targets: {
    bedtime: getEnvVar("TARGET_BEDTIME", false) || "01:00",
    sleepHours: Number(getEnvVar("TARGET_SLEEP_HOURS", false)) || 7,
    proteinG: Number(getEnvVar("TARGET_PROTEIN_G", false)) || 100,
  },
} as const;
