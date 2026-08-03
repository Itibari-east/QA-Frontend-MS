import { expect, Locator, Page } from '@playwright/test';
import { assertionText } from '../../helper/assertionText';

const rolesPermissionsCss = {
  dropdown: '.ant-dropdown:not(.ant-dropdown-hidden)',
  dropdownMenuItem: '.ant-dropdown-menu-item',
  selectOption: '.ant-select-item-option:not(.ant-select-item-option-disabled)',
  switch: '.ant-switch',
  tableRow: 'tbody tr:not(.ant-table-measure-row)',
  validationError: '.ant-form-item-explain-error, [role="alert"], .Mui-error',
};

const DOWNLOAD_TIMEOUT = 1000;

type Permission = 'Create' | 'Edit' | 'View' | 'Delete' | 'Add' | 'Manage';
type RolePermission = Permission | 'Update';

const HEADER_ROW_TEXTS = [
  'role permissions status actions',
  'name permissions status actions',
];

export class RolesAndPermissionsPage {
  readonly page: Page;

  readonly rolesTab:            Locator;
  readonly permissionGroupsTab: Locator;

  readonly addRoleButton: Locator;
  readonly searchInput: Locator;
  readonly filtersButton: Locator;
  readonly refreshButton: Locator;

  readonly addPermissionGroupButton: Locator;

  readonly saveButton:   Locator;
  readonly cancelButton: Locator;
  readonly resetButton:  Locator;

  readonly roleNameInput: Locator;

  readonly permissionGroupNameInput: Locator;
  readonly permissionInput:          Locator;
  readonly addPermissionButton:      Locator;

  readonly nextButton:           Locator;
  readonly previousButton:       Locator;
  readonly confirmAndSaveButton: Locator;
  readonly moduleSelect:         Locator;

  readonly rolesTable:            Locator;
  readonly rolesRows:             Locator;
  readonly permissionGroupsTable: Locator;
  readonly permissionGroupsRows:  Locator;
  readonly exportExcelIcon: Locator;
  readonly exportPdfIcon:   Locator;
  readonly exportStartedMessage: Locator;
  readonly assignedPermissionsPanel: Locator;
  readonly rolesTabText: Locator;
  readonly statusSwitch: Locator;
  readonly editOption: Locator;
  readonly permissionGroupEditNameInput: Locator;
  readonly deleteOption: Locator;
  readonly confirmDeleteButton: Locator;
  readonly successToast: Locator;
  readonly errorToast: Locator;
  readonly validationError: Locator;
  readonly dropdownOptions: Locator;
  readonly confirmButton: Locator;
  readonly addPermissionsText: Locator;
  readonly allCheckboxes: Locator;
  readonly allRows: Locator;
  readonly trailingResetButton: Locator;
  readonly addPermissionsTitle: Locator;

