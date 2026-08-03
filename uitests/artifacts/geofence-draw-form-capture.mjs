import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const baseUrl = 'https://micro-dev.itibari.io';
const storageState = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/playwright/.auth/user.json';
const outputDir = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/geofence-core-screenshots';

async function screenshot(page, name) {
  await page.screenshot({
    path: path.join(outputDir, name),
    fullPage: false,
    timeout: 10000,
    animations: 'disabled',
  });
  console.log(`[capture] ${name}`);
}

async function selectComboboxOption(page, comboId, preferredPattern, screenshotName) {
  const combo = page.locator(`#${comboId}`);
  await combo.click();
  await page.waitForTimeout(1000);
  await screenshot(page, screenshotName);

  const options = page.locator('[role="option"], .ant-select-item-option, .ant-select-dropdown div');
  const optionTexts = (await options.allTextContents()).map((text) => text.trim()).filter(Boolean);
  console.log(`[${comboId}-options]`);
  console.log(JSON.stringify(optionTexts.slice(0, 30), null, 2));

  const preferred = page.getByText(preferredPattern).first();
  if (await preferred.isVisible({ timeout: 1500 }).catch(() => false)) {
    await preferred.click();
    console.log(`[select] ${comboId}: preferred ${preferredPattern}`);
    return;
  }

  const firstOption = page.locator('[role="option"], .ant-select-item-option').first();
  if (await firstOption.isVisible({ timeout: 3000 }).catch(() => false)) {
    const chosen = await firstOption.innerText().catch(() => 'first visible option');
    await firstOption.click();
    console.log(`[select] ${comboId}: ${chosen}`);
    return;
  }

  throw new Error(`No selectable options found for ${comboId}`);
}

async function main() {
  await fs.mkdir(outputDir, { recursive: true });

  const browser = await chromium.launch({ headless: false, slowMo: 80 });
  try {
    const context = await browser.newContext({
      storageState,
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();

    await page.goto(`${baseUrl}/geofencing`, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.getByRole('button', { name: /draw new geofence/i }).click();
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(1500);

    await selectComboboxOption(page, 'cityPublicId', /mombasa|qa city 056421|dar/i, '20-draw-geofence-city-options.png');
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(1500);
    await screenshot(page, '21-draw-geofence-city-selected.png');

    await selectComboboxOption(page, 'warehousePublicId', /mombasa kilifi|mombasa main|qa warehouse/i, '22-draw-geofence-warehouse-options.png');
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(2500);
    await screenshot(page, '23-draw-geofence-warehouse-selected.png');

    console.log('[draw-selected-text]');
    console.log((await page.locator('body').innerText()).slice(0, 3000));
    console.log('[url]');
    console.log(page.url());

    await browser.close();
  } catch (error) {
    await browser.close();
    throw error;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
