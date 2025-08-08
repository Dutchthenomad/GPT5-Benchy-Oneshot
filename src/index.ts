import { startServer } from './app';
import { RugsDataService } from './services/RugsDataService';

(async () => {
  await startServer();
  const svc = new RugsDataService();
  svc.start();
  console.log('Rugs Data Service started (dev mode)');
})();
