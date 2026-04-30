import { env } from '../config/env.js';
import { logger } from '../lib/logger.js';
import { GOBLIN_SYSTEM_PROMPT } from '../prompts/goblinSystemPrompt.js';
import { GoblinSignal } from '../types/signal.js';

interface AIOutput {
  summary: string;
  extraReasons?: string[];
}

export class GoblinBrain {
  async enrich(signal: GoblinSignal): Promise<Pick<GoblinSignal, 'summary' | 'reasons'>> {
    if (!env.OPENAI_API_KEY) {
      return {
        summary: heuristicSummary(signal),
        reasons: signal.reasons
      };
    }

    try {
      const payload = {
        model: env.OPENAI_MODEL,
        messages: [
          { role: 'system', content: GOBLIN_SYSTEM_PROMPT },
          {
            role: 'user',
            content: JSON.stringify({
              token: signal.token,
              market: signal.market,
              scores: {
                goblinScore: signal.goblinScore,
                riskScore: signal.riskScore,
                confidence: signal.confidence,
                verdict: signal.verdict
              },
              reasons: signal.reasons
            })
          }
        ],
        temperature: 0.2,
        response_format: {
          type: 'json_object'
        }
      };

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.OPENAI_API_KEY}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const text = await response.text();
        logger.warn({ text }, 'OpenAI request failed, fallback to heuristic summary');
        return {
          summary: heuristicSummary(signal),
          reasons: signal.reasons
        };
      }

      const data = (await response.json()) as {
        choices?: Array<{ message?: { content?: string | null } }>;
      };

      const content = data.choices?.[0]?.message?.content;
      if (!content) {
        return {
          summary: heuristicSummary(signal),
          reasons: signal.reasons
        };
      }

      const parsed = safeParseJSON<AIOutput>(content);

      return {
        summary: parsed?.summary || heuristicSummary(signal),
        reasons: mergeReasons(signal.reasons, parsed?.extraReasons)
      };
    } catch (error) {
      logger.warn({ error }, 'Failed to enrich signal with AI');
      return {
        summary: heuristicSummary(signal),
        reasons: signal.reasons
      };
    }
  }
}

function mergeReasons(base: string[], extra?: string[]): string[] {
  const joined = [...base, ...(extra ?? [])];
  return Array.from(new Set(joined)).slice(0, 8);
}

function safeParseJSON<T>(value: string): T | null {
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

function heuristicSummary(signal: GoblinSignal): string {
  if (signal.verdict === 'APESHIT') {
    return `Strong momentum detected for ${signal.token.symbol}. Still high risk: size small and use stop rules.`;
  }

  if (signal.verdict === 'WATCH') {
    return `${signal.token.symbol} is tradable only if volume keeps growing. Wait for confirmation and tight risk.`;
  }

  return `${signal.token.symbol} currently looks weak or risky. Better skip and monitor next launches.`;
}
