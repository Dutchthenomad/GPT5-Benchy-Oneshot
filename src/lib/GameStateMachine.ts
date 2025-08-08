export class GameStateMachine {
  currentPhase = 'UNKNOWN';
  detectPhase(data: any) {
    if (data.gameHistory && Array.isArray(data.gameHistory)) {
      if (data.active === true && data.rugged === true) return 'RUG_EVENT_1_SEED_REVEAL';
      if (data.active === false && data.rugged === true) return 'RUG_EVENT_2_NEW_GAME_SETUP';
    }
    if (typeof data.cooldownTimer === 'number' && data.cooldownTimer > 0 && data.cooldownTimer <= 10000 && data.allowPreRoundBuys === true) return 'PRE_ROUND';
    if (data.cooldownTimer > 10000 && data.rugged === true && data.active === false) return 'COOLDOWN';
    if (data.active === true && (data.tickCount ?? 0) > 0 && (data.tradeCount ?? 0) > 0) return 'ACTIVE_GAMEPLAY';
    if (data.active === true && (data.tickCount ?? 0) === 0) return 'GAME_START';
    return 'UNKNOWN';
  }
}
