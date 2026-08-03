import { chromium } from 'playwright';

const appUrl = 'https://micro-dev.itibari.io';
const storageState = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/playwright/.auth/user.json';
const runId = Date.now();

async function main() {
  const browser = await chromium.launch({ headless: false, slowMo: 100 });
  const context = await browser.newContext({ storageState, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  page.on('request', (request) => {
    if (request.method() === 'POST' && /regions/i.test(request.url())) {
      console.log('[region-request]');
      console.log(request.url());
      console.log(request.postData());
    }
  });
  page.on('response', async (response) => {
    if (/regions/i.test(response.url())) {
      console.log(`[region-response] ${response.status()} ${response.url()}`);
      console.log((await response.text().catch(() => '')).slice(0, 2000));
    }
  });

  await page.goto(`${appUrl}/system/districts`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.getByRole('button', { name: /add.*district|add a district|create/i }).first().click();
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(1000);

  await page.locator('#cityPublicId').locator('..').click({ force: true });
  await page.getByText('Dar', { exact: true }).click();
  await page.getByPlaceholder(/enter district name/i).fill(`QA Dar Probe District ${runId}`);
  await page.getByRole('button', { name: /save|submit/i }).first().click();
  await page.waitForTimeout(5000);
  console.log('[body]');
  console.log((await page.locator('body').innerText()).slice(0, 2000));

  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
