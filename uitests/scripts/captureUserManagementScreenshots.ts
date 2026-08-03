import { chromium, expect, Locator, Page } from '@playwright/test';
import path from 'path';

const baseURL = process.env.BASE_URL || 'https://micro-dev.itibari.io';
const authFile = path.join(process.cwd(), 'playwright/.auth/user.json');
const outputDir = path.join(process.cwd(), 'artifacts/user-management-screenshots');

type Capture = {
  file: string;
  title: string;
  notes: string;
};

const captures: Capture[] = [];

async function capture(page: Page, file: string, title: string, notes: string) {
  const fullPath = path.join(outputDir, file);
  await page.screenshot({ path: fullPath, fullPage: true });
  captures.push({ file: fullPath, title, notes });
}

async function waitForApp(page: Page) {
  await page.waitForLoadState('domcontentloaded');
  await page.waitForLoadState('networkidle', { timeout: 7000 }).catch(() => {});
  await page.locator('.ant-spin-spinning').first().waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
}

function button(page: Page, name: string | RegExp) {
  return page.getByRole('button', { name }).first();
}

function input(page: Page, selector: string) {
  return page.locator(selector).first();
}

function textInput(page: Page, label: string | RegExp, fallbackSelector: string, placeholder?: string | RegExp) {
  let locator = page.getByLabel(label).or(page.locator(fallbackSelector));
  if (placeholder) {
    locator = locator.or(page.getByPlaceholder(placeholder));
  }
  return locator.first();
}

function selectByLabel(page: Page, label: string | RegExp) {
  return page.getByRole('combobox', { name: label }).first();
}

async function openSelect(page: Page, select: Locator) {
  await select.scrollIntoViewIfNeeded();
  await select.click({ force: true });
  await page.waitForTimeout(500);
}

async function chooseOption(page: Page, option?: string | RegExp) {
  const options = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option:not(.ant-select-item-option-disabled)');
  const item = option ? options.filter({ hasText: option }).first() : options.first();
  await expect(item).toBeVisible({ timeout: 10000 });
  await item.click({ force: true });
  await page.keyboard.press('Escape').catch(() => {});
}

async function chooseSelect(page: Page, select: Locator, option?: string | RegExp) {
  await openSelect(page, select);
  await chooseOption(page, option);
  await page.waitForTimeout(500);
}

async function fillCreateUserForm(page: Page, email: string) {
  await chooseSelect(page, selectByLabel(page, /country code/i), /tanzania/i);
  await chooseSelect(page, selectByLabel(page, /branches/i));
  await chooseSelect(page, selectByLabel(page, /departments/i));
  await chooseSelect(page, selectByLabel(page, /roles/i));
  await chooseSelect(page, selectByLabel(page, /identification type/i), /national id|passport/i);

  await textInput(page, /first name/i, '#firstName', /enter first name/i).fill('QA');
  await textInput(page, /last name/i, '#lastName', /enter last name/i).fill('Screenshot');
  await textInput(page, /^email$/i, '#email', /email/i).fill(email);
  await textInput(page, /phone number/i, '#phoneNumber', /example:\s*712345678|phone/i).fill('705515476');
  await textInput(page, /^identification number$/i, '#identificationNumber').fill(`ID${Date.now()}`);
  await textInput(page, /company identification number/i, '#companyIdentificationNumber').fill(`CO${Date.now()}`);
  await page.waitForTimeout(1000);
}

async function findSearchInput(page: Page) {
  return page.locator('input[placeholder*="search" i], input[type="search"]').first();
}

async function searchUser(page: Page, email: string) {
  const search = await findSearchInput(page);
  if (await search.isVisible({ timeout: 5000 }).catch(() => false)) {
    await search.fill(email);
    await search.press('Enter').catch(() => {});
    await waitForApp(page);
  }
}

async function clearUserSearch(page: Page) {
  const search = await findSearchInput(page);
  if (await search.isVisible({ timeout: 5000 }).catch(() => false)) {
    await search.fill('');
    await search.press('Enter').catch(() => {});
    await waitForApp(page);
  }
}

async function openFirstRowMenu(page: Page) {
  await waitForApp(page);
  const firstRow = page.locator('tbody tr:not(.ant-table-measure-row)').filter({ hasNotText: /no data/i }).first();
  await expect(firstRow).toBeVisible({ timeout: 15000 });
  const actionButton = firstRow.getByRole('button').last();
  await expect(actionButton).toBeVisible({ timeout: 10000 });
  await actionButton.click({ force: true });
  await page.waitForTimeout(800);
}

