import { describe, expect, it } from 'vitest';
import { SignalStore } from '../src/storage/signalStore.js';
import { GoblinSignal } from '../src/types/signal.js';

function makeSignal(id: string): GoblinSignal {
  return {
    id,
    token: {
      tokenAddress: id,
      symbol: 'TST',
      name: 'Test',
      launchedAt: new Date().toISOString(),
      source: 'manual'
    },
    market: { priceUsd: 0.1 },
    goblinScore: 50,
    riskScore: 50,
    confidence: 50,
    verdict: 'WATCH',
    summary: 'summary',
    reasons: [],
    createdAt: new Date().toISOString()
  };
}

describe('SignalStore', () => {
  it('keeps only the latest N items', () => {
    const store = new SignalStore(2);

    store.add(makeSignal('1'));
    store.add(makeSignal('2'));
    store.add(makeSignal('3'));

    const list = store.list(10);
    expect(list).toHaveLength(2);
    expect(list[0]?.id).toBe('3');
    expect(list[1]?.id).toBe('2');
  });
});
