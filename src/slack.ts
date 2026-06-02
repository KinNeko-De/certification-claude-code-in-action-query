/**
 * Slack integration.
 *
 * Sends messages to Slack channels via the Web API (`chat.postMessage`).
 * Requires a bot token with the `chat:write` scope, supplied through the
 * `SLACK_BOT_TOKEN` environment variable.
 */

const SLACK_POST_MESSAGE_URL = "https://slack.com/api/chat.postMessage";

export interface SlackPostResult {
  ok: boolean;
  error?: string;
  ts?: string;
  channel?: string;
}

/**
 * Post a plain-text message to a Slack channel.
 *
 * @param channel Channel to post to, e.g. `#order-alerts`.
 * @param text    Message body (supports Slack mrkdwn).
 * @returns The parsed Slack API response on success.
 * @throws If the bot token is missing or the Slack API returns an error.
 */
export async function sendSlackMessage(
  channel: string,
  text: string
): Promise<SlackPostResult> {
  const token = process.env.SLACK_BOT_TOKEN;
  if (!token) {
    throw new Error(
      "SLACK_BOT_TOKEN environment variable is not set; cannot send Slack message."
    );
  }

  const response = await fetch(SLACK_POST_MESSAGE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ channel, text }),
  });

  const result = (await response.json()) as SlackPostResult;

  if (!result.ok) {
    throw new Error(
      `Slack API request failed: ${result.error ?? "unknown_error"}`
    );
  }

  return result;
}