async function main() {
  const browser = await chromium.launch({ headless: false, slowMo: 80 });
  const context = await browser.newContext({
    storageState: authFile,
    viewport: { width: 1440, height: 950 },
    acceptDownloads: true,
  });
  const page = await context.newPage();

  const email = `qa.screenshot.${Date.now()}@itibari.io`;

  await page.goto(`${baseURL}/system/user-management`);
  await waitForApp(page);
  await capture(page, '01-user-management-list.png', 'User Management - List View', 'Main user-management table with dashboard counters, toolbar actions, and row actions.');

  await page.goto(`${baseURL}/system/create-user`);
  await waitForApp(page);
  await capture(page, '02-create-user-empty-form.png', 'Create User - Empty Form', 'Create-user form before input, showing required fields and dropdown sections.');

  await button(page, /save/i).click();
  await page.waitForTimeout(1200);
  await capture(page, '03-create-user-required-validation.png', 'Create User - Required Validation', 'Validation state after submitting an empty create-user form.');

  await fillCreateUserForm(page, email);
  await capture(page, '04-create-user-filled-form.png', 'Create User - Filled Required Fields', 'Create-user form with Tanzania, role, branch, department, identification type, and required details filled.');

  await button(page, /save/i).click();
  await page.waitForTimeout(3000);
  await page.goto(`${baseURL}/system/user-management`);
  await waitForApp(page);
  await searchUser(page, email);
  await capture(page, '05-created-user-search-result.png', 'Create User - Saved User Search Result', 'User list filtered to the newly created QA user after save.');

  await page.goto(`${baseURL}/system/create-user`);
  await waitForApp(page);
  await fillCreateUserForm(page, email);
  await button(page, /save/i).click();
  await page.waitForTimeout(3000);
  await capture(page, '06-duplicate-email-submit.png', 'Create User - Duplicate Email Attempt', 'Duplicate-email submission result for the same user email.');

  await page.goto(`${baseURL}/system/user-management`);
  await waitForApp(page);
  await clearUserSearch(page);
  await openFirstRowMenu(page);
  await capture(page, '07-row-actions-menu.png', 'User Row Actions Menu', 'Per-user overflow menu with edit, activity, and active/inactive controls where available.');

  const edit = page.getByText('Edit', { exact: true }).last();
  if (await edit.isVisible({ timeout: 3000 }).catch(() => false)) {
    await edit.click();
    await waitForApp(page);
    await capture(page, '08-edit-user-form.png', 'Update User - Edit Form', 'Edit-user view opened from the created row.');
  }

  await page.goto(`${baseURL}/system/user-management`);
  await waitForApp(page);
  await clearUserSearch(page);
  await openFirstRowMenu(page);
  const switchControl = page.getByRole('switch').last().or(page.locator('.ant-switch').last());
  if (await switchControl.isVisible({ timeout: 5000 }).catch(() => false)) {
    await switchControl.click();
    await page.waitForTimeout(800);
    await capture(page, '09-deactivate-user-confirmation.png', 'Deactivate User - Confirmation', 'Confirmation prompt after toggling a user from active to inactive.');
    const confirm = page.getByRole('button', { name: /deactivate|confirm|yes|ok/i }).last();
    if (await confirm.isVisible({ timeout: 3000 }).catch(() => false)) {
      await confirm.click();
      await page.waitForTimeout(3000);
      await clearUserSearch(page);
      const inactiveTab = page.getByText(/inactive users/i).first();
      if (await inactiveTab.isVisible({ timeout: 3000 }).catch(() => false)) {
        await inactiveTab.click();
        await waitForApp(page);
      }
      await capture(page, '10-deactivated-user-status.png', 'Deactivate User - Inactive Status', 'User list showing the selected QA user after deactivation.');
    }
  }

  await page.goto(`${baseURL}/system/user-management`);
  await waitForApp(page);
  await capture(page, '11-toolbar-search-export.png', 'User Management - Search And Export Controls', 'Toolbar area used for search, export, refresh, sort, and filter flows.');

  const filter = page.locator('button[aria-label*="filter" i], .ant-table-filter-trigger, [data-testid*="filter" i]').first();
  if (await filter.isVisible({ timeout: 3000 }).catch(() => false)) {
    await filter.click({ force: true });
    await page.waitForTimeout(1000);
    await capture(page, '12-filter-panel.png', 'User Management - Filter Panel', 'Filter menu/panel when available from the user table.');
  }

  console.log(JSON.stringify(captures, null, 2));
  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
