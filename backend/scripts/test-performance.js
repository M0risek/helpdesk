import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { setTimeout as wait } from 'node:timers/promises';
import { createApp } from '../src/app.js';
import { readConfig } from '../src/config.js';
import { createDatabase } from '../src/database.js';
import { hashPassword } from '../src/passwords.js';
import { SESSION_COOKIE } from '../src/session-store.js';

const workersCount = 10;
const ticketsPerClient = 100;
const durationMs = 60_000;
const runId = randomUUID();
const password = `Perf-${randomUUID()}`;
const clientIds = [];
const sessionIds = new Set();
let database;
let server;
let origin;

async function request(path, { cookie, body, token } = {}) {
  const headers = {};
  if (cookie) headers.Cookie = cookie;
  if (body) {
    headers['Content-Type'] = 'application/json';
    headers['X-CSRF-Token'] = token;
  }
  const response = await fetch(`${origin}/api${path}`, {
    method: body ? 'POST' : 'GET',
    headers, body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10_000),
  });
  const session = response.headers.getSetCookie().find((entry) => entry.startsWith(`${SESSION_COOKIE}=`))?.split(';')[0];
  if (session) {
    const val = decodeURIComponent(session.slice(SESSION_COOKIE.length + 1));
    if (val.startsWith('s:') && val.includes('.')) sessionIds.add(val.slice(2, val.lastIndexOf('.')));
  }
  const data = await response.json().catch(() => null);
  return { status: response.status, data, session };
}

async function prepareClient(number, categoryId, passwordHash) {
  const email = `perf-${runId}-${number}@example.invalid`;
  const client = await database.createUser({ fullName: 'Klient testu wydajności', email, passwordHash });
  clientIds.push(client.id);
  const inserted = await database.execute(`
    INSERT INTO tickets (title, description, category_id, client_id)
    SELECT 'Zgłoszenie syntetyczne ' || LEVEL, 'Dane wyłącznie do pomiaru wydajności.', :categoryId, :clientId
    FROM dual CONNECT BY LEVEL <= ${ticketsPerClient}
  `, { categoryId, clientId: client.id }, { autoCommit: true });
  if (inserted.rowsAffected !== ticketsPerClient) throw new Error('Nie utworzono kompletu zgłoszeń syntetycznych.');

  const csrf = await request('/auth/csrf');
  if (csrf.status !== 200 || !csrf.session || !csrf.data?.csrfToken) throw new Error('Nie udało się utworzyć sesji testowej.');
  const login = await request('/auth/login', {
    cookie: csrf.session, token: csrf.data.csrfToken, body: { email, password },
  });
  if (login.status !== 200 || !login.session) throw new Error(`Logowanie klienta testowego zwróciło HTTP ${login.status}.`);
  const list = await request('/tickets', { cookie: login.session });
  if (list.status !== 200 || list.data?.pagination?.total !== ticketsPerClient || !list.data.data?.length) {
    throw new Error('Lista klienta testowego nie zawiera oczekiwanych zgłoszeń.');
  }
  return { cookie: login.session, ticketId: list.data.data[0].id };
}

async function measure(client, start, deadline, offset) {
  const samples = [];
  let next = start + offset * 100;
  let index = offset;
  while (next < deadline) {
    await wait(Math.max(0, next - performance.now()));
    const began = performance.now();
    if (began >= deadline) break;
    const list = index++ % 2 === 0;
    let status = 0;
    let ok = false;
    try {
      const response = await request(list ? '/tickets' : `/tickets/${client.ticketId}`, client);
      status = response.status;
      ok = status === 200 && (list
        ? response.data?.pagination?.total === ticketsPerClient && response.data?.data?.length > 0
        : response.data?.data?.id === client.ticketId);
    } catch {
      // Brak odpowiedzi HTTP to także nieudana próba.
    }
    samples.push({ type: list ? 'lista' : 'szczegóły', status, ok, ms: performance.now() - began });
    next = Math.max(next + 1000, performance.now());
  }
  return samples;
}

function p95(samples) {
  const sorted = samples.filter((sample) => sample.ok).map((sample) => sample.ms).sort((a, b) => a - b);
  return sorted[Math.ceil(sorted.length * 0.95) - 1];
}

try {
  const config = readConfig();
  if (config.auth.secureCookies || !/^(localhost|127\.0\.0\.1):\d+\//i.test(config.database.connectString)) {
    throw new Error('Użyj deweloperskiego schematu Oracle z adresem localhost lub 127.0.0.1.');
  }
  database = await createDatabase(config.database);
  await database.verifySchema();
  await database.verifyAuthSchema();
  const [category] = await database.getCategories();
  if (!category) throw new Error('Brakuje kategorii startowych w Oracle.');
  server = createServer(createApp(database, console, config.auth)).listen(0, '127.0.0.1');
  await once(server, 'listening');
  origin = `http://127.0.0.1:${server.address().port}`;

  console.log(`Pomiar ${runId}: 1000 syntetycznych zgłoszeń, 10 klientów, 60 s, do 1 odczytu/s na klienta.`);
  const clients = [];
  const passwordHash = await hashPassword(password);
  for (let i = 0; i < workersCount; i++) clients.push(await prepareClient(i + 1, category.id, passwordHash));

  const start = performance.now();
  const samples = (await Promise.all(clients.map((client, i) => measure(client, start, start + durationMs, i)))).flat();
  const failed = samples.filter((sample) => !sample.ok);
  const serverErrorRate = samples.filter(({ status }) => status >= 500).length / samples.length;
  let passed = samples.length > 0 && serverErrorRate < 0.01 && failed.every(({ status }) => status >= 500);
  for (const type of ['lista', 'szczegóły']) {
    const group = samples.filter((sample) => sample.type === type);
    const result = p95(group);
    console.log(`${type}: ${group.length} prób, p95 ${result === undefined ? 'brak' : `${result.toFixed(1)} ms`}.`);
    passed = passed && result !== undefined && result <= 2000;
  }
  console.log(`Razem: ${samples.length} odczytów, ${failed.length} nieudanych, 5xx: ${(serverErrorRate * 100).toFixed(2)}%.`);
  if (!passed) throw new Error('Nie spełniono kryteriów pomiaru NFR-07.');
  console.log('OK: kryteria NFR-07 spełnione w tym lokalnym scenariuszu.');
} catch (error) {
  console.error(`Pomiar wydajności: ${error.code || error.message}`);
  process.exitCode = 1;
} finally {
  if (server?.listening) await new Promise((resolve) => server.close(resolve));
  if (database) {
    try {
      for (const id of sessionIds) await database.destroySession(id);
      for (const id of clientIds) {
        await database.execute('DELETE FROM tickets WHERE client_id = :id', { id }, { autoCommit: true });
        await database.execute('DELETE FROM users WHERE id = :id', { id }, { autoCommit: true });
      }
      console.log('Usunięto dane utworzone przez ten pomiar.');
    } catch (error) {
      console.error(`Nie udało się zakończyć sprzątania. Identyfikator pomiaru: ${runId} (${error.code || 'INTERNAL_ERROR'}).`);
      process.exitCode = 1;
    } finally {
      await database.close();
    }
  }
}
