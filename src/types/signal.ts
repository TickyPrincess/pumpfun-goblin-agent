export type LaunchSource = 'pumpportal' | 'mock' | 'manual';

export interface TokenLaunch {
  tokenAddress: string;
  symbol: string;
  name: string;
  launchedAt: string;
  source: LaunchSource;
  socialLinks?: string[];
}

export interface MarketSnapshot {
  priceUsd: number;
  marketCapUsd?: number;
  volume5mUsd?: number;
  liquidityUsd?: number;
  buys5m?: number;
  sells5m?: number;
  pairUrl?: string;
}

export type SignalVerdict = 'APESHIT' | 'WATCH' | 'SKIP';

export interface GoblinSignal {
  id: string;
  token: TokenLaunch;
  market: MarketSnapshot;
  goblinScore: number;
  riskScore: number;
  confidence: number;
  verdict: SignalVerdict;
  summary: string;
  reasons: string[];
  createdAt: string;
}

export interface AnalysisDraft {
  goblinScore: number;
  riskScore: number;
  confidence: number;
  verdict: SignalVerdict;
  reasons: string[];
}
