import { validateProduct, normalizeProduct } from './validation.js';

const jsonHeaders = { 'content-type': 'application/json; charset=utf-8' };

function send(response, status, body) {
  response.writeHead(status, jsonHeaders);
  response.end(body === undefined ? undefined : JSON.stringify(body));
}

async function readJson(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 1_000_000) {
      const error = new Error('Corpo da requisição muito grande.');
      error.status = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  if (chunks.length === 0) return null;
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    const error = new Error('JSON inválido.');
    error.status = 400;
    throw error;
  }
}

export function createApp(store) {
  return async function app(request, response) {
    response.setHeader('access-control-allow-origin', '*');
    response.setHeader('access-control-allow-methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    response.setHeader('access-control-allow-headers', 'content-type');
    if (request.method === 'OPTIONS') return send(response, 204);

    try {
      const url = new URL(request.url, 'http://localhost');
      const match = url.pathname.match(/^\/products\/([^/]+)$/);

      if (request.method === 'GET' && url.pathname === '/') {
        return send(response, 200, {
          message: 'API de Produtos funcionando.',
          products: '/products',
          health: '/health',
        });
      }

      if (request.method === 'GET' && url.pathname === '/health') {
        return send(response, 200, { status: 'ok' });
      }

      if (request.method === 'GET' && url.pathname === '/products') {
        const activeParam = url.searchParams.get('active');
        if (activeParam !== null && !['true', 'false'].includes(activeParam)) {
          return send(response, 400, { error: 'active deve ser true ou false.' });
        }
        const products = await store.list({
          search: url.searchParams.get('search')?.trim() || undefined,
          active: activeParam === null ? undefined : activeParam === 'true',
        });
        return send(response, 200, { data: products, total: products.length });
      }

      if (request.method === 'GET' && match) {
        const product = await store.findById(decodeURIComponent(match[1]));
        return product
          ? send(response, 200, { data: product })
          : send(response, 404, { error: 'Produto não encontrado.' });
      }

      if (request.method === 'POST' && url.pathname === '/products') {
        const input = await readJson(request);
        const errors = validateProduct(input);
        if (errors.length) return send(response, 422, { error: 'Dados inválidos.', details: errors });
        const product = await store.create(normalizeProduct(input));
        response.setHeader('location', `/products/${product.id}`);
        return send(response, 201, { data: product });
      }

      if (['PUT', 'PATCH'].includes(request.method) && match) {
        const input = await readJson(request);
        const errors = validateProduct(input, { partial: request.method === 'PATCH' });
        if (errors.length) return send(response, 422, { error: 'Dados inválidos.', details: errors });
        const product = await store.update(decodeURIComponent(match[1]), normalizeProduct(input));
        return product
          ? send(response, 200, { data: product })
          : send(response, 404, { error: 'Produto não encontrado.' });
      }

      if (request.method === 'DELETE' && match) {
        const removed = await store.remove(decodeURIComponent(match[1]));
        return removed
          ? send(response, 204)
          : send(response, 404, { error: 'Produto não encontrado.' });
      }

      return send(response, 404, { error: 'Rota não encontrada.' });
    } catch (error) {
      console.error(error);
      return send(response, error.status ?? 500, {
        error: error.status ? error.message : 'Erro interno do servidor.',
      });
    }
  };
}
