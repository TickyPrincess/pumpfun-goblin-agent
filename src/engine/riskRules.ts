import { AnalysisDraft, MarketSnapshot, TokenLaunch } from '../types/signal.js';

export function scoreLaunch(token: TokenLaunch, market: MarketSnapshot): AnalysisDraft {
  const reasons: string[] = [];

  let momentum = 0;
  let risk = 50;

  const buySellRatio = (market.buys5m ?? 0) / Math.max(1, market.sells5m ?? 0);
  if (buySellRatio > 1.8) {
    momentum += 20;
    reasons.push('Buy pressure is stronger than sell pressure in last 5m.');
  } else if (buySellRatio < 0.9) {
    risk += 15;
    reasons.push('Sell pressure is dominating right now.');
  }

  if ((market.volume5mUsd ?? 0) > 30_000) {
    momentum += 20;
    reasons.push('Short-term volume is active.');
  } else {
    risk += 10;
    reasons.push('Low short-term volume, easy to manipulate.');
  }

  if ((market.liquidityUsd ?? 0) > 25_000) {
    momentum += 10;
    reasons.push('Liquidity is decent for fast entry/exit.');
  } else {
    risk += 15;
    reasons.push('Thin liquidity increases slippage risk.');
  }

  if (token.socialLinks && token.socialLinks.length > 0) {
    momentum += 8;
    reasons.push('Project has at least one social link.');
  } else {
    risk += 8;
    reasons.push('No socials detected.');
  }

  const cap = market.marketCapUsd ?? 0;
  if (cap > 0 && cap < 10_000_000) {
    momentum += 8;
    reasons.push('Market cap in early-stage range.');
  }

  const goblinScore = clamp(Math.round(momentum + (100 - risk) * 0.5), 0, 100);
  risk = clamp(risk, 0, 100);

  const confidence = clamp(
    Math.round(
      50 +
        (market.volume5mUsd ? 10 : 0) +
        (market.liquidityUsd ? 10 : 0) +
        (token.source === 'mock' ? -15 : 5)
    ),
    0,
    100
  );

  const verdict = goblinScore >= 75 ? 'APESHIT' : goblinScore >= 55 ? 'WATCH' : 'SKIP';

  return {
    goblinScore,
    riskScore: risk,
    confidence,
    verdict,
    reasons
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
