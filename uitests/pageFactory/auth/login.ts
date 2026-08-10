import { expect, Locator, Page } from '@playwright/test';
import { OTPHelper } from '../../helper/otpHelper';
import { assertionText } from '../../helper/assertionText';

export class _loginPage {
  readonly page: Page;
  readonly body: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly rememberMeCheckbox: Locator;
  readonly loginButton: Locator;
  readonly signInButton: Locator;
  readonly forgotPasswordLink: Locator;
  readonly resetEmailInput: Locator;
  readonly resetSubmitButton: Locator;
  readonly otpInputs: Locator;
  readonly otpSubmitButton: Locator;
  readonly otpOkayButton: Locator;
  readonly avatarImg: Locator;
  readonly profileMenuButton: Locator;
  readonly logoutMenuItem: Locator;
  readonly salesDiv: Locator;
  readonly ordersLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.body = page.locator('body');
    this.usernameInput = page.getByPlaceholder('Enter Email').first();
    this.passwordInput = page.getByPlaceholder(/password/i).first();
    this.rememberMeCheckbox = page.locator('#autoLogin').first();
    this.loginButton = page.getByRole('button', { name: /sign in/i }).first();
    this.signInButton = page.getByRole('button', { name: 'Sign In' }).first();
    this.forgotPasswordLink = page.getByText(/forgot password/i).first();
    this.resetEmailInput = page.getByPlaceholder(/email/i).first();
    this.resetSubmitButton = page.getByRole('button', { name: /send|submit|continue|reset|next/i }).first();
    this.otpInputs = page.getByRole('textbox', { name: /OTP Input/i })
      .or(page.locator('input[autocomplete="one-time-code"]'))
      .or(page.locator('input[inputmode="numeric"]'))
      .or(page.locator('input[maxlength="1"]'))
      .or(page.locator('input[name*="otp" i], input[name*="code" i], input[id*="otp" i], input[id*="code" i]'));
    this.otpSubmitButton = page.getByRole('button', { name: /^verify$/i }).first();
    this.otpOkayButton = page.getByRole('button', { name: /okay|ok|continue/i }).first();
    this.avatarImg = page.getByRole('img', { name: /avatar/i });
    this.profileMenuButton = page.locator('[class*="avatar"], [class*="profile"]').first();
    this.logoutMenuItem = page.getByText(/sign out|logout|log out/i).last();
    this.salesDiv = page.getByRole('link', { name: 'Sales' });
    this.ordersLink = page.getByRole('link', { name: 'Orders' });
  }

  async login(username: string, password: string) {
    await this.loginWithCredentials(username, password);
  }

  async loginWithCredentials(
    username: string,
    password: string,
    rememberMe = false,
    waitForSuccess = true,
  ) {
    await this.fillCredentials(username, password);
    if (rememberMe && await this.rememberMeCheckbox.isVisible()) {
      await this.rememberMeCheckbox.check();
    }

    await this.signInButton.click();
    if (waitForSuccess) {
      await this.waitForLoginSuccess(1000);
    }
  }

  async loginWith2FA(
    username: string,
    password: string,
    otpSecretOrCode: string,
    rememberMe = false,
  ) {
    await this.loginWithCredentials(username, password, rememberMe, false);
    await this.acknowledgeOTPSentPrompt();
    await this.waitForOTPPrompt();

    const otpCandidates = OTPHelper.isValidOTPFormat(otpSecretOrCode)
      ? [otpSecretOrCode]
      : OTPHelper.generateOTPCandidates(otpSecretOrCode, 'Itibari', username);

    let lastError: unknown;

    for (const otp of otpCandidates) {
      try {
        await this.fillOTPInputs(otp);
        await this.submitOTP();
        await this.waitForLoginSuccess(1000);
        return;
      } catch (error) {
        lastError = error;
      }
    }

    throw lastError || new Error('2FA verification did not complete');
  }

  async loginWithManual2FA(username: string, password: string, rememberMe = false) {
    await this.loginWithCredentials(username, password, rememberMe, false);
    await this.acknowledgeOTPSentPrompt();
    await this.waitForOTPPrompt();
    await this.waitForLoginSuccess(1000);
  }

  async expectLoginFormVisible() {
    await expect(this.usernameInput).toBeVisible({ timeout: 1000 });
    await expect(this.passwordInput).toBeVisible({ timeout: 1000 });
    await expect(this.loginButton).toBeVisible({ timeout: 1000 });
  }

  async requestPasswordReset(email: string) {
    await this.forgotPasswordLink.click();
    await this.page.waitForLoadState('networkidle');

    await expect(this.resetEmailInput).toBeVisible({ timeout: 1000 });
    await this.resetEmailInput.fill(email);

    await this.resetSubmitButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async expectPasswordResetRequestSubmitted() {
    await expect(this.page.getByText(/check your email|one-time password|password reset/i).first()).toBeVisible({ timeout: 1000 });
  }

  async submitCredentialsAndExpectOtpPrompt(username: string, password: string) {
    await this.loginWithCredentials(username, password, false, false);
    await this.acknowledgeOTPSentPrompt();
    await this.waitForOTPPrompt();
  }

  async logout() {
    await expect(this.profileMenuButton).toBeVisible({ timeout: 1000 });
    await this.profileMenuButton.click({ force: true });

    await expect(this.logoutMenuItem).toBeVisible({ timeout: 1000 });
    await this.logoutMenuItem.click({ force: true });
    await this.page.waitForLoadState('networkidle');
  }

  private async fillCredentials(username: string, password: string) {
    await this.fillInput(this.usernameInput, username);
    await this.fillInput(this.passwordInput, password);

    const usernameValue = await this.usernameInput.inputValue();
    if (usernameValue !== username) {
      await this.fillInput(this.usernameInput, username);
    }

    await expect(this.usernameInput).toHaveValue(username);
    await expect(this.passwordInput).toHaveValue(password);
  }

  private async fillInput(input: Locator, value: string) {
    await input.click();
    await input.clear();
    await input.fill(value);
    await input.blur();
  }

  private async acknowledgeOTPSentPrompt(timeout = 5000) {
    const okayButton = this.otpOkayButton;

    if (await okayButton.isVisible({ timeout })) {
      await okayButton.click();
      await this.page.waitForURL(/verification-code|verify|otp|mfa|2fa/i, { timeout });
      return;
    }

    if (await this.otpInputs.first().isVisible({ timeout: 1000 })) return;

    await expect(async () => {
      const otpVisible = await this.otpInputs.first().isVisible();
      const okayVisible = await okayButton.isVisible();
      const stillOnLogin = await this.isLoginFormVisible();

      expect(otpVisible || okayVisible).toBeTruthy();
      if (!otpVisible && !okayVisible) {
        expect(stillOnLogin, 'login form should submit before OTP prompt').toBeFalsy();
      }
    }).toPass({ timeout });

    if (await okayButton.isVisible({ timeout: 1000 })) {
      await okayButton.click();
    }
  }

  private async waitForOTPPrompt(timeout = 5000) {
    await expect(this.otpInputs.first()).toBeVisible({ timeout });
  }

  private async fillOTPInputs(otp: string) {
    if (!OTPHelper.isValidOTPFormat(otp)) {
      throw new Error('OTP must be a 6-digit code');
    }

    const inputs = this.otpInputs;
    const inputCount = await inputs.count();

    if (inputCount === 0) {
      throw new Error('No OTP input fields found');
    }

    if (inputCount === 1) {
      await inputs.first().fill(otp);
      await expect(inputs.first()).toHaveValue(otp, { timeout: 1000 });
      return;
    }

    const digits = OTPHelper.splitOTP(otp);
    for (let index = 0; index < Math.min(inputCount, digits.length); index++) {
      await inputs.nth(index).fill('');
      await inputs.nth(index).fill(digits[index]);
    }

    await expect(async () => {
      const values = await inputs.evaluateAll((elements) =>
        elements.map((element) => (element as HTMLInputElement).value).join(''),
      );
      expect(values).toBe(otp);
    }).toPass({ timeout: 1000 });
  }

  private async submitOTP() {
    if (await this.otpSubmitButton.count() === 0) return;
    await this.otpSubmitButton.click();
  }

  private async waitForLoginSuccess(timeout: number) {
    await expect(async () => {
      const loginFormVisible = await this.isLoginFormVisible();
      const otpPromptVisible = await this.otpInputs.first().isVisible();
      const tokenPresent = await this.hasAuthenticatedState();
      const avatarVisible = await this.avatarImg.isVisible();
      const authenticatedUrl = /dashboard|orders|home|system|sales|user-management/i.test(this.page.url());

      expect(loginFormVisible, assertionText.auth.loginFormHidden).toBeFalsy();
      expect(otpPromptVisible, assertionText.auth.otpPromptHidden).toBeFalsy();
      expect(tokenPresent || avatarVisible || authenticatedUrl).toBeTruthy();
    }).toPass({ timeout });

    await this.page.waitForLoadState('networkidle');
  }

  private async isLoginFormVisible() {
    const usernameVisible = await this.usernameInput.isVisible();
    const passwordVisible = await this.passwordInput.isVisible();
    const loginButtonVisible = await this.loginButton.isVisible();
    return usernameVisible && passwordVisible && loginButtonVisible;
  }

  private async hasAuthenticatedState() {
    return this.page.evaluate(() => Boolean(window.localStorage.getItem('itibari_t')));
  }
}
