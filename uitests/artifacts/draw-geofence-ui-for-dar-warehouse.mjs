import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const appUrl = 'https://micro-dev.itibari.io';
const storageState = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/playwright/.auth/user.json';
const outputDir = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/geofence-core-screenshots';
const warehouseName = 'QA Dar Geo Warehouse 1785438905214';
const districtName = 'QA Dar Geo District 1785438905214';
const cityName = 'Dar';
const geofenceName = `QA Dar Geofence UI ${Date.now()}`;

async function screenshot(page, name) {
  await page.screenshot({
    path: path.join(outputDir, name),
    fullPage: false,
    timeout: 10000,
    animations: 'disabled',
  });
  console.log(`[capture] ${name}`);
}

async function chooseAntOption(page, inputId, optionText) {
  const input = page.locator(`#${inputId}`);
  await input.locator('..').click({ force: true });
  await page.waitForTimeout(500);
  await input.fill(optionText);
  await page.waitForTimeout(1000);
  await page.getByText(optionText, { exact: true }).last().click();
  await page.waitForTimeout(1200);
}

async function main() {
  await fs.mkdir(outputDir, { recursive: true });

  const browser = await chromium.launch({ headless: false, slowMo: 100 });
  const context = await browser.newContext({ storageState, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  page.on('request', (request) => {
    if (request.method() === 'POST' && /geofenc/i.test(request.url())) {
      console.log('[geofence-request]');
      console.log(request.url());
      console.log(request.postData());
    }
  });
  page.on('response', async (response) => {
    if (/geofenc/i.test(response.url()) && !/maps\.googleapis/.test(response.url())) {
      console.log(`[geofence-response] ${response.status()} ${response.url()}`);
      console.log((await response.text().catch(() => '')).slice(0, 2400));
    }
  });

  await page.goto(`${appUrl}/geofencing`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.getByRole('button', { name: /draw new geofence/i }).click();
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(1500);

  await chooseAntOption(page, 'cityPublicId', cityName);
  await chooseAntOption(page, 'regionPublicId', districtName);
  await page.waitForTimeout(3000);
  await screenshot(page, '27-draw-form-new-warehouse-selected.png');
  console.log('[selected-text]');
  console.log((await page.locator('body').innerText()).slice(0, 3000));

  await page.getByRole('button', { name: /start drawing geofence/i }).click();
  await page.waitForTimeout(1000);

  const map = page.locator('.gm-style').first();
  await map.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  const box = await map.boundingBox();
  if (!box) throw new Error('Google map box was not found.');
  const centerX = box.x + box.width / 2;
  const centerY = box.y + box.height / 2;
  const points = [
    [centerX - 75, centerY - 65],
    [centerX + 75, centerY - 65],
    [centerX + 75, centerY + 65],
    [centerX - 75, centerY + 65],
  ];
  for (const [x, y] of points) {
    await page.mouse.click(x, y);
    await page.waitForTimeout(500);
  }
  await screenshot(page, '28-draw-geofence-polygon-before-finish.png');

  await page.getByRole('button', { name: /finish drawing/i }).click();
  await page.waitForTimeout(1000);
  await screenshot(page, '29-draw-geofence-coordinate-confirmation.png');

  await page.getByPlaceholder(/enter geofence name/i).fill(geofenceName);
  await page.getByRole('button', { name: /submit/i }).last().click();
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(3000);
  await screenshot(page, '30-new-dar-geofence-after-submit.png');

  await page.goto(`${appUrl}/geofencing`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.getByPlaceholder(/search/i).first().fill(geofenceName);
  await page.waitForTimeout(2500);
  await screenshot(page, '31-new-dar-geofence-search-result-ui.png');

  console.log('[created-ui]');
  console.log(JSON.stringify({ warehouseName, districtName, geofenceName }, null, 2));

  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
