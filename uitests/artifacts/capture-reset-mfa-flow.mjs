import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const appUrl = 'https://micro-dev.itibari.io';
const outputDir = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/auth-core-screenshots';
const email = process.env.ITIBARI_RESET_EMAIL || 'd.chirchir@itibari.io';

const states = [
  {
    key: 'setup',
    file: '14-reset-mfa-setup-start.png',
    detect: async (page) => page.getByRole('button', { name: /set up mfa/i }).isVisible({ timeout: 500 }).catch(() => false),
  },
  {
    key: 'download',
    file: '15-reset-mfa-download-app.png',
    detect: async (page) => {
      return page.getByRole('heading', { name: /^download app$/i }).isVisible({ timeout: 500 }).catch(() => false);
    },
  },
  {
    key: 'qr',
    file: '16-reset-mfa-qr-code.png',
    detect: async (page) => {
      const text = await bodyText(page);
      const qrStepContent = /scan qr code/i.test(text) && !/set up multi-factor authentication/i.test(text) && !/^download app$/im.test(text);
      const scanHeading = await page.getByRole('heading', { name: /scan qr code/i }).isVisible({ timeout: 500 }).catch(() => false);
      const qrImageVisible = await page
        .locator('img[alt*="qr" i], img[src*="qr" i], canvas')
        .first()
        .isVisible({ timeout: 500 })
        .catch(() => false);
      return qrStepContent && (scanHeading || qrImageVisible);
    },
  },
  {
    key: 'verify',
    file: '17-reset-mfa-verification-code.png',
    detect: async (page) => {
      const text = await bodyText(page);
      const otpInputVisible = await page
        .locator('input[inputmode="numeric"], input[autocomplete="one-time-code"], input[maxlength="1"], input[name*="otp" i], input[name*="code" i]')
        .first()
        .isVisible({ timeout: 500 })
        .catch(() => false);
      const verifyHeading = await page.getByRole('heading', { name: /enter verification code|verification code/i }).isVisible({ timeout: 500 }).catch(() => false);
      return otpInputVisible && verifyHeading && !/check your email/i.test(text);
    },
  },
  {
    key: 'password',
    file: '18-reset-mfa-password-reset-required.png',
    detect: async (page) => {
      const text = await bodyText(page);
      return /password reset required/i.test(text) && /old password/i.test(text) && /new password/i.test(text);
    },
  },
  {
    key: 'done',
    file: '19-reset-mfa-dashboard-complete.png',
    detect: async (page) => {
      const text = await bodyText(page);
      const passwordModalVisible = await page.getByText(/password reset required/i).isVisible({ timeout: 500 }).catch(() => false);
      return !passwordModalVisible && /dashboard/i.test(text) && /total orders/i.test(text) && /commercials/i.test(text);
    },
  },
];

async function screenshot(page, file) {
  await fs.mkdir(outputDir, { recursive: true });
  await page.screenshot({
    path: path.join(outputDir, file),
    fullPage: true,
    timeout: 15000,
    animations: 'disabled',
  });
  console.log(`[capture] ${file}`);
}

async function bodyText(page) {
  return page.locator('body').innerText({ timeout: 2000 }).catch(() => '');
}

async function clickByText(page, pattern) {
  const locators = [
    page.getByRole('button', { name: pattern }).first(),
    page.getByRole('link', { name: pattern }).first(),
    page.getByText(pattern).first(),
  ];

  for (const locator of locators) {
    if (await locator.isVisible({ timeout: 1500 }).catch(() => false)) {
      await locator.click({ force: true });
      await page.waitForTimeout(1000);
      return true;
    }
  }

  return false;
}

async function fillFirstVisible(page, locators, value) {
  for (const locator of locators) {
    if (await locator.isVisible({ timeout: 1500 }).catch(() => false)) {
      await locator.fill(value);
      await page.waitForTimeout(400);
      return true;
    }
  }
  return false;
}

async function startReset(page) {
  await page.goto(appUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(1000);
  await screenshot(page, '09-reset-flow-login-entry.png');

  await clickByText(page, /forgot password/i);
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(1000);
  await screenshot(page, '10-reset-flow-email-prompt.png');

  await fillFirstVisible(page, [
    page.getByPlaceholder(/email/i).first(),
    page.getByLabel(/email/i).first(),
    page.locator('input[type="email"]').first(),
    page.locator('input').first(),
  ], email);
  await page.waitForTimeout(700);
  await screenshot(page, '11-reset-flow-email-filled.png');

  await clickByText(page, /send|submit|continue|reset|next/i);
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(1500);
  await screenshot(page, '12-reset-flow-after-email-submit.png');
}

async function main() {
  const browser = await chromium.launch({ headless: false, slowMo: 80 });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const seen = new Set();

    await startReset(page);
    console.log('[manual] Continue in the headed browser: enter the emailed code/new password, scan the MFA QR, and submit authenticator codes as needed.');

    const deadline = Date.now() + 12 * 60 * 1000;
    while (Date.now() < deadline) {
      const text = await bodyText(page);
      for (const state of states) {
        if (seen.has(state.key)) continue;
        if (await state.detect(page, text)) {
          await screenshot(page, state.file);
          seen.add(state.key);
        }
      }

      if (seen.has('done')) break;
      await page.waitForTimeout(2500);
    }

    await screenshot(page, '20-reset-mfa-final-visible-state.png');
    console.log('[complete]', JSON.stringify([...seen], null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
