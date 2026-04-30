import Fastify from 'fastify';
import { env } from '../config/env.js';
import { SignalEngine } from '../engine/signalEngine.js';
import { SignalStore } from '../storage/signalStore.js';

export function buildApp() {
  const app = Fastify({
    logger: false
  });

  const store = new SignalStore(env.MAX_SIGNALS_STORED);
  const engine = new SignalEngine(store);

  app.get('/health', async () => ({
    ok: true,
    timestamp: new Date().toISOString(),
    mockMode: env.MOCK_MODE
  }));

  app.get('/api/signals', async (request) => {
    const query = request.query as { limit?: string };
    const limit = Number(query.limit ?? 20);

    return {
      count: Math.max(0, Math.min(200, limit)),
      items: store.list(limit)
    };
  });

  app.get('/api/signals/latest', async () => {
    return {
      item: store.latest()
    };
  });

  app.post('/api/analyze', async (request, reply) => {
    const body = request.body as {
      tokenAddress?: string;
      symbol?: string;
      name?: string;
      socialLinks?: string[];
    };

    if (!body?.tokenAddress) {
      reply.code(400);
      return {
        error: 'tokenAddress is required'
      };
    }

    const signal = await engine.analyzeManualLaunch({
      tokenAddress: body.tokenAddress,
      symbol: body.symbol,
      name: body.name,
      socialLinks: body.socialLinks
    });

    return {
      item: signal
    };
  });

  app.get('/', async () => {
    return {
      name: 'PumpFun Goblin Agent',
      version: '1.0.0',
      docs: '/docs',
      endpoints: ['/health', '/api/signals', '/api/signals/latest', '/api/analyze']
    };
  });

  app.get('/docs', async () => {
    return {
      message: 'See README.md in repository for full docs.'
    };
  });

  return { app, engine };
}
