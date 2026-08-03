import { expect, Locator, Page, Download } from '@playwright/test';
import { assertionPatterns, assertionText } from '../../helper/assertionText';
import type { TestUser } from '../../helper/testData';

const userManagementCss = {
  dialog: '[role="dialog"], .ant-modal',
  dropdown: '.ant-dropdown:not(.ant-dropdown-hidden)',
  menu: '[role="menu"]',
  selectDropdown: '.ant-select-dropdown:not(.ant-select-dropdown-hidden)',
  selectOption: '.ant-select-item-option:not(.ant-select-item-option-disabled)',
  switch: '.ant-switch',
  tableRow: 'tbody tr:not(.ant-table-measure-row)',
  validationError: '.ant-form-item-explain-error, [role="alert"], .Mui-error',
};

const DOWNLOAD_TIMEOUT = 1000;

export class UserManagementPage {
  readonly page: Page;
  readonly body: Locator;
  readonly visiblePopup: Locator;

  readonly heading: Locator;
  readonly table:   Locator;
  readonly rows:    Locator;
  readonly dialog:  Locator;

  readonly searchInput:      Locator;
  readonly createUserButton: Locator;
  readonly refreshButton:    Locator;
  readonly exportButton:     Locator;
  readonly roleFilter:       Locator;
  readonly statusFilter:     Locator;

  readonly saveButton:   Locator;
  readonly cancelButton: Locator;

  readonly validationMessages:    Locator;
  readonly requiredErrorMessages: Locator;

  readonly firstNameInput: Locator;
  readonly lastNameInput:  Locator;
  readonly emailInput:     Locator;
  readonly phoneInput:     Locator;

  readonly identificationNumberInput:        Locator;
  readonly companyIdentificationNumberInput: Locator;
  readonly countryCodeSelect:                Locator;
  readonly identificationTypeSelect:         Locator;

  readonly roleSelect:       Locator;
  readonly branchSelect:     Locator;
  readonly departmentSelect: Locator;
  readonly activeUsersTab: Locator;
  readonly inactiveUsersTab: Locator;
  readonly nextPageButton: Locator;
  readonly sortTrigger: Locator;
  readonly filterTrigger: Locator;
  readonly roleFallbackSelect: Locator;
  readonly editMenuItem: Locator;
  readonly statusSwitch: Locator;
  readonly activeUsersSummaryCard: Locator;
  readonly totalUsersSummaryCard: Locator;

  constructor(page: Page) {
    this.page = page;

    this.body = page.locator('body');
    this.visiblePopup = page.locator(`${userManagementCss.dropdown}, .ant-popover, ${userManagementCss.menu}, .ant-drawer`).first();
    this.heading = page.getByRole('heading', { name: /user management|users/i }).first();
    this.table = page.locator('table:visible').first();
    this.rows = this.table.locator(userManagementCss.tableRow);
    this.dialog = page.locator(userManagementCss.dialog).first();
    this.searchInput = page.locator('input[placeholder*="search" i], input[type="search"]').first();
    this.createUserButton = page.getByRole('button', { name: /add user|create user|new user|invite user/i }).first();
    this.refreshButton = page.getByRole('button', { name: /refresh|reload/i }).first();
    this.exportButton = page.getByRole('button', { name: /export|download/i }).first();
    this.roleFilter = page.getByRole('combobox', { name: /role/i }).first();
    this.statusFilter = page.getByRole('combobox', { name: /status/i }).first();
    this.saveButton = page.getByRole('button', { name: /save|submit|create|invite/i }).first();
    this.cancelButton = page.getByRole('button', { name: /cancel|close|discard/i }).first();
    this.validationMessages = page.locator(userManagementCss.validationError);
    this.requiredErrorMessages = page.locator(userManagementCss.validationError);
    this.firstNameInput = page.locator('#firstName').first();
    this.lastNameInput = page.locator('#lastName').first();
    this.emailInput = page.locator('#email').first();
    this.phoneInput = page.getByPlaceholder('Example: 712345678').first();
    this.identificationNumberInput = page.locator('#identificationNumber').first();
    this.companyIdentificationNumberInput = page.locator('#companyIdentificationNumber').first();
    this.countryCodeSelect = page.getByRole('combobox', { name: /country code/i }).first();
    this.identificationTypeSelect = page.getByRole('combobox', { name: /identification type/i }).first();
    this.roleSelect = page.getByRole('combobox', { name: /roles/i }).first();
    this.branchSelect = page.getByRole('combobox', { name: /branches/i }).first();
    this.departmentSelect = page.getByRole('combobox', { name: /departments/i }).first();
    this.activeUsersTab = page.getByRole('tab', { name: /^Active Users$/i }).first();
    this.inactiveUsersTab = page.getByRole('tab', { name: /^Inactive Users$/i }).first();
    this.nextPageButton = page.locator(
      '.ant-pagination-next:not(.ant-pagination-disabled) button, ' +
      'button[aria-label*="next" i]:not([disabled]), ' +
      'li[title="Next Page"]:not(.ant-pagination-disabled)',
    ).first();
    this.sortTrigger = page.getByRole('button', { name: /sort/i }).first();
    this.filterTrigger = page.getByRole('button', { name: /filters?/i }).first();
    this.roleFallbackSelect = page.locator('#rolePublicIds, .ant-select').first();
    this.editMenuItem = page.getByText(/^edit$/i).last();
    this.statusSwitch = page.getByRole('switch').last();
    this.activeUsersSummaryCard = page.getByRole('heading', { name: /^Active Users$/i }).locator('..').first();
    this.totalUsersSummaryCard = page.getByRole('heading', { name: /^Total Users$/i }).locator('..').first();
  }

