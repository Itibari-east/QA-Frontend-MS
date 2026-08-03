import { chromium } from 'playwright';

const baseUrl = 'https://micro-dev.itibari.io';
const storageState = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/playwright/.auth/user.json';

async function main() {
  const browser = await chromium.launch({ headless: false, slowMo: 50 });
  const context = await browser.newContext({ storageState, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  page.on('response', async (response) => {
    const url = response.url();
    if (!/api|warehouse|geofence|region|cit/i.test(url)) return;
    const status = response.status();
    const method = response.request().method();
    let body = '';
    const contentType = response.headers()['content-type'] || '';
    if (/json/i.test(contentType)) {
      body = await response.text().catch(() => '');
      body = body.slice(0, 1200);
    }
    console.log(`[response] ${method} ${status} ${url}`);
    if (body) console.log(body);
  });

  await page.goto(`${baseUrl}/warehouse/warehouse`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(1500);

  await page.goto(`${baseUrl}/warehouse/create-warehouse`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(1500);

  await page.goto(`${baseUrl}/geofencing`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(1500);

  await page.getByRole('button', { name: /draw new geofence/i }).click();
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(1500);

  await page.locator('#cityPublicId').click();
  await page.waitForTimeout(1000);
  await page.keyboard.press('Escape').catch(() => {});

  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
