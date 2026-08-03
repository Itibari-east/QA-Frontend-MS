import { chromium } from 'playwright';

const appUrl = 'https://micro-dev.itibari.io';
const storageState = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/playwright/.auth/user.json';

async function main() {
  const browser = await chromium.launch({ headless: false, slowMo: 80 });
  try {
    const context = await browser.newContext({ storageState, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    await page.goto(`${appUrl}/dashboard`, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(1500);

    const commercials = page.getByText('Commercials', { exact: true }).first();
    if (await commercials.isVisible({ timeout: 5000 }).catch(() => false)) {
      await commercials.click();
      await page.waitForTimeout(1000);
    }

    const links = await page.locator('a').evaluateAll((anchors) =>
      anchors.map((anchor) => ({
        text: anchor.textContent?.trim(),
        href: anchor.href,
      })).filter((item) => item.text || item.href)
    );

    console.log('[links]');
    console.log(JSON.stringify(links, null, 2));
    console.log('[body]');
    console.log((await page.locator('body').innerText()).slice(0, 3000));
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
