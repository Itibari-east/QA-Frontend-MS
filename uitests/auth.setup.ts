import { test as setup } from '@playwright/test';
import fs from 'fs';
import _config from './config/configManager';
import { _loginPage } from './pageFactory/auth/login';
import { getLoginTotpSecretOrCode } from './utils/totpSecret';

const authFile = 'playwright/.auth/user.json';

setup('authenticate', async ({ page }) => {
  setup.setTimeout(5 * 60 * 1000);

  const loginPage = new _loginPage(page);
  const otpSecretOrCode = await getLoginTotpSecretOrCode();

  await page.goto(_config.baseUrl);
  await page.waitForLoadState('domcontentloaded');

  await loginPage.loginWith2FA(
    _config.username,
    _config.password,
    otpSecretOrCode,
    false,
  );

  fs.mkdirSync('playwright/.auth', { recursive: true });
  await page.context().storageState({ path: authFile });
});
