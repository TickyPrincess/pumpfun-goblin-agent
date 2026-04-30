import { env } from './config/env.js';
import { logger } from './lib/logger.js';
import { buildApp } from './server/app.js';

async function bootstrap() {
  const { app, engine } = buildApp();

  engine.start();

  await app.listen({
    port: env.PORT,
    host: '0.0.0.0'
  });

  logger.info({ port: env.PORT }, 'PumpFun Goblin Agent is running');

  const shutdown = async (signal: string) => {
    logger.info({ signal }, 'Shutting down...');
    engine.stop();
    await app.close();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

bootstrap().catch((error) => {
  logger.error({ error }, 'Failed to bootstrap app');
  process.exit(1);
});