  private async gotoWithRetry(path: string) {
    for (let i = 0; i < 3; i++) {
      try {
        await this.page.goto(path, { waitUntil: 'domcontentloaded' });
        return;
      } catch {
      }
    }
  }

  private selectPopup() {
    return this.page.locator(userManagementCss.selectDropdown).last();
  }

  private selectOptionItems(popup: Locator) {
    return popup.locator(userManagementCss.selectOption);
  }

  private selectedValue(dropdown: Locator) {
    return dropdown
      .locator('.ant-select-selection-item, .ant-select-selection-overflow-item')
      .filter({ hasText: /\S/ })
      .first();
  }

  private text(pattern: RegExp) {
    return this.page.getByText(pattern).first();
  }

  private textParent(pattern: RegExp) {
    return this.page.getByText(pattern).locator('..');
  }

  private async cardNumber(card: Locator, assertionMessage: string) {
    await expect(card, assertionMessage).toBeVisible({ timeout: 1000 });
    const text = await card.innerText();
    const value = text.match(/\b\d+\b/)?.[0];

    expect(value, assertionMessage).toBeTruthy();
    return Number(value);
  }

  private async deactivatedUsersCount() {
    const text = await this.activeUsersSummaryCard.innerText();
    const value = text.match(/\b(\d+)\s+Deactivated Users\b/i)?.[1];

    expect(
      value,
      assertionText.userManagement.deactivatedUsersTextHasCount,
    ).toBeTruthy();
    return Number(value);
  }

  private get pageTitleText() {
    return this.page.getByText(/user management|users/i).first();
  }

  private exportDropdown() {
    return this.page.locator(`${userManagementCss.dropdown}, .ant-menu, ${userManagementCss.menu}`).first();
  }

  private exportDropdownItems(dropdown: Locator) {
    return dropdown.locator('[role="menuitem"], .ant-menu-item, li, button, a');
  }

  private exportIcon(label: RegExp) {
    return this.page.getByRole('img', { name: label }).first();
  }

  private confirmButton(name: RegExp) {
    return this.page.getByRole('button', { name }).last();
  }

  private async reloadIfServiceUnavailable() {
    const body = this.body;
    for (let i = 0; i < 2; i++) {
      const text = await body.innerText();
      if (!/503|service unavailable/i.test(text)) return;

      await this.page.reload({ waitUntil: 'domcontentloaded' });
      await this.page.waitForLoadState('networkidle');
    }
  }

  private async selectOption(
    dropdown: Locator,
    option: string | RegExp,
    fieldName = 'dropdown',
    placeholder: RegExp = /select/i,
    verifySelection = true,
  ) {
    await dropdown.scrollIntoViewIfNeeded();
    await dropdown.click({ force: true });

    const popup = this.selectPopup();
    const item = this.selectOptionItems(popup)
      .filter({ hasText: option })
      .first();

    await expect(item, assertionText.userManagement.dropdownOptionAvailable(fieldName)).toBeVisible({ timeout: 1000 });
    await item.click({ force: true });
    await this.page.keyboard.press('Escape');

    if (verifySelection) {
      await this.expectDropdownHasSelection(dropdown, fieldName, placeholder);
    }
  }

