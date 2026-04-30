import { describe, expect, it } from 'vitest';
import { scoreLaunch } from '../src/engine/riskRules.js';
import { MarketSnapshot, TokenLaunch } from '../src/types/signal.js';

describe('scoreLaunch', () => {
  const launch: TokenLaunch = {
    tokenAddress: 'So11111111111111111111111111111111111111112',
    symbol: 'GOB',
    name: 'Goblin',
    launchedAt: new Date().toISOString(),
    source: 'manual',
    socialLinks: ['https://x.com/goblin']
  };

  it('returns APESHIT for strong market stats', () => {
    const market: MarketSnapshot = {
      priceUsd: 0.001,
      marketCapUsd: 1_200_000,
      volume5mUsd: 90_000,
      liquidityUsd: 70_000,
      buys5m: 80,
      sells5m: 20
    };

    const result = scoreLaunch(launch, market);
    expect(result.goblinScore).toBeGreaterThanOrEqual(75);
    expect(result.verdict).toBe('APESHIT');
  });

  it('returns SKIP for weak market stats', () => {
    const market: MarketSnapshot = {
      priceUsd: 0.000001,
      marketCapUsd: 20_000_000,
      volume5mUsd: 1_000,
      liquidityUsd: 2_000,
      buys5m: 5,
      sells5m: 30
    };

    const result = scoreLaunch(
      {
        ...launch,
        socialLinks: []
      },
      market
    );

    expect(result.goblinScore).toBeLessThan(55);
    expect(result.verdict).toBe('SKIP');
  });
});
