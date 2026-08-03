import { chromium } from 'playwright';

const appUrl = 'https://micro-dev.itibari.io';
const storageState = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/playwright/.auth/user.json';
const routes = [
  '/commercials/categories',
  '/commercials/classes',
  '/commercials/banks',
  '/commercials/suppliers',
];

async function inspect(page, route) {
  await page.goto(`${appUrl}${route}`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(1500);
  const buttons = await page.locator('button').evaluateAll((nodes) => nodes.map((node) => node.textContent?.trim()).filter(Boolean));
  const links = await page.locator('a').evaluateAll((nodes) => nodes.map((node) => ({ text: node.textContent?.trim(), href: node.href })).filter((item) => item.text || item.href));
  const fields = await page.locator('input, textarea, [role="combobox"]').evaluateAll((nodes) => nodes.map((node) => ({
    tag: node.tagName,
    role: node.getAttribute('role'),
    id: node.getAttribute('id'),
    name: node.getAttribute('name'),
    placeholder: node.getAttribute('placeholder'),
    value: node.value,
    text: node.textContent?.trim(),
  })));
  console.log(`\n[route] ${route}`);
  console.log('[url]', page.url());
  console.log('[buttons]', JSON.stringify(buttons, null, 2));
  console.log('[links]', JSON.stringify(links, null, 2));
  console.log('[fields]', JSON.stringify(fields, null, 2));
  console.log('[body]');
  console.log((await page.locator('body').innerText()).slice(0, 4000));
}

async function main() {
  const browser = await chromium.launch({ headless: false, slowMo: 80 });
  try {
    const context = await browser.newContext({ storageState, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    for (const route of routes) {
      await inspect(page, route);
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
