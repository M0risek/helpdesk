const address = process.argv[2];
let step = 'adres wdrożenia';

async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10000), redirect: 'error' });
  if (response.status !== 200) throw new Error(`Odpowiedź HTTP ${response.status}.`);
  return response;
}

try {
  const url = new URL(address);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.username || url.password || url.pathname !== '/' || url.search || url.hash ||
      !(url.protocol === 'https:' || (local && url.protocol === 'http:'))) {
    throw new Error('Podaj główny adres HTTPS, np. https://helpdesk.example.org/. Lokalnie można użyć HTTP.');
  }

  step = 'strona HelpDesk';
  const page = await (await get(url)).text();
  const script = page.match(/<script\b[^>]*\bsrc="(\/assets\/[^"]+\.js)"/)?.[1];
  if (!script || !/<title>HelpDesk/.test(page)) throw new Error('Brakuje głównego pliku HTML lub skompilowanego JavaScript.');

  step = 'plik JavaScript frontendu';
  const asset = await get(new URL(script, url));
  if (!/javascript/i.test(asset.headers.get('content-type') ?? '') || !(await asset.arrayBuffer()).byteLength) {
    throw new Error('Główny plik JavaScript ma niepoprawny typ lub jest pusty.');
  }

  step = 'API';
  const api = await (await get(new URL('/api/health', url))).json();
  if (api.service !== 'helpdesk-api' || api.status !== 'ok') throw new Error('Niepoprawna odpowiedź API.');

  step = 'Oracle';
  const database = await (await get(new URL('/api/health/database', url))).json();
  if (database.database !== 'connected' || database.status !== 'ok') throw new Error('Oracle nie potwierdził połączenia.');

  step = 'kategorie z Oracle';
  const categories = await (await get(new URL('/api/categories', url))).json();
  if (!Array.isArray(categories.data) || !categories.data.length) throw new Error('Brakuje kategorii startowych.');
  console.log('OK: frontend, plik JavaScript, API, Oracle i kategorie.');
} catch (error) {
  console.error(`Kontrola wdrożenia: ${step}. ${error.code === 'ERR_INVALID_URL' ? 'Użyj npm run check:deployment -- <adres>.' : error.message}`);
  process.exitCode = 1;
}
