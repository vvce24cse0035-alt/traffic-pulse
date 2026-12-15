import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createTrafficPulseServer } from './app.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const distDir = path.resolve(__dirname, '../dist');
const authStorageFile = path.resolve(__dirname, '../data/users.json');

const { server, stop } = createTrafficPulseServer({
  distDir,
  authStorageFile,
  enableSimulationLoop: true,
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Traffic Pulse server listening on http://0.0.0.0:${PORT}`);
});

function shutdown(signal) {
  console.log(`Received ${signal}, shutting down Traffic Pulse gracefully...`);
  stop();
  server.close(() => process.exit(0));
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
