import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import { PRNGVerifier } from '../lib/PRNGVerifier';
import config from '../config';
import { Pool } from 'pg';
const redis = new IORedis(config.REDIS_URL);
const pg = new Pool({ connectionString: config.PG_URL });

const verifier = new PRNGVerifier();

new Worker('prng-verifications', async job => {
  const { serverSeed, gameId, gameData } = job.data;
  const res = verifier.verify(serverSeed, gameId, gameData);
  await pg.query(
    `INSERT INTO prng_verifications(game_id, server_seed, expected_peak, actual_peak, match_result)
     VALUES($1,$2,$3,$4,$5)`,
    [gameId, serverSeed, res.expected.peakMultiplier, res.actual.peakMultiplier, res.match]
  );
  if (!res.match) {
    console.error('PRNG mismatch', { gameId, res });
  }
  return res;
}, { connection: redis });