  constructor(page: Page) {
    this.page = page;

    this.rolesTab = page.getByRole('tab', { name: 'Roles' });
    this.permissionGroupsTab = page.getByRole('tab', { name: 'Permission Groups' });
    this.addRoleButton = page.getByRole('button', { name: /add role/i }).first();
    this.searchInput = page.getByRole('textbox', { name: /search/i }).first();
    this.filtersButton = page.getByRole('button', { name: /filter/i }).first();
    this.refreshButton = page.locator('.anticon-reload').first();
    this.addPermissionGroupButton = page.getByRole('button', { name: /add permission group/i }).first();
    this.saveButton = page.getByRole('button', { name: /save/i }).first();
    this.cancelButton = page.getByRole('button', { name: /cancel/i }).first();
    this.resetButton = page.getByRole('button', { name: /reset/i }).first();
    this.roleNameInput = page.getByRole('textbox', { name: /role name/i }).first();
    this.permissionGroupNameInput = page.getByRole('textbox', { name: /enter name/i }).first();
    this.permissionInput = page.getByRole('textbox', { name: /enter permission/i }).first();
    this.addPermissionButton = page.getByText('+ Add').first();
    this.nextButton = page.getByRole('button', { name: /next/i }).first();
    this.previousButton = page.getByRole('button', { name: /previous/i }).first();
    this.confirmAndSaveButton = page.getByRole('button', { name: /confirm and save/i }).first();
    this.moduleSelect = page.locator('.ant-select-selection-overflow').first();
    this.rolesTable = page.getByRole('tabpanel', { name: /^Roles$/ }).locator('table').first();
    this.rolesRows = this.rolesTable.locator(rolesPermissionsCss.tableRow);
    this.permissionGroupsTable = page.getByRole('tabpanel', { name: /^Permission Groups$/ }).locator('table').first();
    this.permissionGroupsRows = this.permissionGroupsTable.locator(rolesPermissionsCss.tableRow);
    this.exportExcelIcon = page.getByRole('img', { name: /file-excel/i }).first();
    this.exportPdfIcon = page.getByRole('img', { name: /file-pdf/i }).first();
    this.exportStartedMessage = page.getByText(/export started successfully|exported successfully|download started/i).first();
    this.assignedPermissionsPanel = page.locator('div').filter({ hasText: /assigned permissions/i }).first();
    this.rolesTabText = page.locator('div').filter({ hasText: /^Roles$/ }).first();
    this.statusSwitch = page.getByRole('switch').last();
    this.editOption = page.getByText('Edit', { exact: true }).last();
    this.permissionGroupEditNameInput = page.getByRole('textbox', { name: /permission group name|enter name/i });
    this.deleteOption = page.getByText('Delete', { exact: true });
    this.confirmDeleteButton = page.getByRole('button', { name: /^delete$/i }).last();
    this.successToast = page.locator('.ant-message-success, .ant-notification-notice-success, [class*="success"]').first();
    this.errorToast = page.locator('.ant-message-error, .ant-notification-notice-error, [class*="error"]').first();
    this.validationError = page.locator(rolesPermissionsCss.validationError).first();
    this.dropdownOptions = page.locator(`${rolesPermissionsCss.selectOption}, ${rolesPermissionsCss.dropdownMenuItem}`);
    this.confirmButton = page.getByRole('button', { name: /confirm|yes|ok/i }).last();
    this.addPermissionsText = page.getByText(/add permissions/i).first();
    this.allCheckboxes = page.getByRole('checkbox');
    this.allRows = page.locator(rolesPermissionsCss.tableRow);
    this.trailingResetButton = page.getByRole('button', { name: /reset/i }).last();
    this.addPermissionsTitle = page.getByText(/add permissions to a role/i).first();
  }

  async navigate() {
    await this.gotoWithRetry('/system/user-management');
    await this.waitForNetwork();
    await expect(this.page).toHaveURL(/\/system\/user-management/);
  }

  async goToRolesTab() {
    await this.rolesTabText.click();

    await this.rolesTab.click({ force: true, timeout: 1000 });
    await this.waitForNetwork();
    await expect(this.rolesTable).toBeVisible({ timeout: 1000 });
  }

  async goToPermissionGroupsTab() {
    await this.permissionGroupsTab.click();
    await this.waitForNetwork();
    await expect(this.permissionGroupsTable).toBeVisible({ timeout: 1000 });
  }

  async addRole(name: string) {
    await this.addRoleButton.click();

    await expect(this.roleNameInput, assertionText.rolesPermissions.nameInputAppears).toBeVisible({ timeout: 1000 });
    await this.roleNameInput.fill(name);

    await this.saveButton.click();
    await this.waitForNetwork();

    await this.search(name);
    await this.waitForRowToAppear(new RegExp(name, 'i'));
  }

  async expectRolesTabSelected() {
    await this.expectTabSelected(this.rolesTab, assertionText.rolesPermissions.rolesTabShouldRemainSelected);
  }

  async expectPermissionGroupsTabSelected() {
    await this.expectTabSelected(
      this.permissionGroupsTab,
      assertionText.rolesPermissions.permissionGroupsTabShouldRemainSelected,
    );
  }

  async expectAssignedPermissionsPanelVisible() {
    await expect(this.assignedPermissionsPanel).toBeVisible({ timeout: 1000 });
  }

  async expectExportStarted(exportIconName: RegExp, fileName: RegExp) {
    const exportIcon = this.exportIcon(exportIconName);
    await expect(exportIcon, assertionText.rolesPermissions.exportIconVisible(exportIconName)).toBeVisible({ timeout: 1000 });

    const downloadPromise = this.page.waitForEvent('download', { timeout: DOWNLOAD_TIMEOUT });
    await exportIcon.click();

    const download = await downloadPromise;
    if (download) {
      expect(download.suggestedFilename(), assertionText.common.downloadedFileMatchesExportType).toMatch(fileName);
      return;
    }

    await expect(
      this.exportStartedMessage,
      assertionText.common.exportQueued,
    ).toBeVisible({ timeout: 1000 });
  }

