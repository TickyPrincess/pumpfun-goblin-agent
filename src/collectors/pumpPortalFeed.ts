import WebSocket from 'ws';
import { env } from '../config/env.js';
import { logger } from '../lib/logger.js';
import { TokenLaunch } from '../types/signal.js';

type OnLaunch = (launch: TokenLaunch) => unknown | Promise<unknown>;

export class PumpPortalFeed {
  private ws: WebSocket | null = null;
  private reconnectTimer: NodeJS.Timeout | null = null;

  constructor(private readonly onLaunch: OnLaunch) {}

  start() {
    this.connect();
  }

  stop() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  private connect() {
    logger.info({ url: env.PUMPPORTAL_WS }, 'Connecting to PumpPortal feed');
    this.ws = new WebSocket(env.PUMPPORTAL_WS);

    this.ws.on('open', () => {
      logger.info('PumpPortal websocket connected');

      // This message format is commonly used for PumpPortal-like streams.
      this.ws?.send(
        JSON.stringify({
          method: 'subscribeNewToken'
        })
      );
    });

    this.ws.on('message', async (raw) => {
      try {
        const data = JSON.parse(raw.toString());
        const launch = this.parseLaunch(data);
        if (!launch) {
          return;
        }

        await this.onLaunch(launch);
      } catch (error) {
        logger.debug({ error }, 'Skipping malformed feed message');
      }
    });

    this.ws.on('close', () => {
      logger.warn('PumpPortal websocket disconnected. Reconnecting in 5s...');
      this.scheduleReconnect();
    });

    this.ws.on('error', (error) => {
      logger.warn({ error }, 'PumpPortal websocket error');
      this.scheduleReconnect();
    });
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) {
      return;
    }

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, 5000);
  }

  private parseLaunch(data: Record<string, unknown>): TokenLaunch | null {
    const tokenAddress =
      (typeof data.mint === 'string' && data.mint) ||
      (typeof data.tokenAddress === 'string' && data.tokenAddress) ||
      (typeof data.address === 'string' && data.address);

    if (!tokenAddress) {
      return null;
    }

    const symbol = (typeof data.symbol === 'string' && data.symbol.trim()) || 'UNKNOWN';
    const name = (typeof data.name === 'string' && data.name.trim()) || symbol;

    return {
      tokenAddress,
      symbol,
      name,
      launchedAt: new Date().toISOString(),
      source: 'pumpportal',
      socialLinks: []
    };
  }
}
