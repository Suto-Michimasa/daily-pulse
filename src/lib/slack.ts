import { env } from "../config/env.js";

interface SlackMessage {
  text: string;
  blocks?: SlackBlock[];
}

interface SlackBlock {
  type: string;
  text?: {
    type: string;
    text: string;
    emoji?: boolean;
  };
}

/**
 * Slack に通知を送信
 */
export async function sendSlackNotification(message: SlackMessage) {
  const response = await fetch(env.slack.webhookUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(message),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(
      `Failed to send Slack notification: ${response.status} - ${error}`
    );
  }
}

/**
 * シンプルなテキストメッセージを送信
 */
export async function sendSlackText(text: string) {
  return sendSlackNotification({ text });
}
