import { expect } from '@playwright/test';
import test from '../helper/baseTest';
import _config from '../config/configManager';
import { assertionPatterns } from '../helper/assertionText';
import { getLoginTotpSecretOrCode } from '../utils/totpSecret';

test.describe('Authentication - public walkthrough flows', { tag: '@auth' }, () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ page }) => {
    await page.goto(_config.baseUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle');
  });

  test('shows the public login form', async ({ loginPage }) => {
    await loginPage.expectLoginFormVisible();
  });

  test.skip('submits forgot-password request from the login page', async ({ loginPage }) => {
    await loginPage.requestPasswordReset(_config.username);
    await loginPage.expectPasswordResetRequestSubmitted();
  });

  test('valid credentials move the user into the OTP challenge', async ({ loginPage }) => {
    await loginPage.submitCredentialsAndExpectOtpPrompt(_config.username, _config.password);
  });

  test('logs in with 2FA using the latest TOTP secret from the database', async ({ page, loginPage }) => {
    const otpSecretOrCode = await getLoginTotpSecretOrCode();

    await loginPage.loginWith2FA(_config.username, _config.password, otpSecretOrCode);
    await expect(page.locator('body')).not.toContainText(assertionPatterns.auth.loginOrSignIn);
  });

  test('can select Remember Me during login', async ({ loginPage }) => {
    const rememberMeCount = await loginPage.rememberMeCheckbox.count();
    if (rememberMeCount === 0) {
      test.skip(true, 'Remember Me checkbox not found in UI');
      return;
    }

    await loginPage.rememberMeCheckbox.check({ force: true });
    await expect(loginPage.rememberMeCheckbox).toBeChecked();
  });
});

test.describe('Authentication - authenticated session flows', { tag: '@auth' }, () => {
  test('logs out from the authenticated profile menu', async ({ common, loginPage, page }) => {
    await common.loadSite();

    await loginPage.logout();
    await loginPage.expectLoginFormVisible();
    await expect(page).toHaveURL(/login|auth|\/$/);
  });
});
