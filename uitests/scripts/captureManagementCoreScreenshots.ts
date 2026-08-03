import { chromium, expect, Page } from '@playwright/test';
import path from 'path';

const baseURL = process.env.BASE_URL || 'https://micro-dev.itibari.io';
const authFile = path.join(process.cwd(), 'playwright/.auth/user.json');
const outputDir = path.join(process.cwd(), 'artifacts/management-core-screenshots');

type Capture = {
  file: string;
  title: string;
  notes: string;
};

type ManagementFlow = {
  path: string;
  key: string;
  title: string;
  addButton: RegExp;
  formTitle?: RegExp;
};

const captures: Capture[] = [];

const flows: ManagementFlow[] = [
  {
    path: '/system/countries',
    key: 'countries',
    title: 'Countries',
    addButton: /add a country|add country/i,
    formTitle: /add a country|create country|country/i,
  },
  {
    path: '/system/cities',
    key: 'cities',
    title: 'Cities',
    addButton: /add a city|add city/i,
    formTitle: /add a city|create city|city/i,
  },
  {
    path: '/system/districts',
    key: 'districts',
    title: 'Districts',
    addButton: /add a district|add district/i,
    formTitle: /add a district|create district|district/i,
  },
  {
    path: '/system/branch',
    key: 'branch',
    title: 'Branch',
    addButton: /add a branch|add branch/i,
    formTitle: /add a branch|create branch|branch/i,
  },
  {
    path: '/system/departments',
    key: 'departments',
    title: 'Departments',
    addButton: /add a department|add department/i,
    formTitle: /add a department|create department|department/i,
  },
  {
    path: '/system/reason-codes',
    key: 'reason-codes',
    title: 'Reason Codes',
    addButton: /add a rejection code|add rejection code|add reason code|add code/i,
    formTitle: /add a rejection code|create rejection code|reason code|rejection code/i,
  },
];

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

async function openAddForm(page: Page, flow: ManagementFlow): Promise<boolean> {
  const addButton = page.getByRole('button', { name: flow.addButton }).first();
  if (!(await addButton.isVisible({ timeout: 7000 }).catch(() => false))) {
    return false;
  }

  await addButton.click({ force: true });
  await page.waitForTimeout(1000);
  if (flow.formTitle) {
    await expect(
      page.getByText(flow.formTitle).first()
        .or(page.locator('.ant-modal, .ant-drawer, form').first()),
    ).toBeVisible({ timeout: 10000 }).catch(() => {});
  }
  return true;
}

function firstDataRow(page: Page) {
  return page.locator('tbody tr:not(.ant-table-measure-row)')
    .filter({ hasNotText: /no data/i })
    .first();
}

async function openFirstRowActions(page: Page): Promise<boolean> {
  await waitForApp(page);
  const row = firstDataRow(page);
  if (!(await row.isVisible({ timeout: 7000 }).catch(() => false))) {
    return false;
  }

  const actionButton = row.getByRole('button').last();
  if (!(await actionButton.isVisible({ timeout: 5000 }).catch(() => false))) {
    return false;
  }

  await actionButton.click({ force: true });
  await page.waitForTimeout(800);
  return true;
}

async function clickMenuItem(page: Page, name: RegExp): Promise<boolean> {
  const visibleMenu = page.locator(
    [
      '.ant-dropdown:not(.ant-dropdown-hidden)',
      '.ant-popover:not(.ant-popover-hidden)',
      '.ant-modal',
      '.ant-drawer',
    ].join(', '),
  ).last();

  const candidates = [
    visibleMenu.getByRole('menuitem', { name }).first(),
    visibleMenu.getByRole('button', { name }).first(),
    visibleMenu.locator('.ant-dropdown-menu-title-content').filter({ hasText: name }).first(),
    visibleMenu.locator('.ant-dropdown-menu-item').filter({ hasText: name }).first(),
    visibleMenu.getByText(name).first(),
    page.getByText(name).first(),
  ];

  for (const item of candidates) {
    if (await item.isVisible({ timeout: 1000 }).catch(() => false)) {
      await item.click({ force: true });
      await page.waitForTimeout(1000);
      return true;
    }
  }

  return false;
}