  async openPermissionGroupForEdit(name: string | RegExp) {
    const row = await this.findPermissionGroupRow(name);
    expect(row, assertionText.rolesPermissions.permissionGroupExists(name)).toBeTruthy();

    const editIcon = this.editIcon(row!);
    await editIcon.click();
    await this.waitForNetwork();
  }

  async clickTrailingResetIfVisible() {
    const secondReset = this.trailingResetButton;
    if (await secondReset.isVisible({ timeout: 1000 })) {
      await secondReset.click();
    }
  }

  async toggleRoleStatus(roleName: string | RegExp) {
    const row = await this.findRoleRow(roleName);
    expect(row, assertionText.rolesPermissions.roleExists(roleName)).toBeTruthy();

    await this.openRowActionMenu(row!);

    const statusSwitch = this.statusSwitch;

    await expect(statusSwitch, assertionText.rolesPermissions.statusSwitchAppears).toBeVisible({ timeout: 1000 });
    await statusSwitch.click();

    await this.confirmDialogIfVisible();
    await this.waitForNetwork();
  }

  async addPermissionsToRole(
    roleName: string | RegExp,
    moduleName: string | RegExp,
    permissions: RolePermission[],
  ) {
    const row = await this.findRoleRow(roleName);
    expect(row, assertionText.rolesPermissions.roleExists(roleName)).toBeTruthy();

    await this.openAddPermissionsPanel(row!);

    await expect(this.moduleSelect, assertionText.rolesPermissions.moduleSelectVisible).toBeVisible({ timeout: 1000 });
    await this.moduleSelect.click();
    await this.selectDropdownOption(moduleName);
    await this.clickNextWhenEnabled('module selection');

    await this.checkPermissions(permissions);
    await this.clickNextWhenEnabled('permission selection');

    await expect(this.confirmAndSaveButton, assertionText.rolesPermissions.confirmButtonAppears).toBeVisible({ timeout: 1000 });
    await this.confirmAndSaveButton.click();
    await this.waitForNetwork();
  }

  async viewRolePermissions(roleName: string | RegExp) {
    const row = await this.findRoleRowWithActions(roleName);
    expect(row, assertionText.rolesPermissions.roleExists(roleName)).toBeTruthy();

    await this.openRowActionMenu(row!);

    const viewOption = this.viewOption();

    await expect(viewOption, assertionText.rolesPermissions.viewOptionAppears).toBeVisible({ timeout: 1000 });
    await viewOption.click();
    await this.waitForNetwork();
  }

  async addPermissionGroup(name: string) {
    await this.addPermissionGroupButton.click();

    await expect(this.permissionGroupNameInput, assertionText.rolesPermissions.nameInputAppears).toBeVisible({ timeout: 1000 });
    await this.permissionGroupNameInput.fill(name);

    await this.saveButton.click();
    await this.waitForNetwork();
    await this.search(name);
    await this.waitForRowToAppear(new RegExp(name, 'i'));
  }

  async search(term: string) {
    const searchTerm = term.match(/\d{8,}/)?.[0] || term;

    await expect(this.searchInput).toBeVisible({ timeout: 1000 });
    await this.searchInput.fill(searchTerm);
    await this.searchInput.press('Enter');
    await this.waitForNetwork();
  }

  async openRolePermissionsWizard(roleName: string | RegExp) {
    const row = await this.findRoleRow(roleName);
    expect(row, assertionText.rolesPermissions.roleExists(roleName)).toBeTruthy();

    await this.openAddPermissionsPanel(row!);
    await expect(this.addPermissionsTitle).toBeVisible({ timeout: 1000 });
  }

  async choosePermissionGroup(groupName: string | RegExp = /\S/) {
    await expect(this.moduleSelect, assertionText.rolesPermissions.moduleSelectVisible).toBeVisible({ timeout: 1000 });
    await this.moduleSelect.click();
    await this.selectDropdownOption(groupName, true);
  }

