import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { createApp } from './app.js';
import { ProductStore } from './product-store.js';

const preferredPort = Number(process.env.PORT ?? 3000);
const dataFile = resolve(process.env.DATA_FILE ?? './data/produtos.json');
const store = new ProductStore(dataFile);

await store.initialize();

const server = createServer(createApp(store));
let currentPort = preferredPort;

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE' && currentPort < preferredPort + 10) {
    console.log(`A porta ${currentPort} está ocupada. Tentando a porta ${currentPort + 1}...`);
    currentPort += 1;
    setTimeout(() => server.listen(currentPort), 100);
    return;
  }

  console.error(`Não foi possível iniciar a API: ${error.message}`);
  process.exitCode = 1;
});

server.on('listening', () => {
  console.log(`API disponível em http://localhost:${currentPort}`);
});

server.listen(currentPort);
