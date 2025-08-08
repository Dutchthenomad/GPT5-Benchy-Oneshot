import seedrandom from 'seedrandom';
import { PRNG_PARAMS } from './prngParams';

export class PRNGVerifier {
  verify(serverSeed: string, gameId: string, gameData: any) {
    const combined = `${serverSeed}-${gameId}`;
    const rng = seedrandom(combined);
    let price = PRNG_PARAMS.STARTING_PRICE;
    let peak = price;
    let rugged = false;
    let tick = 0;
    for (tick = 0; tick < PRNG_PARAMS.MAX_TICKS && !rugged; tick++) {
      if (rng() < PRNG_PARAMS.RUG_PROB) { rugged = true; break; }
      if (rng() < PRNG_PARAMS.GOD_CANDLE_CHANCE && price <= 100) {
        price *= PRNG_PARAMS.GOD_CANDLE_MOVE;
      } else {
        const drift = PRNG_PARAMS.DRIFT_MIN + rng() * (PRNG_PARAMS.DRIFT_MAX - PRNG_PARAMS.DRIFT_MIN);
        if (rng() < PRNG_PARAMS.BIG_MOVE_CHANCE) {
          const big = PRNG_PARAMS.BIG_MOVE_MIN + rng() * (PRNG_PARAMS.BIG_MOVE_MAX - PRNG_PARAMS.BIG_MOVE_MIN);
          price *= (1 + big * (rng() < 0.5 ? -1 : 1));
        } else {
          price *= (1 + drift);
        }
      }
      if (price > peak) peak = price;
    }
    return {
      expected: { peakMultiplier: peak, finalTick: tick, rugged },
      actual: { peakMultiplier: gameData.peakMultiplier, finalTick: gameData.tickCount, rugged: gameData.rugged },
      match: Math.abs(peak - (gameData.peakMultiplier ?? 0)) < 0.0001
    };
  }
}
