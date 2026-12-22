import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { mkdir, readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const siteDir = resolve(process.argv[2] ?? 'dist');
const evidenceDir = resolve('.verify');
const viewports = [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'phone', width: 390, height: 844 },
];
const contentTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.pdf': 'application/pdf',
  '.mp3': 'audio/mpeg',
};

function loadPlaywright() {
  try {
    return createRequire(import.meta.url)('playwright');
  } catch {
    console.error('Playwright is missing. Run: npm i -D playwright && npx playwright install chromium');
    process.exit(1);
  }
}

function serve(dir) {
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
    const file = path.endsWith('/') ? join(path, 'index.html') : path;
    try {
      const body = await readFile(join(dir, file));
      res.writeHead(200, { 'Content-Type': contentTypes[extname(file)] ?? 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  return new Promise((done) => server.listen(0, '127.0.0.1', () => done(server)));
}

async function checkViewport(browser, origin, { name, width, height }) {
  const failures = [];
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`uncaught error: ${error.message}`));
  page.on('response', (response) => {
    if (response.url().startsWith(origin) && response.status() >= 400) {
      failures.push(`${response.status()} ${new URL(response.url()).pathname}`);
    }
  });

  await page.goto(origin, { waitUntil: 'load' });
  await page
    .locator('h1', { hasText: 'Kenneth Cula' })
    .waitFor({ timeout: 10_000 })
    .catch(() => failures.push('the "Kenneth Cula" heading never appeared'));

  const links = await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link')
    .evaluateAll((anchors) => anchors.map((a) => ({ raw: a.getAttribute('href'), url: a.href })));
  if (links.length === 0) failures.push('the main navigation has no links');
  for (const { raw, url } of links) {
    if (raw.startsWith('#')) {
      if ((await page.locator(`[id="${raw.slice(1)}"]`).count()) === 0) {
        failures.push(`nav link ${raw} points at a section that does not exist`);
      }
    } else if (url.startsWith(origin)) {
      const response = await page.request.get(url);
      if (!response.ok()) failures.push(`nav link ${raw} returned ${response.status()}`);
    }
  }

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  if (overflow > 0) failures.push(`page scrolls sideways by ${overflow}px`);

  await page.screenshot({ path: join(evidenceDir, `${name}.png`) });
  await context.close();
  return failures.map((failure) => `[${name}] ${failure}`);
}

const { chromium } = loadPlaywright();
await readFile(join(siteDir, 'index.html')).catch(() => {
  console.error(`No built site in ${siteDir}. Run: npm run build`);
  process.exit(1);
});
await mkdir(evidenceDir, { recursive: true });
const server = await serve(siteDir);
const browser = await chromium.launch();
const failures = [];
try {
  const origin = `http://127.0.0.1:${server.address().port}`;
  const results = await Promise.all(viewports.map((viewport) => checkViewport(browser, origin, viewport)));
  failures.push(...results.flat());
} finally {
  await browser.close();
  server.close();
}

if (failures.length > 0) {
  console.error(`FAIL\n${failures.join('\n')}`);
  process.exit(1);
}
console.log(`PASS (${viewports.length} viewports). Screenshots: ${evidenceDir}`);
