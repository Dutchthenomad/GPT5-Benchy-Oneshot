import { io } from "socket.io-client";
import { EventRegistry } from "../lib/EventRegistry";
import { GameStateMachine } from "../lib/GameStateMachine";
import { GodCandleDetector } from "../lib/GodCandleDetector";
import { Pool } from "pg";
import config from "../config";
import { Queue } from "bullmq";
import IORedis from "ioredis";

export class RugsDataService {
  private socket: ReturnType<typeof io>;
  private eventRegistry = new EventRegistry();
  private stateMachine = new GameStateMachine();
  private godDetector = new GodCandleDetector();
  private pg: Pool;
  private prngQueue: Queue;

  private priceHistory = new Map<string, number>();

  constructor() {
    this.pg = new Pool({ connectionString: config.PG_URL });
    const connection = new IORedis(config.REDIS_URL);
    this.prngQueue = new Queue('prng-verifications', { connection });
    this.socket = io(`${config.RUGS_WS}?frontend-version=${config.FRONTEND_VERSION}`, {
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
      transports: ['websocket','polling'],
      autoConnect: false
    });
    this.registerHandlers();
  }

  registerHandlers() {
    this.socket.on('connect', () => console.log('Connected to rugs.fun'));
    this.socket.on('disconnect', (reason) => console.error('Disconnected', reason));
    this.socket.on('gameStateUpdate', async (data:any) => { await this.handleGameStateUpdate(data); });
    this.socket.on('standard/newTrade', async (trade:any) => { await this.handleNewTrade(trade); });
  }

  start() {
    this.socket.connect();
  }

  async storeRawEvent(type: string, raw: any) {
    await this.pg.query(
      `INSERT INTO events(event_type, game_id, ts, raw_data) VALUES($1,$2,$3,$4)`,
      [type, raw.gameId ?? null, new Date(), raw]
    );
  }

  async handleGameStateUpdate(data: any) {
    if (!this.validateGameData(data)) return;
    await this.storeRawEvent('gameStateUpdate', data);

    const phase = this.stateMachine.detectPhase(data);
    const prev = this.priceHistory.get(data.gameId) ?? 1.0;
    this.priceHistory.set(data.gameId, data.price);

    const god = this.godDetector.check(data.price, prev, data.tickCount, data.gameId);
    if (god) {
      await this.pg.query(
        `INSERT INTO special_events(event_category, game_id, tick_index, event_data, rarity_score, ts)
         VALUES($1,$2,$3,$4,$5,$6)`,
         ['GOD_CANDLE', god.gameId, god.tickIndex, god, god.multiplier, new Date()]
      );
      console.log('GOD CANDLE', god);
    }

    if (phase.startsWith('RUG_EVENT')) {
      if (data.gameHistory && data.gameHistory[0] && data.gameHistory[0].provablyFair) {
        const g = data.gameHistory[0];
        await this.prngQueue.add('verify', { serverSeed: g.provablyFair.serverSeed, gameId: g.id, gameData: g });
      }
      this.priceHistory.delete(data.gameId);
    }

    await this.pg.query(
      `INSERT INTO game_ticks(game_id, tick_index, price, ts) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING`,
      [data.gameId, data.tickCount, data.price, new Date()]
    );
  }

  async handleNewTrade(trade: any) {
    if (trade.coinAddress !== null) return;
    if (trade.qty < 0.001 || trade.qty > 5.0) return;
    await this.pg.query(
      `INSERT INTO trades(game_id, username, trade_type, quantity, price, tick_index, ts)
       VALUES($1,$2,$3,$4,$5,$6,$7)`,
      [trade.gameId, trade.username, trade.type, trade.qty, trade.price || 0, trade.tickIndex || null, new Date()]
    );
  }

  validateGameData(d: any) {
    if (typeof d.active !== 'boolean') return false;
    if (typeof d.price !== 'number' || d.price < 0) return false;
    if (typeof d.tickCount !== 'number' || d.tickCount < 0) return false;
    if (!d.gameId) return false;
    return true;
  }
}