async function captureRowActions(page: Page, flow: ManagementFlow, index: number) {
  await page.goto(`${baseURL}${flow.path}`);
  await waitForApp(page);

  const actionsOpened = await openFirstRowActions(page);
  await capture(
    page,
    `${String(index).padStart(2, '0')}-${flow.key}-row-actions.png`,
    `${flow.title} - Row Actions`,
    actionsOpened
      ? `${flow.title} row action menu opened for an existing record.`
      : `${flow.title} row action menu was not available for the visible records.`,
  );

  if (!actionsOpened) return;

  const editOpened = await clickMenuItem(page, /edit|update/i);
  await capture(
    page,
    `${String(index).padStart(2, '0')}-${flow.key}-edit-form.png`,
    `${flow.title} - Edit Form`,
    editOpened
      ? `${flow.title} edit/update form opened from the row actions menu.`
      : `${flow.title} edit/update action was not visible in the row actions menu.`,
  );

  await page.goto(`${baseURL}${flow.path}`);
  await waitForApp(page);
  const deleteMenuOpened = await openFirstRowActions(page);
  await capture(
    page,
    `${String(index).padStart(2, '0')}-${flow.key}-delete-action.png`,
    `${flow.title} - Delete Or Deactivate Action`,
    deleteMenuOpened
      ? `${flow.title} row action menu captured for delete/deactivate availability without clicking the destructive action.`
      : `${flow.title} delete/deactivate action could not be inspected because the row actions menu was unavailable.`,
  );
}

async function captureMasterDataFlow(page: Page, flow: ManagementFlow, index: number) {
  await page.goto(`${baseURL}${flow.path}`);
  await waitForApp(page);
  await capture(
    page,
    `${String(index).padStart(2, '0')}-${flow.key}-list.png`,
    `${flow.title} - List View`,
    `${flow.title} management list with table data and operational controls.`,
  );

  const opened = await openAddForm(page, flow);
  await capture(
    page,
    `${String(index).padStart(2, '0')}-${flow.key}-create-form.png`,
    `${flow.title} - Create Form`,
    opened
      ? `${flow.title} add/create form opened from the Management navigation.`
      : `${flow.title} add/create button was not visible; screenshot captures the current list state.`,
  );

  await captureRowActions(page, flow, index);
}

