import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ApiResponse,
  AuthError,
  FalconDataHub,
  ForbiddenError,
  NotFoundError,
  QuotaExceededError,
  RateLimitError,
  ValidationError,
} from '../dist/index.js';
import { HttpClient } from '../dist/http.js';

function makeSpyClient() {
  const calls = [];
  const dh = new FalconDataHub({ token: 'fdx_test' });
  dh.http = {
    async request(method, path, token, query, body) {
      calls.push({ method, path, token, query, body });
      return new ApiResponse({ success: true, statusCode: 200, message: 'OK', data: {} });
    },
  };
  return { dh, calls };
}

test('vehicle.search normaliza placa', async () => {
  const { dh, calls } = makeSpyClient();
  await dh.vehicle.search('abc-1d23');
  assert.equal(calls.at(-1).method, 'GET');
  assert.equal(calls.at(-1).path, 'private/v1/vehicles/ABC1D23/search');
});

test('cnpj mantem letras (alfanumerico 2026)', async () => {
  const { dh, calls } = makeSpyClient();
  await dh.cnpj.search('12.ABC.345/0001-99');
  assert.equal(calls.at(-1).path, 'private/v1/cnpj/12ABC345000199/search');
});

test('ip.search envia database_id no path', async () => {
  const { dh, calls } = makeSpyClient();
  await dh.ip.search('8.8.8.8', 1);
  assert.equal(calls.at(-1).path, 'private/v1/ip/8.8.8.8/search/database-id/1');
});

test('bcb.ipca envia ano no path', async () => {
  const { dh, calls } = makeSpyClient();
  await dh.bcb.ipca(2025);
  assert.equal(calls.at(-1).path, 'private/v1/bcb/ipca/2025');
});

test('fiscal.serviceCodesList envia filter[item]', async () => {
  const { dh, calls } = makeSpyClient();
  await dh.fiscal.serviceCodesList({ search: 'software', item: 1, page: 2 });
  assert.equal(calls.at(-1).path, 'private/v1/service-codes');
  assert.deepEqual(calls.at(-1).query, { search: 'software', 'filter[item]': 1, page: 2 });
});

test('validate.pix faz url encode', async () => {
  const { dh, calls } = makeSpyClient();
  await dh.validate.pix('chave@pix.com');
  assert.equal(calls.at(-1).path, 'private/v1/validate/pix/chave%40pix.com');
});

test('ApiResponse normaliza paginacao no bloco irmao', () => {
  const r = ApiResponse.fromBody(
    {
      data: [{ id: 1 }],
      pagination: { current_page: 2, per_page: 15, total: 500 },
    },
    200
  );
  assert.equal(r.meta.current_page, 2);
  assert.equal(r.meta.total, 500);
});

test('HttpClient mapeia erros HTTP tipados', async () => {
  const origFetch = globalThis.fetch;
  const mockFetch = (status, body, headers = {}) => {
    globalThis.fetch = async () =>
      new Response(JSON.stringify(body), { status, headers });
  };

  try {
    const http = new HttpClient('http://base');

    mockFetch(401, { message: 'sem token' });
    await assert.rejects(() => http.request('GET', 'x', 't'), AuthError);

    mockFetch(403, { message: 'proibido', ability: 'data:read' });
    await assert.rejects(
      () => http.request('GET', 'x', 't'),
      (err) => err instanceof ForbiddenError && err.ability === 'data:read'
    );

    mockFetch(404, { message: 'nao achou' });
    await assert.rejects(() => http.request('GET', 'x', 't'), NotFoundError);

    mockFetch(422, { message: 'invalido', errors: { placa: ['obrigatorio'] } });
    await assert.rejects(
      () => http.request('GET', 'x', 't'),
      (err) => err instanceof ValidationError && 'placa' in err.errors
    );

    mockFetch(402, {
      message: 'cota esgotada',
      code: 'vehicle_daily_quota_exceeded',
      data: { resets_at: '2026-12-19T00:00:00Z' },
    });
    await assert.rejects(
      () => http.request('GET', 'x', 't'),
      (err) =>
        err instanceof QuotaExceededError &&
        err.isVehicleDailyQuota === true &&
        err.resetsAt === '2026-12-19T00:00:00Z'
    );

    mockFetch(429, { message: 'devagar' }, { 'Retry-After': '45' });
    await assert.rejects(
      () => http.request('GET', 'x', 't'),
      (err) => err instanceof RateLimitError && err.retryAfter === 45
    );
  } finally {
    globalThis.fetch = origFetch;
  }
});
