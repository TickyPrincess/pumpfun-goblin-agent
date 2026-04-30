import 'dotenv/config';
import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(8787),
  LOG_LEVEL: z.string().default('info'),
  MOCK_MODE: z
    .string()
    .default('true')
    .transform((value) => value.toLowerCase() === 'true'),

  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default('gpt-4.1-mini'),

  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_CHAT_ID: z.string().optional(),

  DEXSCREENER_API_BASE: z.string().url().default('https://api.dexscreener.com'),
  PUMPPORTAL_WS: z.string().url().default('wss://pumpportal.fun/api/data'),

  MAX_SIGNALS_STORED: z.coerce.number().int().positive().default(500),
  MIN_GOBLIN_SCORE_TO_ALERT: z.coerce.number().int().min(0).max(100).default(70)
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.format());
  process.exit(1);
}

export const env = parsed.data;
