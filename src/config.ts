import dotenv from 'dotenv';
dotenv.config();
export default {
  RUGS_WS: process.env.RUGS_WS || 'https://backend.rugs.fun',
  FRONTEND_VERSION: process.env.FRONTEND_VERSION || '1.0',
  PG_URL: process.env.PG_URL || 'postgres://rugs:rugs@localhost:5432/rugs',
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  PORT: +(process.env.PORT || 3000)
};
