import { GameStateMachine } from '../src/lib/GameStateMachine';

describe('GameStateMachine', () => {
  const gsm = new GameStateMachine();

  test('detects rug event via gameHistory', () => {
    const data = { gameHistory: [{}], active: true, rugged: true };
    expect(gsm.detectPhase(data)).toMatch(/RUG_EVENT/);
  });

  test('detects pre-round with cooldownTimer', () => {
    const data = { cooldownTimer: 5000, allowPreRoundBuys: true };
    expect(gsm.detectPhase(data)).toBe('PRE_ROUND');
  });

  test('active gameplay detection', () => {
    const data = { active: true, tickCount: 5, tradeCount: 1 };
    expect(gsm.detectPhase(data)).toBe('ACTIVE_GAMEPLAY');
  });
});