  private async selectOptional(
    dropdown: Locator,
    fieldName: string,
    placeholder: RegExp,
    option?: string | RegExp,
  ) {
    if (!option) {
      await this.selectFirstOption(dropdown, fieldName, placeholder);
      return;
    }
    await this.selectOption(dropdown, option, fieldName, placeholder);
  }

  private async selectFirstOption(
    dropdown: Locator,
    fieldName = 'dropdown',
    placeholder: RegExp = /select/i,
  ) {
    await dropdown.scrollIntoViewIfNeeded();
    await dropdown.click({ force: true });

    const popup = this.selectPopup();
    const item = this.selectOptionItems(popup)
      .first();

    await expect(item, assertionText.userManagement.dropdownOptionAvailable(fieldName)).toBeVisible({ timeout: 1000 });
    await item.click({ force: true });
    await this.page.keyboard.press('Escape');
    await this.expectDropdownHasSelection(dropdown, fieldName, placeholder);
  }

  private async expectDropdownHasSelection(
    dropdown: Locator,
    fieldName: string,
    placeholder: RegExp,
  ) {
    const selectedValue = this.selectedValue(dropdown);

    if (await selectedValue.isVisible({ timeout: 1000 })) return;

    await expect(
      this.text(placeholder),
      assertionText.userManagement.placeholderGone(fieldName),
    ).not.toBeVisible({ timeout: 1000 });
  }

  async navigate() {
    await this.gotoWithRetry('/system/user-management');
    await this.reloadIfServiceUnavailable();

    await expect(this.page).toHaveURL(/\/system\/user-management/);
    await this.page.waitForLoadState('networkidle');
  }

  async expectLoaded() {
    await expect(async () => {
      const ok =
        (await this.heading.isVisible()) ||
        (await this.table.isVisible())   ||
        (await this.pageTitleText.isVisible());
      expect(ok).toBeTruthy();
    }).toPass({ timeout: 1000 });
  }

  async openCreateUser() {
    await this.createUserButton.click();
    await this.page.waitForURL(/create-user/);
    await this.page.waitForLoadState('networkidle');
    await expect(this.firstNameInput).toBeVisible();
    return true;
  }

  async openFirstUserForEdit() {
    const row = await this.getFirstDataRow();
    expect(row, assertionText.userManagement.userRowAvailableToUpdate).toBeTruthy();

    await this.openRowActionMenu(row!);

    const editMenuItem = this.editMenuItem;
    await expect(editMenuItem, assertionText.userManagement.editMenuItemVisible).toBeVisible({ timeout: 1000 });
    await editMenuItem.click();

    await this.page.waitForLoadState('networkidle');
    await expect(this.firstNameInput).toBeVisible({ timeout: 1000 });
    return true;
  }

  async search(term: string) {
    if (await this.searchInput.count() === 0) return;
    await this.searchInput.fill(term);
    await this.searchInput.press('Enter');
    await this.page.waitForLoadState('networkidle');
  }

  async clearSearch() {
    if (await this.searchInput.count() === 0) return;
    await this.searchInput.fill('');
    await this.searchInput.press('Enter');
    await this.page.waitForLoadState('networkidle');
  }

  async expectSearchFinds(term: string, expectedText = term) {
    await this.search(term);
    await expect(
      this.rows.filter({ hasText: expectedText }).first(),
      assertionText.userManagement.searchIncludes(expectedText),
    ).toBeVisible({ timeout: 1000 });
  }

  async expectSearchNoResults(term: string) {
    await this.search(term);
    await expect(
      this.rows.filter({ hasText: term }).first(),
      assertionText.userManagement.searchExcludes(term),
    ).not.toBeVisible({ timeout: 1000 });
  }