async function captureUserManagementTabs(page: Page) {
  await page.goto(`${baseURL}/system/user-management`);
  await waitForApp(page);

  const rolesTab = page.getByText(/^roles$/i).first();
  if (await rolesTab.isVisible({ timeout: 5000 }).catch(() => false)) {
    await rolesTab.click();
    await waitForApp(page);
    await capture(
      page,
      '13-user-management-roles-tab.png',
      'User Management - Roles Tab',
      'Roles tab under User Management with role records and table controls.',
    );

    const addRole = page.getByRole('button', { name: /add role|create role/i }).first();
    if (await addRole.isVisible({ timeout: 5000 }).catch(() => false)) {
      await addRole.click({ force: true });
      await page.waitForTimeout(1000);
      await capture(
        page,
        '14-user-management-role-create-form.png',
        'User Management - Create Role Form',
        'Role creation form opened from the Roles tab.',
      );
    }

    await page.goto(`${baseURL}/system/user-management`);
    await waitForApp(page);
    await rolesTab.click();
    await waitForApp(page);
    const roleActionsOpened = await openFirstRowActions(page);
    await capture(
      page,
      '17-user-management-role-row-actions.png',
      'User Management - Role Row Actions',
      roleActionsOpened
        ? 'Role row action menu opened from the Roles tab.'
        : 'Role row action menu was not available for the visible records.',
    );

    if (roleActionsOpened) {
      const roleEditOpened = await clickMenuItem(page, /edit|update/i);
      await capture(
        page,
        '18-user-management-role-edit-form.png',
        'User Management - Edit Role Form',
        roleEditOpened
          ? 'Role edit/update form opened from the row actions menu.'
          : 'Role edit/update action was not visible in the row actions menu.',
      );
    }

    await page.goto(`${baseURL}/system/user-management`);
    await waitForApp(page);
    await rolesTab.click();
    await waitForApp(page);
    const roleDeleteMenuOpened = await openFirstRowActions(page);
    await capture(
      page,
      '19-user-management-role-delete-action.png',
      'User Management - Role Delete Action',
      roleDeleteMenuOpened
        ? 'Role row action menu captured for delete/deactivate availability without clicking the destructive action.'
        : 'Role delete/deactivate action could not be inspected because the row actions menu was unavailable.',
    );
  }

  await page.goto(`${baseURL}/system/user-management`);
  await waitForApp(page);
  const permissionsTab = page.getByText(/permission groups/i).first();
  if (await permissionsTab.isVisible({ timeout: 5000 }).catch(() => false)) {
    await permissionsTab.click();
    await waitForApp(page);
    await capture(
      page,
      '15-user-management-permission-groups-tab.png',
      'User Management - Permission Groups Tab',
      'Permission Groups tab under User Management with group records and table controls.',
    );

    const addPermissionGroup = page.getByRole('button', { name: /add permission|create permission|add group|create group/i }).first();
    if (await addPermissionGroup.isVisible({ timeout: 5000 }).catch(() => false)) {
      await addPermissionGroup.click({ force: true });
      await page.waitForTimeout(1000);
      await capture(
        page,
        '16-user-management-permission-group-form.png',
        'User Management - Create Permission Group Form',
        'Permission group creation form opened from the Permission Groups tab.',
      );
    }

    await page.goto(`${baseURL}/system/user-management`);
    await waitForApp(page);
    await permissionsTab.click();
    await waitForApp(page);
    const permissionActionsOpened = await openFirstRowActions(page);
    await capture(
      page,
      '20-user-management-permission-group-row-actions.png',
      'User Management - Permission Group Row Actions',
      permissionActionsOpened
        ? 'Permission Group row action menu opened from the Permission Groups tab.'
        : 'Permission Group row action menu was not available for the visible records.',
    );

    if (permissionActionsOpened) {
      const permissionEditOpened = await clickMenuItem(page, /edit|update/i);
      await capture(
        page,
        '21-user-management-permission-group-edit-form.png',
        'User Management - Edit Permission Group Form',
        permissionEditOpened
          ? 'Permission Group edit/update form opened from the row actions menu.'
          : 'Permission Group edit/update action was not visible in the row actions menu.',
      );
    }

    await page.goto(`${baseURL}/system/user-management`);
    await waitForApp(page);
    await permissionsTab.click();
    await waitForApp(page);
    const permissionDeleteMenuOpened = await openFirstRowActions(page);
    await capture(
      page,
      '22-user-management-permission-group-delete-action.png',
      'User Management - Permission Group Delete Action',
      permissionDeleteMenuOpened
        ? 'Permission Group row action menu captured for delete/deactivate availability without clicking the destructive action.'
        : 'Permission Group delete/deactivate action could not be inspected because the row actions menu was unavailable.',
    );
  }
}

async function main() {
  const browser = await chromium.launch({ headless: false, slowMo: 80 });
  const context = await browser.newContext({
    storageState: authFile,
    viewport: { width: 1440, height: 950 },
    acceptDownloads: true,
  });
  const page = await context.newPage();

  for (let index = 0; index < flows.length; index += 1) {
    await captureMasterDataFlow(page, flows[index], index + 1);
  }
  await captureUserManagementTabs(page);

  console.log(JSON.stringify(captures, null, 2));
  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
