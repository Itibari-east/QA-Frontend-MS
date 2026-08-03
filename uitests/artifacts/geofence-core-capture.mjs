import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const baseUrl = 'https://micro-dev.itibari.io';
const storageState = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/playwright/.auth/user.json';
const outputDir = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/geofence-core-screenshots';

async function screenshot(page, name) {
  await page.screenshot({ path: path.join(outputDir, name), fullPage: true });
  console.log(`[capture] ${name}`);
}

async function visibleText(page) {
  return page.locator('body').innerText({ timeout: 5000 }).catch(() => '');
}

async function clickIfVisible(locator, label) {
  if (await locator.isVisible({ timeout: 5000 }).catch(() => false)) {
    await locator.click();
    console.log(`[click] ${label}`);
    return true;
  }
  console.log(`[skip] ${label} not visible`);
  return false;
}

async function main() {
  await fs.mkdir(outputDir, { recursive: true });

  const browser = await chromium.launch({ headless: false, slowMo: 80 });
  const context = await browser.newContext({
    storageState,
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  await page.goto(`${baseUrl}/geofencing`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(2000);
  await screenshot(page, '15-geofencing-list.png');

  console.log('[geofence-list-text]');
  console.log((await visibleText(page)).slice(0, 2400));

  await clickIfVisible(page.getByRole('button', { name: /filters/i }).first(), 'Filters');
  await page.waitForTimeout(1000);
  await screenshot(page, '16-geofencing-filters.png');

  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(500);
  await clickIfVisible(page.getByRole('button', { name: /sort/i }).first(), 'Sort');
  await page.waitForTimeout(1000);
  await screenshot(page, '17-geofencing-sort.png');

  await page.goto(`${baseUrl}/geofencing`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(1500);

  const viewCoordinates = page.getByRole('button', { name: /view geo cordinates|view geo coordinates/i }).first();
  if (await clickIfVisible(viewCoordinates, 'View Geo Cordinates')) {
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(2000);
    await screenshot(page, '18-geofencing-coordinate-details.png');
    console.log('[geofence-detail-text]');
    console.log((await visibleText(page)).slice(0, 2400));
  }

  await page.goto(`${baseUrl}/geofencing`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(1500);

  if (await clickIfVisible(page.getByRole('button', { name: /draw new geofence/i }).first(), 'Draw New Geofence')) {
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(2500);
    await screenshot(page, '19-draw-geofence-entry.png');

    const inputSummaries = await page.locator('input, textarea, [role="combobox"]').evaluateAll((nodes) =>
      nodes.map((node) => ({
        tag: node.tagName,
        role: node.getAttribute('role'),
        id: node.getAttribute('id'),
        name: node.getAttribute('name'),
        placeholder: node.getAttribute('placeholder'),
        ariaLabel: node.getAttribute('aria-label'),
        text: node.textContent?.trim().slice(0, 80),
        value: node.value,
      }))
    );
    const buttonTexts = await page.locator('button').evaluateAll((nodes) =>
      nodes.map((node) => node.textContent?.trim()).filter(Boolean)
    );
    console.log('[draw-geofence-fields]');
    console.log(JSON.stringify(inputSummaries, null, 2));
    console.log('[draw-geofence-buttons]');
    console.log(JSON.stringify(buttonTexts, null, 2));
    console.log('[draw-geofence-text]');
    console.log((await visibleText(page)).slice(0, 3000));
  }

  await browser.close();
}

main().catch(async (error) => {
  console.error(error);
  process.exitCode = 1;
});