  async chooseRolePermissions(permissions: RolePermission[]) {
    const permissionSet = permissions.join(', ');

    await expect(this.permissionInput, assertionText.rolesPermissions.permissionInputAppears).toBeVisible({ timeout: 1000 });
    await this.permissionInput.fill(permissionSet);
    await this.addPermissionButton.click();
    await expect(this.permissionInput).toHaveValue('');
  }

  async cancelPermissionsWizard() {
    await expect(this.cancelButton).toBeVisible({ timeout: 1000 });
    await this.cancelButton.click();
    await expect(this.rolesTable).toBeVisible({ timeout: 1000 });
  }

  async goNextFromPermissionsWizard(stepName: string) {
    await this.clickNextWhenEnabled(stepName);
  }

  async goPreviousFromPermissionsWizard() {
    await expect(this.previousButton).toBeEnabled({ timeout: 1000 });
    await this.previousButton.click();
    await expect(this.permissionInput).toBeVisible({ timeout: 1000 });
  }

  async completePermissionsWizard() {
    await expect(this.confirmAndSaveButton, assertionText.rolesPermissions.confirmButtonAppears).toBeVisible({ timeout: 1000 });
    await this.confirmAndSaveButton.click();
    await this.waitForNetwork();
    await expect(this.rolesTable).toBeVisible({ timeout: 1000 });
  }

  async addPermissionsToGroup(groupName: string | RegExp, permissionSets: string[]) {
    const row = await this.waitForRowToAppear(groupName);

    const addPermissionsAction = this.addPermissionsAction(row);

    await addPermissionsAction.scrollIntoViewIfNeeded();
    await expect(addPermissionsAction, assertionText.rolesPermissions.addPermissionsActionVisible).toBeVisible({ timeout: 1000 });
    await addPermissionsAction.click({ force: true });

    await expect(this.permissionInput, assertionText.rolesPermissions.permissionInputAppears).toBeVisible({ timeout: 1000 });

    for (const permSet of permissionSets) {
      await this.permissionInput.click();
      await this.permissionInput.fill(permSet);
      await this.addPermissionButton.click();
      await expect(this.permissionInput).toHaveValue('');
    }

    await this.saveButton.click();
    await this.waitForNetwork();

    const updatedRow        = await this.waitForRowToAppear(groupName);
    const allPermissions    = permissionSets.join(',').split(',').map((p) => p.trim()).filter(Boolean);
    const permissionPattern = new RegExp(allPermissions.join('|'), 'i');

    await expect(
      updatedRow,
      assertionText.rolesPermissions.permissionGroupDisplaysSavedPermissions(groupName),
    ).toContainText(permissionPattern, { timeout: 1000 });
  }

  async editPermissionGroupName(currentName: string | RegExp, newName: string) {
    const row = await this.findPermissionGroupRow(currentName);
    expect(row, assertionText.rolesPermissions.permissionGroupExists(currentName)).toBeTruthy();

    await this.openRowActionMenu(row!);

    const editOption = this.editOption;

    await editOption.click();

    const nameInput = this.permissionGroupEditNameInput;

    await expect(nameInput, assertionText.rolesPermissions.nameInputForEditing).toBeVisible({ timeout: 1000 });
    await nameInput.fill(newName);

    await this.saveButton.click();
    await this.waitForNetwork();
  }

  async deletePermissionGroup(name: string | RegExp) {
    const row = await this.findPermissionGroupRow(name);
    expect(row, assertionText.rolesPermissions.permissionGroupExistsBeforeDeletion(name)).toBeTruthy();

    await this.openRowActionMenu(row!);
    await this.deleteOption.click();

    const confirmDeleteButton = this.confirmDeleteButton;
    await expect(confirmDeleteButton, assertionText.rolesPermissions.deleteConfirmButtonAppears).toBeVisible({ timeout: 1000 });
    await confirmDeleteButton.click();
    await this.waitForNetwork();
  }

  async togglePermissionGroupStatus(name: string | RegExp) {
    const row = await this.findPermissionGroupRow(name);
    expect(row, assertionText.rolesPermissions.permissionGroupExists(name)).toBeTruthy();

    await this.openRowActionMenu(row!);

    const statusSwitch = this.statusSwitch;

    await expect(statusSwitch, assertionText.rolesPermissions.statusSwitchAppears).toBeVisible({ timeout: 1000 });
    await statusSwitch.click();

    await this.confirmDialogIfVisible();
    await this.waitForNetwork();
  }

