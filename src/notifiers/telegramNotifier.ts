import { env } from '../config/env.js';
import { logger } from '../lib/logger.js';
import { GoblinSignal } from '../types/signal.js';

export class TelegramNotifier {
  private enabled: boolean;

  constructor() {
    this.enabled = Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID);
  }

  async sendSignal(signal: GoblinSignal): Promise<void> {
    if (!this.enabled) {
      return;
    }

    const message = formatSignal(signal);

    try {
      const url = `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text: message,
          parse_mode: 'Markdown'
        })
      });

      if (!response.ok) {
        const text = await response.text();
        logger.warn({ text }, 'Failed to send Telegram message');
      }
    } catch (error) {
      logger.warn({ error }, 'Telegram notifier error');
    }
  }
}

function formatSignal(signal: GoblinSignal): string {
  const lines = [
    `👹 *PumpFun Goblin Signal*`,
    `*${signal.token.name}* ($${signal.token.symbol})`,
    `Address: \`${signal.token.tokenAddress}\``,
    `Verdict: *${signal.verdict}*`,
    `Goblin score: *${signal.goblinScore}/100*`,
    `Risk score: *${signal.riskScore}/100*`,
    `Confidence: *${signal.confidence}%*`,
    `\n${signal.summary}`,
    `\nTop reasons:`,
    ...signal.reasons.slice(0, 4).map((reason) => `• ${escapeMarkdown(reason)}`)
  ];

  if (signal.market.pairUrl) {
    lines.push(`\nChart: ${signal.market.pairUrl}`);
  }

  return lines.join('\n');
}

function escapeMarkdown(text: string): string {
  return text.replace(/[_*\[\]()~`>#+\-=|{}.!]/g, '\\$&');
}
