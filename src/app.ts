import Fastify from 'fastify';
import { Server } from 'socket.io';
import http from 'http';
import config from './config';
import { Pool } from 'pg';

const fastify = Fastify({ logger: true });
const server = http.createServer(fastify.server);
const io = new Server(server, { path: '/socket' });

const pool = new Pool({ connectionString: config.PG_URL });

fastify.get('/api/health', async () => ({ ok: true, ts: new Date().toISOString() }));

fastify.get('/api/games', async (req, reply) => {
  const q = await pool.query('SELECT id, start_time, end_time, rugged, peak_multiplier FROM games ORDER BY start_time DESC LIMIT 100');
  return q.rows;
});

io.on('connection', (socket) => {
  console.log('client connected', socket.id);
  socket.on('subscribe', (payload) => {
    (payload.channels || []).forEach((c: string) => socket.join(c));
  });
});

export const startServer = async () => {
  await server.listen({ port: config.PORT, host: '0.0.0.0' });
  console.log(`API listening on ${config.PORT}`);
  return { fastify, io };
};
