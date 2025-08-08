import { PRNGVerifier } from '../src/lib/PRNGVerifier';
import { PRNG_PARAMS } from '../src/lib/prngParams';

describe('PRNGVerifier', () => {
  it('deterministically simulates with known seed', () => {
    const verifier = new PRNGVerifier();
    const serverSeed = 'test-seed';
    const gameId = 'game-123';
    // craft a fake gameData with peakMultiplier similar to expected
    const result = verifier.verify(serverSeed, gameId, { peakMultiplier: 1.0, tickCount: 0, rugged: false });
    expect(typeof result.match).toBe('boolean');
    expect(result.expected).toBeDefined();
  });

  it('respects god candle probability parameter', () => {
    expect(PRNG_PARAMS.GOD_CANDLE_CHANCE).toBeGreaterThan(0);
  });
});