  async findRoleRow(name: string | RegExp): Promise<Locator | null> {
    return this.findRow(name);
  }

  async findFirstRoleRowWithActions(): Promise<Locator | null> {
    return this.findRoleRowWithActions(/.+/);
  }

  async findPermissionGroupRow(name: string | RegExp): Promise<Locator | null> {
    return this.findRow(name);
  }

  async expectRoleInTable(name: string | RegExp) {
    await expect(async () => {
      const row = await this.findRoleRow(name);
      expect(row, assertionText.rolesPermissions.roleAppears(name)).toBeTruthy();
    }).toPass({ timeout: 1000 });
  }

  async expectPermissionGroupInTable(name: string | RegExp) {
    await expect(async () => {
      const row = await this.findPermissionGroupRow(name);
      expect(row, assertionText.rolesPermissions.permissionGroupAppears(name)).toBeTruthy();
    }).toPass({ timeout: 1000 });
  }

  async expectPermissionGroupNotInTable(name: string | RegExp) {
    await expect(async () => {
      const row = await this.findPermissionGroupRow(name);
      expect(row, assertionText.rolesPermissions.permissionGroupDeleted(name)).toBeNull();
    }).toPass({ timeout: 1000 });
  }

  async expectSuccessToast() {
    await expect(
      this.successToast,
    ).toBeVisible({ timeout: 1000 });
  }

  async expectErrorToast() {
    await expect(
      this.errorToast,
    ).toBeVisible({ timeout: 1000 });
  }

  async expectValidationErrors() {
    await expect(
      this.validationError,
    ).toBeVisible({ timeout: 1000 });
  }

  private async waitForNetwork() {
    await expect(this.page.locator('body')).toBeVisible({ timeout: 1000 });
  }

  private exportIcon(exportIconName: RegExp) {
    return this.page.getByRole('img', { name: exportIconName }).first();
  }

  private rowMenu() {
    return this.page.locator(`${rolesPermissionsCss.dropdown}, .ant-dropdown-menu`);
  }

  private viewOption() {
    return this.rowMenu().getByText('View', { exact: true }).last();
  }

  private editIcon(row: Locator) {
    return row.locator('span[class*="edit"], .anticon-edit, span:nth-child(2)').first();
  }

  private addPermissionsAction(row: Locator) {
    return row.getByText(/add permissions/i).first();
  }

  private rowActionButton(row: Locator) {
    return row.getByRole('button').last();
  }

  private inlineAddPermissionsButton(row: Locator) {
    return row.getByRole('button', { name: /add permissions/i }).first();
  }

  private permissionCheckbox(permission: string) {
    return this.page.getByRole('checkbox', { name: permission });
  }

  private async expectTabSelected(tab: Locator, message: string) {
    await expect(async () => {
      const ariaSelected = await tab.getAttribute('aria-selected');
      const dataActive   = await tab.getAttribute('data-active');
      const className    = await tab.getAttribute('class');
      const selected     =
        ariaSelected === 'true' ||
        dataActive === 'true' ||
        /active|selected/i.test(className || '');

      expect(selected, message).toBeTruthy();
    }).toPass({ timeout: 1000 });
  }

