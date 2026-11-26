import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium, firefox } from 'playwright';
import { createApp } from '../../backend/src/app.js';
import { readConfig } from '../../backend/src/config.js';
import { createDatabase } from '../../backend/src/database.js';
import { hashPassword } from '../../backend/src/passwords.js';
import { SESSION_COOKIE } from '../../backend/src/session-store.js';

const targets = {
  chrome: () => chromium.launch({ channel: 'chrome', timeout: 20_000 }),
  edge: () => chromium.launch({ channel: 'msedge', timeout: 20_000 }),
  firefox: () => firefox.launch({ timeout: 20_000 }),
};
const browsers = process.argv.length > 2 ? [...new Set(process.argv.slice(2))] : Object.keys(targets);
const widths = [1440, 768, 390];
const runId = randomUUID();
const password = `Browser-${randomUUID()}`;
const sessionIds = new Set();
let database, server, client, staff;
let step = 'konfiguracja';

async function checkLayout(page) {
  assert.equal(await page.evaluate(() => (
    document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
  )), false, 'Strona przewija się w poziomie.');
}

async function login(page, base, user) {
  await page.goto(base);
  await page.getByRole('heading', { name: 'Zaloguj się', exact: true }).waitFor();
  await page.getByRole('link', { name: 'Przejdź do treści' }).focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.activeElement?.id === 'main-content');
  await checkLayout(page);

  const submit = page.getByRole('button', { name: 'Zaloguj się', exact: true });
  await submit.focus();
  await page.keyboard.press('Enter');
  await page.getByText('Podaj poprawny adres e-mail.').waitFor();
  await page.waitForFunction(() => document.activeElement?.id === 'auth-email');
  await page.getByLabel('Adres e-mail').fill(user.email);
  await page.getByLabel('Hasło', { exact: true }).fill(password);
  await submit.focus();
  await page.keyboard.press('Enter');
  await page.getByRole('link', { name: 'Pulpit', exact: true }).waitFor();
  await checkLayout(page);
}

async function runScenario(browser, name, width, base, categoryId) {
  const contexts = [];
  async function makePage() {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    context.setDefaultTimeout(10_000);
    contexts.push(context);
    return context.newPage();
  }

  try {
    const title = `QA ${name} ${width} ${runId}`;
    const clientPage = await makePage();
    await login(clientPage, base, client);
    await clientPage.getByRole('link', { name: 'Zgłoszenia', exact: true }).click();
    await clientPage.getByRole('link', { name: 'Nowe zgłoszenie', exact: true }).click();
    const submitTicket = clientPage.getByRole('button', { name: 'Wyślij zgłoszenie' });
    await submitTicket.focus();
    await clientPage.keyboard.press('Enter');
    await clientPage.getByText('Tytuł powinien mieć od 3 do 200 znaków.').waitFor();
    await clientPage.waitForFunction(() => document.activeElement?.id === 'ticket-title');
    await checkLayout(clientPage);

    await clientPage.getByLabel('Tytuł zgłoszenia').fill(title);
    await clientPage.getByLabel('Kategoria sprzętu').selectOption(String(categoryId));
    await clientPage.getByLabel('Opis problemu').fill('Przykładowa usterka komputera na potrzeby testu. 🔧');
    await submitTicket.focus();
    await clientPage.keyboard.press('Enter');
    await clientPage.getByRole('heading', { name: title }).waitFor();
    await checkLayout(clientPage);
    const detailUrl = clientPage.url();

    const staffPage = await makePage();
    await login(staffPage, base, staff);
    await staffPage.goto(detailUrl);
    await staffPage.getByRole('heading', { name: title }).waitFor();
    await staffPage.getByRole('button', { name: 'Przypisz do mnie' }).click();
    await staffPage.getByLabel('Status zgłoszenia').selectOption('IN_PROGRESS');
    const save = staffPage.getByRole('button', { name: 'Zapisz obsługę' });
    await save.click();
    await staffPage.getByText('W trakcie', { exact: true }).and(staffPage.locator('.ticket-status')).waitFor();
    await checkLayout(staffPage);
    await staffPage.getByLabel('Status zgłoszenia').selectOption('CLOSED');
    await save.click();
    await staffPage.getByText('Obsługa została zakończona.', { exact: false }).waitFor();

    await clientPage.reload();
    await clientPage.getByRole('heading', { name: title }).waitFor();
    await clientPage.getByText('Zamknięte', { exact: true }).and(clientPage.locator('.ticket-status')).waitFor();
    assert.equal(await clientPage.getByRole('button', { name: 'Edytuj zgłoszenie' }).count(), 0);
    await checkLayout(clientPage);
  } finally {
    for (const context of contexts) {
      for (const cookie of await context.cookies(base)) {
        if (cookie.name !== SESSION_COOKIE) continue;
        const value = decodeURIComponent(cookie.value);
        if (value.startsWith('s:') && value.includes('.')) sessionIds.add(value.slice(2, value.lastIndexOf('.')));
      }
      await context.close();
    }
  }
}

