import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { createApp } from '../src/app.js';
import { ProductStore } from '../src/product-store.js';

async function startApi(t) {
  const directory = await mkdtemp(join(tmpdir(), 'api-produtos-'));
  const store = new ProductStore(join(directory, 'products.json'));
  await store.initialize();
  const server = createServer(createApp(store));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await rm(directory, { recursive: true, force: true });
  });
  return `http://127.0.0.1:${server.address().port}`;
}

test('cadastra, consulta, atualiza e exclui um produto', async (t) => {
  const baseUrl = await startApi(t);
  const createdResponse = await fetch(`${baseUrl}/products`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Teclado', description: 'Mecânico', price: 299.9, stock: 8 }),
  });
  assert.equal(createdResponse.status, 201);
  const created = (await createdResponse.json()).data;

  const fetched = await fetch(`${baseUrl}/products/${created.id}`);
  assert.equal(fetched.status, 200);
  assert.equal((await fetched.json()).data.name, 'Teclado');

  const updated = await fetch(`${baseUrl}/products/${created.id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ stock: 5 }),
  });
  assert.equal(updated.status, 200);
  assert.equal((await updated.json()).data.stock, 5);

  const removed = await fetch(`${baseUrl}/products/${created.id}`, { method: 'DELETE' });
  assert.equal(removed.status, 204);
  assert.equal((await fetch(`${baseUrl}/products/${created.id}`)).status, 404);
});

test('rejeita produtos inválidos', async (t) => {
  const baseUrl = await startApi(t);
  const response = await fetch(`${baseUrl}/products`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: '', price: -1, stock: 1.5 }),
  });
  assert.equal(response.status, 422);
  assert.equal((await response.json()).details.length, 3);
});

test('exibe informações da API na rota inicial', async (t) => {
  const baseUrl = await startApi(t);
  const response = await fetch(baseUrl);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    message: 'API de Produtos funcionando.',
    products: '/products',
    health: '/health',
  });
});
