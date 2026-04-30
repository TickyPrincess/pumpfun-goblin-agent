import { GoblinBrain } from '../ai/goblinBrain.js';
import { DexScreenerClient } from '../collectors/dexScreenerClient.js';
import { MockLaunchFeed } from '../collectors/mockLaunchFeed.js';
import { PumpPortalFeed } from '../collectors/pumpPortalFeed.js';
import { env } from '../config/env.js';
import { makeId } from '../lib/id.js';
import { logger } from '../lib/logger.js';
import { TelegramNotifier } from '../notifiers/telegramNotifier.js';
import { SignalStore } from '../storage/signalStore.js';
import { GoblinSignal, TokenLaunch } from '../types/signal.js';
import { scoreLaunch } from './riskRules.js';

export class SignalEngine {
  private readonly dexClient = new DexScreenerClient();
  private readonly brain = new GoblinBrain();
  private readonly notifier = new TelegramNotifier();
  private readonly feed: PumpPortalFeed | MockLaunchFeed;

  constructor(private readonly store: SignalStore) {
    this.feed = env.MOCK_MODE
      ? new MockLaunchFeed((launch) => this.processLaunch(launch), 15_000)
      : new PumpPortalFeed((launch) => this.processLaunch(launch));
  }

  start() {
    logger.info({ mockMode: env.MOCK_MODE }, 'Starting signal engine');
    this.feed.start();
  }

  stop() {
    this.feed.stop();
  }

  async analyzeManualLaunch(payload: {
    tokenAddress: string;
    symbol?: string;
    name?: string;
    socialLinks?: string[];
  }): Promise<GoblinSignal> {
    const launch: TokenLaunch = {
      tokenAddress: payload.tokenAddress,
      symbol: payload.symbol ?? 'MANUAL',
      name: payload.name ?? payload.symbol ?? 'Manual Token',
      launchedAt: new Date().toISOString(),
      source: 'manual',
      socialLinks: payload.socialLinks ?? []
    };

    return this.processLaunch(launch);
  }

  private async processLaunch(launch: TokenLaunch): Promise<GoblinSignal> {
    const market = await this.dexClient.getSnapshot(launch.tokenAddress);
    const base = scoreLaunch(launch, market);

    const draft: GoblinSignal = {
      id: makeId(),
      token: launch,
      market,
      goblinScore: base.goblinScore,
      riskScore: base.riskScore,
      confidence: base.confidence,
      verdict: base.verdict,
      reasons: base.reasons,
      summary: '',
      createdAt: new Date().toISOString()
    };

    const enriched = await this.brain.enrich(draft);
    const signal: GoblinSignal = {
      ...draft,
      summary: enriched.summary,
      reasons: enriched.reasons
    };

    this.store.add(signal);

    if (signal.goblinScore >= env.MIN_GOBLIN_SCORE_TO_ALERT) {
      await this.notifier.sendSignal(signal);
    }

    logger.info(
      {
        token: signal.token.symbol,
        verdict: signal.verdict,
        goblinScore: signal.goblinScore,
        source: signal.token.source
      },
      'Signal generated'
    );

    return signal;
  }
}
