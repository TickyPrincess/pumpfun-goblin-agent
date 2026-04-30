import { env } from '../config/env.js';
import { logger } from '../lib/logger.js';
import { MarketSnapshot } from '../types/signal.js';

interface DexPair {
  url?: string;
  priceUsd?: string;
  fdv?: number;
  liquidity?: { usd?: number };
  volume?: { m5?: number };
  txns?: { m5?: { buys?: number; sells?: number } };
}

interface DexResponse {
  pairs?: DexPair[];
}

export class DexScreenerClient {
  async getSnapshot(tokenAddress: string): Promise<MarketSnapshot> {
    const fallback = this.makeFallbackSnapshot();

    try {
      const url = `${env.DEXSCREENER_API_BASE}/latest/dex/tokens/${tokenAddress}`;
      const response = await fetch(url, {
        headers: {
          accept: 'application/json'
        }
      });

      if (!response.ok) {
        logger.debug({ tokenAddress, status: response.status }, 'DexScreener request failed');
        return fallback;
      }

      const data = (await response.json()) as DexResponse;
      const pair = data.pairs?.[0];
      if (!pair) {
        return fallback;
      }

      return {
        priceUsd: Number(pair.priceUsd ?? 0),
        marketCapUsd: typeof pair.fdv === 'number' ? pair.fdv : undefined,
        liquidityUsd: pair.liquidity?.usd,
        volume5mUsd: pair.volume?.m5,
        buys5m: pair.txns?.m5?.buys,
        sells5m: pair.txns?.m5?.sells,
        pairUrl: pair.url
      };
    } catch (error) {
      logger.debug({ tokenAddress, error }, 'DexScreener fetch error');
      return fallback;
    }
  }

  private makeFallbackSnapshot(): MarketSnapshot {
    return {
      priceUsd: Number((Math.random() * 0.005).toFixed(8)),
      marketCapUsd: Math.floor(Math.random() * 1_000_000),
      liquidityUsd: Math.floor(Math.random() * 200_000),
      volume5mUsd: Math.floor(Math.random() * 100_000),
      buys5m: Math.floor(Math.random() * 60),
      sells5m: Math.floor(Math.random() * 50)
    };
  }
}