try {
  if (browsers.some((name) => !Object.hasOwn(targets, name))) throw new Error('Wybierz: chrome, edge lub firefox.');
  const build = new URL('../dist/', import.meta.url);
  await access(new URL('index.html', build)).catch(() => {
    throw new Error('Uruchom najpierw npm run build w katalogu helpdesk.');
  });
  process.loadEnvFile(new URL('../../backend/.env', import.meta.url));
  const config = readConfig();
  if (config.auth.secureCookies || !/^(localhost|127\.0\.0\.1):\d+\//i.test(config.database.connectString)) {
    throw new Error('Użyj lokalnego Oracle i NODE_ENV=development.');
  }
  database = await createDatabase(config.database);
  await database.verifySchema();
  await database.verifyAuthSchema();
  const [category] = await database.getCategories();
  if (!category) throw new Error('Brakuje kategorii startowych.');
  const hash = await hashPassword(password);
  client = await database.createUser({ fullName: 'Klient testu przeglądarkowego', email: `browser-client-${runId}@example.invalid`, passwordHash: hash });
  staff = await database.createUser({ fullName: 'Pracownik testu przeglądarkowego', email: `browser-staff-${runId}@example.invalid`, passwordHash: hash, role: 'STAFF' });

  const webRoot = fileURLToPath(build);
  server = createApp(database, console, { ...config.auth, webRoot }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}/`;
  for (const name of browsers) {
    step = `uruchomienie ${name}`;
    const browser = await targets[name]();
    try {
      for (const width of widths) {
        step = `${name}, ${width} px`;
        await runScenario(browser, name, width, base, category.id);
        console.log(`OK: ${name} ${browser.version()}, ${width} px, klawiatura, zgłoszenie i obie role.`);
      }
    } finally {
      await browser.close();
    }
  }
} catch (error) {
  console.error(`Test przeglądarkowy: ${step}. ${error.message}`);
  process.exitCode = 1;
} finally {
  if (server?.listening) await new Promise((resolve) => server.close(resolve));
  if (database) {
    try {
      for (const id of sessionIds) await database.destroySession(id);
      if (client) await database.execute('DELETE FROM tickets WHERE client_id = :id', { id: client.id }, { autoCommit: true });
      for (const user of [client, staff].filter(Boolean)) {
        await database.execute('DELETE FROM users WHERE id = :id', { id: user.id }, { autoCommit: true });
      }
      console.log('Usunięto dane utworzone przez test przeglądarkowy.');
    } catch (error) {
      console.error(`Nie udało się zakończyć sprzątania. Identyfikator testu: ${runId} (${error.code || 'INTERNAL_ERROR'}).`);
      process.exitCode = 1;
    } finally {
      await database.close();
    }
  }
}
