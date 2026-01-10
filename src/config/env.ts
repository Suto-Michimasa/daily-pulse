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
    anonKey: getEnvVar("SUPABASE_ANON_KEY"),
    serviceRoleKey: getEnvVar("SUPABASE_SERVICE_ROLE_KEY"),
  },

  // Fitbit
  fitbit: {
    clientId: getEnvVar("FITBIT_CLIENT_ID"),
    clientSecret: getEnvVar("FITBIT_CLIENT_SECRET"),
    redirectUri: getEnvVar("FITBIT_REDIRECT_URI"),
  },

  // Slack
  slack: {
    webhookUrl: getEnvVar("SLACK_WEBHOOK_URL"),
  },

  // Claude
  anthropic: {
    apiKey: getEnvVar("ANTHROPIC_API_KEY"),
  },

  // App Settings
  targets: {
    bedtime: getEnvVar("TARGET_BEDTIME", false) || "01:00",
    sleepHours: Number(getEnvVar("TARGET_SLEEP_HOURS", false)) || 7,
    proteinG: Number(getEnvVar("TARGET_PROTEIN_G", false)) || 100,
  },
} as const;
