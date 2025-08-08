export class GodCandleDetector {
  GOD_CANDLE_THRESHOLD = 10.0;
  GOD_CANDLE_PROBABILITY = 0.00001;

  check(currentPrice: number, previousPrice: number, tickIndex: number, gameId: string) {
    if (previousPrice <= 0) previousPrice = 1.0;
    const multiplier = currentPrice / previousPrice;
    if (multiplier >= this.GOD_CANDLE_THRESHOLD) {
      const event = {
        gameId, tickIndex, previousPrice, currentPrice, multiplier,
        timestamp: new Date().toISOString(),
        probability: this.GOD_CANDLE_PROBABILITY,
        rarityScore: 1 / this.GOD_CANDLE_PROBABILITY
      };
      return event;
    }
    return null;
  }
}
