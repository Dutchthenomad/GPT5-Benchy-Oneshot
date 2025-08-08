# Rugs.fun Data Service (Scaffold)

This repository is a GitHub-ready scaffold for a production-ready data service that ingests read-only game events from rugs.fun, processes PRNG verification, detects "God Candle" events, persists data to PostgreSQL, and exposes REST + WebSocket endpoints to downstream clients.

## What’s included
- TypeScript + Node.js service skeleton
- Fastify HTTP server + Socket.IO server
- Read-only Socket.IO client to rugs.fun
- Worker (BullMQ) scaffold for PRNG verification jobs
- Postgres migration SQL
- Docker Compose for local dev

## Quickstart (local)
1. Copy `.env.example` → `.env` and adjust values.
2. `docker-compose up --build`
3. `npm run start:dev` (in `app` container or locally)

The app will attempt to connect to `RUGS_WS` as a read-only client. The worker is implemented under `src/workers`.

## Next steps
- Add production-ready config for secrets
- Implement batching of ticks and bulk writes
- Add Prometheus metrics and Grafana dashboards
- Add CI (tests, lint) and GitHub Actions