  async expectSortKeepsTableUsable() {
    const rowsBefore = await this.getVisibleRowTexts();
    expect(rowsBefore.length, assertionText.userManagement.rowsBeforeSorting).toBeGreaterThan(0);

    const opened = await this.openSortMenu();
    expect(opened, assertionText.userManagement.sortControlAvailable).toBeTruthy();

    const rowsAfter = await this.getVisibleRowTexts();
    expect(rowsAfter.length, assertionText.userManagement.rowsAfterSorting).toBeGreaterThan(0);
  }

  async saveUserForm() {
    await this.saveButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async closeDialogOrForm() {
    if (await this.cancelButton.count() > 0) {
      await this.cancelButton.click();
      return;
    }
    await this.page.keyboard.press('Escape');
  }

  async exportByLabel(label: RegExp): Promise<Download> {
    const directIcon = this.exportIcon(label);
    if (await directIcon.isVisible({ timeout: 1000 })) {
      const [download] = await Promise.all([
        this.page.waitForEvent('download', { timeout: DOWNLOAD_TIMEOUT }),
        directIcon.click(),
      ]);
      return download;
    }

    await expect(this.exportButton, assertionText.userManagement.exportButtonVisible).toBeVisible({ timeout: 1000 });

    const directDownload = this.page.waitForEvent('download', { timeout: 1000 });
    await this.exportButton.click();

    const dropdown = this.exportDropdown();

    const dropdownVisible = await dropdown.isVisible({ timeout: 1000 });

    if (dropdownVisible) {
      const formatItem = this.exportDropdownItems(dropdown)
        .filter({ hasText: label })
        .first();

      await expect(
        formatItem,
        assertionText.userManagement.exportOptionVisible(label),
      ).toBeVisible({ timeout: 1000 });

      const [download] = await Promise.all([
        this.page.waitForEvent('download', { timeout: DOWNLOAD_TIMEOUT }),
        formatItem.click(),
      ]);
      return download;
    }

    const resolved = await directDownload;
    if (resolved) return resolved;

    const [download] = await Promise.all([
      this.page.waitForEvent('download', { timeout: DOWNLOAD_TIMEOUT }),
      this.exportButton.click(),
    ]);
    return download;
  }

  async expectExportStarted(label: RegExp, fileName: RegExp) {
    const directIcon = this.exportIcon(label);
    if (await directIcon.isVisible({ timeout: 1000 })) {
      await this.clickExportAndExpectStarted(directIcon, fileName);
      return;
    }

    if (await this.exportButton.isVisible({ timeout: 1000 })) {
      await this.exportButton.click();

      const dropdown = this.exportDropdown();

      if (await dropdown.isVisible({ timeout: 1000 })) {
        const formatItem = this.exportDropdownItems(dropdown)
          .filter({ hasText: label })
          .first();

        await expect(formatItem, assertionText.userManagement.exportOptionVisible(label)).toBeVisible({ timeout: 1000 });
        await this.clickExportAndExpectStarted(formatItem, fileName);
        return;
      }

      await this.clickExportAndExpectStarted(this.exportButton, fileName);
      return;
    }

    await expect(directIcon, assertionText.userManagement.exportControlVisible(label)).toBeVisible({ timeout: 1000 });
  }

  private async clickExportAndExpectStarted(control: Locator, fileName: RegExp) {
    const downloadPromise = this.page.waitForEvent('download', { timeout: DOWNLOAD_TIMEOUT });
    await control.click();

    const download = await downloadPromise;
    if (download) {
      expect(download.suggestedFilename(), assertionText.common.downloadedFileMatchesExportType).toMatch(fileName);
      return;
    }

    await expect(
      this.text(/export started successfully|exported successfully|download started/i),
      assertionText.common.exportQueued,
    ).toBeVisible({ timeout: 1000 });
  }

  async goToNextPageIfAvailable(): Promise<boolean> {
    const nextButton = this.nextPageButton;

    const visible = await nextButton.isVisible({ timeout: 1000 });
    if (!visible) return false;

    const disabled =
      (await nextButton.getAttribute('disabled')) !== null ||
      (await nextButton.getAttribute('aria-disabled')) === 'true';

    if (disabled) return false;

    await nextButton.click();
    await this.page.waitForLoadState('networkidle');
    await expect(this.table).toBeVisible({ timeout: 1000 });
    return true;
  }

  async openSortMenu(): Promise<boolean> {
    const sortTrigger = this.sortTrigger;

    const visible = await sortTrigger.isVisible({ timeout: 1000 });
    if (!visible) return false;

    await sortTrigger.click();
    await this.page.waitForLoadState('networkidle');
    return true;
  }

  async openFilterMenu(): Promise<boolean> {
    const filterTrigger = this.filterTrigger;

    const visible = await filterTrigger.isVisible({ timeout: 1000 });
    if (!visible) return false;

    await filterTrigger.click();
    await this.page.waitForLoadState('networkidle');
    return true;
  }

  async fillCreateUserForm(data: {
    firstName:                    string;
    lastName:                     string;
    email:                        string;
    phoneNumber?:                 string;
    identificationNumber?:        string;
    companyIdentificationNumber?: string;
    identificationTypeName?:      string | RegExp;
    roleName?:                    string | RegExp;
    branchName?:                  string | RegExp;
    departmentName?:              string | RegExp;
  }) {
    await this.fillIdentification(data);
    await this.fillAssignments(data);
    await this.fillBasicInfo(data);
  }

  async createUser(user: TestUser) {
    await this.openCreateUser();
    await this.fillCreateUserForm(user);
    await this.saveUserForm();
    await this.expectCreateResult(user.email);
  }

  async expectCreateResult(email: string) {
    const successMessage = this.text(assertionPatterns.userManagement.successSaved);
    if (await successMessage.isVisible({ timeout: 1000 })) return;

    await this.navigate();
    await this.expectSearchFinds(email);
  }

  async expectDuplicateEmailIsRejected(email: string) {
    await this.openCreateUser();
    await this.fillCreateUserForm({
      firstName: 'Duplicate',
      lastName: 'Email',
      email,
    });
    await this.saveUserForm();

    await expect(
      this.text(assertionPatterns.userManagement.duplicateEmail),
      assertionText.userManagement.duplicateEmailRejected,
    ).toBeVisible({ timeout: 1000 });
  }

  async expectRequiredCreateUserValidation() {
    await this.openCreateUser();
    await this.saveUserForm();
    await this.expectValidationErrors();
  }

  async expectInvalidEmailIsRejected(email = 'notanemail') {
    await this.openCreateUser();
    await this.fillCreateUserForm({
      firstName: 'Invalid',
      lastName: 'Email',
      email,
    });
    await this.saveUserForm();

    await expect(
      this.text(assertionPatterns.userManagement.invalidEmail),
      assertionText.userManagement.invalidEmailRejected,
    ).toBeVisible({ timeout: 1000 });
  }

  async expectLongNamesAreRejected(longText: string, email: string) {
    await this.openCreateUser();
    await this.fillCreateUserForm({
      firstName: longText,
      lastName: longText,
      email,
    });
    await this.saveUserForm();

    await expect(
      this.text(assertionPatterns.userManagement.characterLimit),
      assertionText.userManagement.characterLimitRejected,
    ).toBeVisible({ timeout: 1000 });
  }

  async expectActivityTrackingVisible() {
    await expect(
      this.text(assertionPatterns.userManagement.activityLog),
    ).toBeVisible({ timeout: 1000 });
  }

  async expectDashboardSummaryCards() {
    await expect(this.text(assertionPatterns.userManagement.activeUsers)).toBeVisible({ timeout: 1000 });
    await expect(this.text(assertionPatterns.userManagement.totalUsers)).toBeVisible({ timeout: 1000 });
    await expect(this.text(assertionPatterns.userManagement.totalRoles)).toBeVisible({ timeout: 1000 });
  }

  async expectActiveUsersDashboardCountIsValid() {
    const activeUsersCount = await this.cardNumber(
      this.activeUsersSummaryCard,
      assertionText.userManagement.activeUsersCardHasCount,
    );
    const totalUsersCount = await this.cardNumber(
      this.totalUsersSummaryCard,
      assertionText.userManagement.totalUsersCardHasCount,
    );
    const deactivatedUsersCount = await this.deactivatedUsersCount();

    expect(
      activeUsersCount + deactivatedUsersCount,
      assertionText.userManagement.activeUsersCountMatchesDashboardTotal,
    ).toBe(totalUsersCount);
  }

  async expectTotalUsersCardHasCount() {
    const totalUsersCard = this.textParent(assertionPatterns.userManagement.totalUsers);
    await expect(totalUsersCard).toContainText(/\d+/);
  }

  async expectEditFormPrefillsUserDetails() {
    await this.openFirstUserForEdit();
    await expect(this.firstNameInput).toHaveValue(assertionPatterns.userManagement.firstNameValue, { timeout: 1000 });
    await expect(this.lastNameInput).toHaveValue(assertionPatterns.userManagement.firstNameValue, { timeout: 1000 });
  }

  async expectEditFormRoleSelectionIsAvailable() {
    await this.openFirstUserForEdit();
    await expect(this.roleFallbackSelect).toBeVisible({ timeout: 1000 });
  }

  async expectRequiredUpdateValidation() {
    await this.openFirstUserForEdit();
    await this.firstNameInput.fill('');
    await this.saveUserForm();
    await this.expectValidationErrors();
  }

  private async fillBasicInfo(data: any) {
    await this.firstNameInput.fill(data.firstName);
    await this.lastNameInput.fill(data.lastName);
    await this.emailInput.fill(data.email);
    await expect(this.phoneInput).toBeVisible({ timeout: 1000 });
    await this.phoneInput.fill(data.phoneNumber || '705515476');
  }

  private async fillIdentification(data: any) {
    await this.selectOption(
      this.countryCodeSelect, /tanzania/i, 'Country Code', /select country code/i, false
    );

    await this.identificationNumberInput.fill(
      data.identificationNumber || `ID${Date.now()}`
    );

    await this.companyIdentificationNumberInput.fill(
      data.companyIdentificationNumber || `CO${Date.now()}`
    );

    await this.selectOptional(
      this.identificationTypeSelect,
      'Identification Type',
      /select identification type/i,
      data.identificationTypeName,
    );
  }

  private async fillAssignments(data: any) {
    await this.selectOptional(this.branchSelect, 'Branches', /select branches/i, data.branchName);
    await this.selectOptional(this.departmentSelect, 'Departments', /select departments/i, data.departmentName);
    await this.selectOptional(this.roleSelect, 'Roles', /select roles/i, data.roleName);
  }

  async getRowCount(): Promise<number> {
    return this.rows.count();
  }

  async getVisibleRowTexts(): Promise<string[]> {
    const count = await this.rows.count();
    const texts: string[] = [];

    for (let i = 0; i < count; i++) {
      const row = this.rows.nth(i);
      if (!await row.isVisible()) continue;
      const text = (await row.innerText()).trim();
      if (!text || /no data/i.test(text)) continue;
      texts.push(text);
    }

    return texts;
  }

  async getFirstRowEmail(): Promise<string | null> {
    const text = await this.rows.first().innerText();
    const match = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    return match?.[0] || null;
  }

  private async getFirstDataRow(): Promise<Locator | null> {
    const count = await this.rows.count();

    for (let i = 0; i < count; i++) {
      const row = this.rows.nth(i);
      if (!await row.isVisible()) continue;

      const text = (await row.innerText()).trim();
      if (!text || /no data|email phone|actions/i.test(text)) continue;

      return row;
    }

    return null;
  }

  async deactivateAndReactivateFirstActiveUser() {
    const activeRow = await this.getFirstRowByStatus('Active');
    expect(activeRow, assertionText.userManagement.activeUserAvailable).toBeTruthy();

    const rowKey = await this.getRowKey(activeRow!);
    await this.toggleUserStatusFromRow(activeRow!, /deactivate|confirm|yes|ok/i);
    await this.goToInactiveUsersTab();
    await this.search(rowKey);
    await this.expectUserStatus(rowKey, 'Inactive');

    const inactiveRow = this.rowByKey(rowKey);
    await expect(inactiveRow, assertionText.userManagement.inactiveUserAvailable).toBeVisible({ timeout: 1000 });

    await this.toggleUserStatusFromRow(inactiveRow, /activate|confirm|yes|ok/i);
    await this.goToActiveUsersTab();
    await this.search(rowKey);
    await this.expectUserStatus(rowKey, 'Active');
  }

  async deactivateFirstActiveUserAndExpectInactiveUsersTab() {
    const activeRow = await this.getFirstRowByStatus('Active');
    expect(activeRow, assertionText.userManagement.activeUserAvailable).toBeTruthy();

    const rowKey = await this.getRowKey(activeRow!);
    await this.toggleUserStatusFromRow(activeRow!, /deactivate|confirm|yes|ok/i);

    await this.goToInactiveUsersTab();
    await this.search(rowKey);
    const inactiveRow = this.rowByKey(rowKey);
    await expect(
      inactiveRow,
      assertionText.userManagement.deactivatedUserAppearsInInactiveTab(rowKey),
    ).toBeVisible({ timeout: 1000 });
    await expect(inactiveRow).toContainText(assertionPatterns.userManagement.inactive, { timeout: 1000 });

    await this.toggleUserStatusFromRow(inactiveRow, /activate|confirm|yes|ok/i);
    await this.goToActiveUsersTab();
    await this.search(rowKey);
    await this.expectUserStatus(rowKey, 'Active');
  }

  private async goToActiveUsersTab() {
    const activeTab = this.activeUsersTab;
    await expect(activeTab, assertionText.userManagement.activeUsersTabVisible).toBeVisible({ timeout: 1000 });
    await activeTab.click();
    await this.page.waitForLoadState('networkidle');
    await expect(activeTab).toHaveAttribute('aria-selected', 'true', { timeout: 1000 });
  }

  private async goToInactiveUsersTab() {
    const inactiveTab = this.inactiveUsersTab;
    await expect(inactiveTab, assertionText.userManagement.inactiveUsersTabVisible).toBeVisible({ timeout: 1000 });
    await inactiveTab.click();
    await this.page.waitForLoadState('networkidle');
    await expect(inactiveTab).toHaveAttribute('aria-selected', 'true', { timeout: 1000 });
  }

  private async getFirstRowByStatus(status: 'Active' | 'Inactive'): Promise<Locator | null> {
    const count = await this.rows.count();
    for (let i = 0; i < count; i++) {
      const row  = this.rows.nth(i);
      if (!await row.isVisible()) continue;
      const text = await row.innerText();
      if (/no data/i.test(text)) continue;
      if (this.rowHasStatus(text, status)) return row;
    }
    return null;
  }

  private rowByKey(rowKey: string): Locator {
    return this.rows.filter({ hasText: rowKey }).first();
  }

  private async getRowKey(row: Locator): Promise<string> {
    const text  = await row.innerText();
    const email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0];
    if (email) return email;

    const phone = text.match(/\+255\d{9}/)?.[0];
    if (phone) return phone;

    return text.split(/\s+/).slice(0, 4).join(' ');
  }

