import { TokenLaunch } from '../types/signal.js';

type OnLaunch = (launch: TokenLaunch) => unknown | Promise<unknown>;

const ADJECTIVES = ['Moon', 'Turbo', 'Sneaky', 'Laser', 'Pepe', 'Brrr', 'Banana', 'Wizard'];
const NOUNS = ['Goblin', 'Shrek', 'WifHat', 'Cat', 'Coin', 'Doge', 'Rug', 'Rocket'];

export class MockLaunchFeed {
  private timer: NodeJS.Timeout | null = null;

  constructor(
    private readonly onLaunch: OnLaunch,
    private readonly intervalMs = 20_000
  ) {}

  start() {
    this.timer = setInterval(() => {
      const launch = makeRandomLaunch();
      void this.onLaunch(launch);
    }, this.intervalMs);
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}

function makeRandomLaunch(): TokenLaunch {
  const adjective = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  const symbol = `${adjective.slice(0, 2)}${noun.slice(0, 2)}${Math.floor(Math.random() * 90 + 10)}`.toUpperCase();
  const name = `${adjective} ${noun}`;

  return {
    tokenAddress: randomBase58(44),
    symbol,
    name,
    launchedAt: new Date().toISOString(),
    source: 'mock',
    socialLinks: Math.random() > 0.5 ? ['https://x.com/example'] : []
  };
}

function randomBase58(length: number): string {
  const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let result = '';

  for (let i = 0; i < length; i += 1) {
    result += alphabet[Math.floor(Math.random() * alphabet.length)];
  }

  return result;
}
