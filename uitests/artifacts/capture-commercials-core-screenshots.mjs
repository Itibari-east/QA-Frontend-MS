import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const appUrl = 'https://micro-dev.itibari.io';
const storageState = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/playwright/.auth/user.json';
const outputDir = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/commercials-core-screenshots';

const modules = [
  {
    prefix: '01',
    key: 'categories',
    label: 'Categories',
    route: '/commercials/categories',
    addButton: /create category/i,
    search: 'Search by Category',
  },
  {
    prefix: '02',
    key: 'classes',
    label: 'Classes',
    route: '/commercials/classes',
    addButton: /create new class/i,
    search: 'Search by Class',
  },
  {
    prefix: '03',
    key: 'banks',
    label: 'Banks',
    route: '/commercials/banks',
    addButton: /add bank/i,
    search: 'Search by code',
  },
  {
    prefix: '04',
    key: 'suppliers',
    label: 'Suppliers',
    route: '/commercials/suppliers',
    addButton: /add a supplier/i,
    search: 'Search',
  },
];

async function waitForApp(page) {
  await page.waitForLoadState('domcontentloaded');
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  await page.locator('.ant-spin-spinning').first().waitFor({ state: 'hidden', timeout: 12000 }).catch(() => {});
  await page.waitForTimeout(1000);
}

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

async function openAddForm(page, module) {
  const addButton = page.getByRole('button', { name: module.addButton }).first();
  if (await addButton.isVisible({ timeout: 6000 }).catch(() => false)) {
    await addButton.click({ force: true });
    await waitForApp(page);
    return true;
  }
  return false;
}

async function submitCurrentForm(page) {
  const save = page.getByRole('button', { name: /save|submit|create|add/i }).last();
  if (await save.isVisible({ timeout: 3000 }).catch(() => false)) {
    await save.click({ force: true });
    await page.waitForTimeout(1500);
    return true;
  }
  return false;
}

async function openSort(page) {
  const sortButton = page.getByRole('button', { name: /sort/i }).first();
  if (await sortButton.isVisible({ timeout: 3000 }).catch(() => false)) {
    await sortButton.click({ force: true });
    await page.waitForTimeout(1000);
    return true;
  }
  return false;
}

async function openFilters(page) {
  const filtersButton = page.getByRole('button', { name: /filters/i }).first();
  if (await filtersButton.isVisible({ timeout: 3000 }).catch(() => false)) {
    await filtersButton.click({ force: true });
    await page.waitForTimeout(1000);
    return true;
  }
  return false;
}

function actionMenuCandidates(page) {
  return [
    page.locator('tbody tr:not(.ant-table-measure-row) button').last(),
    page.locator('tbody tr:not(.ant-table-measure-row) .ant-dropdown-trigger').first(),
    page.locator('.ant-table-row .anticon-more').first(),
    page.locator('.ant-card .ant-dropdown-trigger').first(),
    page.locator('.ant-card button').last(),
    page.locator('[class*="card"] .ant-dropdown-trigger').first(),
    page.locator('[class*="more"]').first(),
  ];
}

async function openFirstRowActions(page) {
  for (const candidate of actionMenuCandidates(page)) {
    if (await candidate.isVisible({ timeout: 1000 }).catch(() => false)) {
      await candidate.click({ force: true });
      await page.waitForTimeout(1000);
      return true;
    }
  }
  return false;
}

async function clickMenuItem(page, name) {
  const containers = page.locator([
    '.ant-dropdown:not(.ant-dropdown-hidden)',
    '.ant-popover:not(.ant-popover-hidden)',
    '.ant-modal',
    '.ant-drawer',
  ].join(', '));

  const candidates = [
    containers.getByRole('menuitem', { name }).first(),
    containers.getByRole('button', { name }).first(),
    containers.locator('.ant-dropdown-menu-item').filter({ hasText: name }).first(),
    containers.locator('.ant-dropdown-menu-title-content').filter({ hasText: name }).first(),
    containers.getByText(name).first(),
    page.getByText(name).first(),
  ];

  for (const candidate of candidates) {
    if (await candidate.isVisible({ timeout: 1000 }).catch(() => false)) {
      await candidate.click({ force: true });
      await waitForApp(page);
      return true;
    }
  }
  return false;
}

async function captureModule(page, module) {
  await page.goto(`${appUrl}${module.route}`, { waitUntil: 'domcontentloaded' });
  await waitForApp(page);
  await screenshot(page, `${module.prefix}-${module.key}-list.png`);

  await openFilters(page);
  await screenshot(page, `${module.prefix}-${module.key}-filters.png`);

  await page.keyboard.press('Escape').catch(() => {});
  await page.goto(`${appUrl}${module.route}`, { waitUntil: 'domcontentloaded' });
  await waitForApp(page);
  await openSort(page);
  await screenshot(page, `${module.prefix}-${module.key}-sort.png`);

  await page.goto(`${appUrl}${module.route}`, { waitUntil: 'domcontentloaded' });
  await waitForApp(page);
  await openAddForm(page, module);
  await screenshot(page, `${module.prefix}-${module.key}-create-form.png`);

  await submitCurrentForm(page);
  await screenshot(page, `${module.prefix}-${module.key}-create-validation.png`);

  await page.goto(`${appUrl}${module.route}`, { waitUntil: 'domcontentloaded' });
  await waitForApp(page);
  const actionsOpened = await openFirstRowActions(page);
  await screenshot(page, `${module.prefix}-${module.key}-row-actions.png`);

  if (actionsOpened) {
    const editOpened = await clickMenuItem(page, /edit|update|view|details/i);
    await screenshot(page, `${module.prefix}-${module.key}-edit-or-details.png`);

    await page.goto(`${appUrl}${module.route}`, { waitUntil: 'domcontentloaded' });
    await waitForApp(page);
    await openFirstRowActions(page);
    await screenshot(page, `${module.prefix}-${module.key}-delete-or-status-action.png`);

    if (!editOpened) {
      console.log(`[note] ${module.label}: row action menu opened, but edit/view/details was not available.`);
    }
  }

  console.log(`[body:${module.key}]`);
  console.log((await page.locator('body').innerText()).slice(0, 2500));
}

async function main() {
  const browser = await chromium.launch({ headless: false, slowMo: 80 });
  try {
    const context = await browser.newContext({ storageState, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    for (const module of modules) {
      await captureModule(page, module);
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