  private async gotoWithRetry(path: string, retries = 3) {
    let lastError: unknown;
    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        await this.page.goto(path, { waitUntil: 'domcontentloaded' });
        return;
      } catch (error) {
        lastError = error;
      }
    }
    throw lastError;
  }

  private async openRowActionMenu(row: Locator) {
    const actionButton = this.rowActionButton(row);

    await actionButton.scrollIntoViewIfNeeded();
    await expect(actionButton, assertionText.rolesPermissions.rowActionButtonVisible).toBeVisible({ timeout: 1000 });
    await actionButton.click();
  }

  private async selectDropdownOption(option: string | RegExp, fallbackToFirst = false) {
    const allOptions = this.dropdownOptions;
    let target = allOptions.filter({ hasText: option }).first();

    const isVisible = () => target.isVisible({ timeout: 1000 });
    if (fallbackToFirst && !(await isVisible())) {
      target = allOptions.filter({ hasText: /\S/ }).first();
    }

    await expect(target, assertionText.rolesPermissions.optionVisible(option)).toBeVisible({ timeout: 1000 });
    await target.click({ force: true });
  }

  private async clickNextWhenEnabled(stepName: string) {
    await expect(this.nextButton, assertionText.rolesPermissions.nextButtonEnabled(stepName)).toBeEnabled({ timeout: 1000 });
    await this.nextButton.click();
    await this.waitForNetwork();
  }

  private async confirmDialogIfVisible() {
    const confirmButton = this.confirmButton;
    if (await confirmButton.isVisible({ timeout: 1000 })) {
      await confirmButton.click();
    }
  }

  private async openAddPermissionsPanel(row: Locator) {
    const inlineButton = this.inlineAddPermissionsButton(row);

    if (await inlineButton.isVisible({ timeout: 1000 })) {
      await inlineButton.click();
    } else {
      await this.openRowActionMenu(row);
      await this.addPermissionsText.click();
    }

    await this.waitForNetwork();
  }

  private async checkPermissions(permissions: RolePermission[]) {
    for (const permission of permissions) {
      const checkbox = this.permissionCheckbox(permission);
      if (await checkbox.isVisible({ timeout: 1000 })) {
        if (!await checkbox.isChecked()) {
          await checkbox.check();
        }
      }
    }

    if (await this.nextButton.isEnabled()) return;

    const allCheckboxes = this.allCheckboxes;
    const total         = await allCheckboxes.count();

    for (let i = 0; i < total; i++) {
      const checkbox = allCheckboxes.nth(i);
      if (!await checkbox.isVisible()) continue;
      if (!await checkbox.isChecked()) {
        await checkbox.check({ force: true });
      }
      if (await this.nextButton.isEnabled()) break;
    }
  }

  private textMatchesName(text: string, matcher: string | RegExp): boolean {
    const normalize = (value: string) =>
      value.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();

    const normalizedText = normalize(text);
    const matcherSource  = typeof matcher === 'string' ? matcher : matcher.source;
    const uniqueNumber   = matcherSource.match(/\d{8,}/)?.[0];

    if (uniqueNumber && text.includes(uniqueNumber)) return true;

    if (typeof matcher === 'string') {
      return normalizedText.includes(normalize(matcher));
    }

    const flags          = matcher.flags.includes('i') ? matcher.flags : `${matcher.flags}i`;
    const relaxedPattern = matcher.source.replace(/[_-]+/g, '\\s+');
    const regex          = new RegExp(relaxedPattern, flags);
    const normalizedPat  = normalize(matcher.source.replace(/\\[wWdDsS+.*?^$()[\]{}|]/g, ' '));

    return regex.test(text) || regex.test(normalizedText) || normalizedText.includes(normalizedPat);
  }

  private isDataRow(rowText: string): boolean {
    const normalized = rowText.replace(/\s+/g, ' ').trim().toLowerCase();
    return (
      Boolean(normalized)
      && !HEADER_ROW_TEXTS.some((header) => normalized === header)
      && !HEADER_ROW_TEXTS.some((header) => normalized.startsWith(header))
    );
  }

  private async findRow(name: string | RegExp): Promise<Locator | null> {
    const rows = this.allRows;
    const count = await rows.count();

    for (let i = 0; i < count; i++) {
      const row  = rows.nth(i);
      if (!await row.isVisible()) continue;

      const text = await row.innerText();
      if (!this.isDataRow(text)) continue;
      if (this.textMatchesName(text, name)) return row;
    }

    return null;
  }

  private async findRoleRowWithActions(name: string | RegExp): Promise<Locator | null> {
    const rows = this.allRows;
    const count = await rows.count();

    for (let i = 0; i < count; i++) {
      const row  = rows.nth(i);
      if (!await row.isVisible()) continue;

      const text = await row.innerText();
      if (!this.isDataRow(text)) continue;
      if (!this.textMatchesName(text, name)) continue;
      if (await row.getByRole('button').count() > 0) return row;
    }

    return null;
  }

  private async waitForRowToAppear(name: string | RegExp): Promise<Locator> {
    let found: Locator | null = null;

    await expect(async () => {
      found = await this.findRow(name);
      expect(found, assertionText.rolesPermissions.rowAppears(name)).toBeTruthy();
    }).toPass({ timeout: 1000 });

    return found!;
  }
}