  private rowHasStatus(rowText: string, status: 'Active' | 'Inactive'): boolean {
    if (status === 'Inactive') return /(^|\s|•)Inactive(\s|$)/i.test(rowText);
    return /(^|\s|•)Active(\s|$)/i.test(rowText) && !/(^|\s|•)Inactive(\s|$)/i.test(rowText);
  }

  private async toggleUserStatusFromRow(row: Locator, confirmButtonName: RegExp) {
    await this.openRowActionMenu(row);

    const switchControl = this.statusSwitch;
    await expect(switchControl, assertionText.userManagement.statusSwitchVisible).toBeVisible({ timeout: 1000 });
    await switchControl.click();

    await this.confirmStatusChange(confirmButtonName);
    await this.page.waitForLoadState('networkidle');
  }

  private async confirmStatusChange(confirmButtonName: RegExp) {
    const confirmButton = this.confirmButton(confirmButtonName);
    if (await confirmButton.isVisible({ timeout: 1000 })) {
      await confirmButton.click();
      return;
    }
    await this.page.keyboard.press('Enter');
  }

  private async openRowActionMenu(row: Locator) {
    await row.scrollIntoViewIfNeeded();

    const actionButton = row.getByRole('button').last();
    await expect(actionButton, assertionText.userManagement.rowActionMenuButtonVisible).toBeVisible({ timeout: 1000 });
    await actionButton.click();
  }

  private async expectUserStatus(rowKey: string, status: 'Active' | 'Inactive') {
    const row = this.rowByKey(rowKey);
    await expect(row, `row ${rowKey} should still be visible after status change`).toBeVisible({ timeout: 1000 });
    await expect(row, `row ${rowKey} should show ${status}`).toContainText(new RegExp(status, 'i'), { timeout: 1000 });
  }

  async expectValidationErrors() {
    await expect(this.requiredErrorMessages.first()).toBeVisible();
  }
}
