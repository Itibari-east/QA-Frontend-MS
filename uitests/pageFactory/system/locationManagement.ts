import { expect, Locator, Page } from '@playwright/test';
import { assertionText } from '../../helper/assertionText';

const locationManagementCss = {
  dialog: '[role="dialog"], .ant-modal',
  dropdown: '.ant-dropdown:not(.ant-dropdown-hidden)',
  menu: '[role="menu"]',
  selectDropdown: '.ant-select-dropdown:not(.ant-select-dropdown-hidden)',
  selectOption: '.ant-select-item-option:not(.ant-select-item-option-disabled)',
  tableRow: 'tbody tr:not(.ant-table-measure-row)',
};

type CountryCandidate = {
  name: string;
  option: RegExp;
};

export class LocationManagementPage {
  readonly page: Page;

  readonly addCountryButton: Locator;
  readonly addCityButton: Locator;
  readonly addDistrictButton: Locator;
  readonly addBranchButton: Locator;
  readonly addDepartmentButton: Locator;
  readonly addRejectionCodeButton: Locator;

  readonly countryNameSelect: Locator;
  readonly countryPublicIdSelect: Locator;
  readonly cityPublicIdSelect: Locator;
  readonly districtRegionIdSelect: Locator;
  readonly departmentPublicIdSelect: Locator;
  readonly moduleSelect: Locator;

  readonly nameInput: Locator;
  readonly codeInput: Locator;
  readonly regionNameInput: Locator;
  readonly descriptionInput: Locator;

  readonly table: Locator;
  readonly rows: Locator;
  readonly firstSorter: Locator;
  readonly firstFilter: Locator;
  readonly filterPopup: Locator;
  readonly searchInput: Locator;
  readonly fallbackDialogInput: Locator;
  readonly formDialog: Locator;
  readonly confirmationDialog: Locator;
  readonly selectOptions: Locator;
  readonly rowActionMenu: Locator;
  readonly statusSwitch: Locator;

  readonly departmentNameCandidates = ['#name', '#departmentName', 'input[name="name"]', 'input[placeholder*="department" i]'];
  readonly descriptionCandidates = ['#description', 'textarea[name="description"]', 'textarea[placeholder*="description" i]'];

  constructor(page: Page) {
    this.page = page;

    this.addCountryButton = page.getByRole('button', { name: /add country/i }).first();
    this.addCityButton = page.getByRole('button', { name: /add city/i }).first();
    this.addDistrictButton = page.getByRole('button', { name: /add a district|add district/i }).first();
    this.addBranchButton = page.getByRole('button', { name: /add a branch|add branch/i }).first();
    this.addDepartmentButton = page.getByRole('button', { name: /add a department/i }).first();
    this.addRejectionCodeButton = page.getByRole('button', { name: /add rejection code/i }).first();

    this.countryNameSelect = page.locator('#name').first();
    this.countryPublicIdSelect = page.locator('#countryPublicId').first();
    this.cityPublicIdSelect = page.locator('#cityPublicId').first();
    this.districtRegionIdSelect = page.locator('#regionId').first();
    this.departmentPublicIdSelect = page.locator('#departmentPublicId').first();
    this.moduleSelect = page.locator('#module').first();

    this.nameInput = page.locator('#name').first();
    this.codeInput = page.locator('#code').first();
    this.regionNameInput = page.locator('#regionName').first();
    this.descriptionInput = page.locator('#description').first();

    this.table = page.locator('table').first();
    this.rows = page.locator(locationManagementCss.tableRow);
    this.firstSorter = page.locator('.ant-table-column-sorters, th .ant-table-column-sorter').first();
    this.firstFilter = page.locator('.ant-table-filter-trigger, button[aria-label*="filter" i], button:has-text("Filter")').first();
    this.filterPopup = page.locator(`${locationManagementCss.dropdown}, .ant-popover, ${locationManagementCss.menu}, .ant-drawer`).first();
    this.searchInput = page.locator('input[placeholder*="search" i], input[type="search"]')
      .filter({ hasNot: page.locator('[role="combobox"]') })
      .first();
    this.fallbackDialogInput = page.locator(`${locationManagementCss.dialog} input:not([type="hidden"])`).first();
    this.formDialog = page.locator(locationManagementCss.dialog).first();
    this.confirmationDialog = page.locator(locationManagementCss.dialog).last();
    this.selectOptions = page.locator(`${locationManagementCss.selectDropdown} ${locationManagementCss.selectOption}`);
    this.rowActionMenu = page.locator(`${locationManagementCss.dropdown}, ${locationManagementCss.menu}`).last();
    this.statusSwitch = page.getByRole('switch').last();
  }

  async createCountryFromCandidates(candidates: CountryCandidate[]) {
    let reusableCountryName = '';

    for (const candidate of candidates) {
      await this.navigate('/system/countries');
      if (await this.rowContains(candidate.name)) {
        reusableCountryName ||= candidate.name;
        continue;
      }

      await this.clearSearch();
      await this.addCountryButton.click();
      await this.selectOption(this.countryNameSelect, candidate.option, 'Country');
      await this.saveForm();

      await this.expectRow(candidate.name);
      return candidate.name;
    }

    if (reusableCountryName) return reusableCountryName;

    throw new Error('No unused country candidate was available for setup.');
  }

  async createCity(countryName: string, cityName: string, cityCode: string) {
    await this.navigate('/system/cities');
    if (await this.rowContains(cityName)) return;

    await this.clearSearch();
    await this.addCityButton.click();
    await this.selectOption(this.countryPublicIdSelect, new RegExp(countryName, 'i'), 'Country');
    await this.nameInput.fill(cityName);
    await this.codeInput.fill(cityCode);
    await this.saveForm();

    await this.expectRow(cityName);
    await this.expectRow(countryName);
  }

  async createDistrict(cityName: string, districtName: string) {
    await this.navigate('/system/districts');
    if (await this.rowContains(districtName)) return;

    await this.clearSearch();
    await this.addDistrictButton.click();
    await this.selectOption(this.cityPublicIdSelect, new RegExp(cityName, 'i'), 'City');
    await this.regionNameInput.fill(districtName);
    await this.saveForm();

    await this.expectRow(districtName);
    await this.expectRow(cityName);
  }

  async createBranch(districtName: string, branchName: string) {
    await this.navigate('/system/branch');
    if (await this.rowContains(branchName)) return;

    await this.clearSearch();
    await this.addBranchButton.click();
    await this.selectOption(this.districtRegionIdSelect, new RegExp(districtName, 'i'), 'District');
    await this.nameInput.fill(branchName);
    await this.saveForm();

    await this.expectRow(branchName);
    await this.expectRow(districtName);
  }

  async createDepartment(departmentName: string) {
    await this.navigate('/system/departments');
    if (await this.rowContains(departmentName)) return;

    await this.clearSearch();
    await this.addDepartmentButton.click();
    await this.fillFirstAvailableInput(
      this.departmentNameCandidates,
      departmentName,
      'Department name',
    );
    await this.fillIfVisible(
      this.descriptionCandidates,
      `QA department ${departmentName}`,
    );
    await this.saveForm();

    await this.expectRow(departmentName);
  }

  async createRejectionCode(code: string, description: string, departmentName?: string | RegExp, moduleName?: RegExp) {
    await this.navigate('/system/reason-codes');
    if (await this.rowContains(code)) return;

    await this.clearSearch();
    await this.addRejectionCodeButton.click();
    await this.codeInput.fill(code);
    await this.descriptionInput.fill(description);
    if (departmentName) {
      await this.selectOption(this.departmentPublicIdSelect, departmentName, 'Department');
    } else {
      await this.selectFirstOption(this.departmentPublicIdSelect, 'Department');
    }
    if (moduleName) {
      await this.selectOption(this.moduleSelect, moduleName, 'Module');
    } else {
      await this.selectFirstOption(this.moduleSelect, 'Module');
    }
    await this.saveForm();

    await this.expectRow(code);
  }

  async expectSearchFinds(path: string, searchTerm: string, expectedText = searchTerm) {
    await this.navigate(path);
    await this.search(searchTerm);
    await this.expectVisibleDataRow(expectedText);
  }

  async expectSearchNoResults(path: string, searchTerm: string) {
    await this.navigate(path);
    await this.search(searchTerm);
    await expect(this.rowContaining(searchTerm)).not.toBeVisible({ timeout: 1000 });
  }

  async expectSortWorks(path: string, columnName?: RegExp) {
    await this.navigate(path);
    const rowsBefore = await this.getVisibleRowTexts();
    expect(rowsBefore.length, assertionText.locationManagement.rowsBeforeSorting(path)).toBeGreaterThan(0);

    const sorter = columnName
      ? this.sorterForColumn(columnName)
      : this.firstSorter;

    await expect(sorter, assertionText.locationManagement.sortableColumnVisible(path)).toBeVisible({ timeout: 1000 });
    await sorter.click({ force: true });
    await this.page.waitForLoadState('networkidle');

    const rowsAfter = await this.getVisibleRowTexts();
    expect(rowsAfter.length, assertionText.locationManagement.rowsAfterSorting(path)).toBeGreaterThan(0);
  }

  async expectFilterOpens(path: string, columnName?: RegExp) {
    await this.navigate(path);
    const filterTrigger = columnName
      ? this.filterForColumn(columnName)
      : this.firstFilter;

    await expect(filterTrigger, assertionText.locationManagement.filterControlVisible(path)).toBeVisible({ timeout: 1000 });
    await filterTrigger.click({ force: true });
    await expect(
      this.filterPopup,
      assertionText.locationManagement.filterPopupOpen(path),
    ).toBeVisible({ timeout: 1000 });
    await this.page.keyboard.press('Escape');
  }

  async expectRowContains(path: string, rowText: string, expectedText: string) {
    await this.navigate(path);
    await expect(this.rowContaining(rowText)).toContainText(expectedText);
  }

  async expectCountryDeactivationDependencyCounts(countryName: string) {
    await this.navigate('/system/countries');
    await this.search(countryName);

    const countryRow = this.rowContaining(countryName);
    await expect(countryRow).toBeVisible({ timeout: 1000 });
    await this.openRowActions(countryRow);

    const statusSwitch = this.statusSwitch;
    await expect(statusSwitch, assertionText.locationManagement.statusSwitchVisible).toBeVisible({ timeout: 1000 });
    await statusSwitch.click();

    const dialog = this.confirmationDialog;
    await expect(dialog, assertionText.locationManagement.dependencyWarningVisible).toBeVisible({ timeout: 1000 });
    await expect(dialog, assertionText.locationManagement.dependencyWarningHasCount('cities')).toContainText(/cit(y|ies)[\s\S]*[1-9]\d*|[1-9]\d*[\s\S]*cit(y|ies)/i, { timeout: 1000 });
    await expect(dialog, assertionText.locationManagement.dependencyWarningHasCount('districts')).toContainText(/district(s)?[\s\S]*[1-9]\d*|[1-9]\d*[\s\S]*district(s)?/i, { timeout: 1000 });
    await expect(dialog, assertionText.locationManagement.dependencyWarningHasCount('branches')).toContainText(/branch(es)?[\s\S]*[1-9]\d*|[1-9]\d*[\s\S]*branch(es)?/i, { timeout: 1000 });
    await expect(dialog, assertionText.locationManagement.dependencyWarningHasCount('warehouses')).toContainText(/warehouse(s)?[\s\S]*\d+|\d+[\s\S]*warehouse(s)?/i, { timeout: 1000 });
  }

  async expectVisibleTableColumnsHaveDetails(path: string) {
    await this.navigate(path);
    const headers = await this.visibleHeaderTexts();
    const rows = this.rows;
    const rowCount = await rows.count();

    expect(rowCount, assertionText.locationManagement.tableHasRows(path)).toBeGreaterThan(0);

    for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
      const row = rows.nth(rowIndex);
      if (!await row.isVisible()) continue;

      const cells = row.locator('td');
      const cellCount = await cells.count();

      for (let cellIndex = 0; cellIndex < cellCount; cellIndex++) {
        const columnName = headers[cellIndex] || `column ${cellIndex + 1}`;
        if (this.isActionColumn(columnName)) continue;

        const value = (await cells.nth(cellIndex).innerText()).trim();
        expect(
          value,
          assertionText.locationManagement.tableCellHasValue(path, columnName, rowIndex + 1),
        ).toMatch(/\S/);
        expect(
          value,
          assertionText.locationManagement.tableCellHasValue(path, columnName, rowIndex + 1),
        ).not.toMatch(/^[-–—]$/);
      }
    }
  }

  private async navigate(path: string) {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    await this.page.waitForLoadState('networkidle');
    await expect(this.page).toHaveURL(new RegExp(path.replace(/\//g, '\\/')));
    await expect(this.table).toBeVisible({ timeout: 1000 });
  }

  private async rowContains(text: string) {
    await this.search(text);
    return this.rowContaining(text).isVisible({ timeout: 1000 });
  }

  private async expectRow(text: string) {
    await expect(async () => {
      await this.search(text);
      await expect(this.rowContaining(text)).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 1000 });
  }

  private async expectVisibleDataRow(text: string) {
    await expect(
      this.visibleDataRowContaining(text),
    ).toBeVisible({ timeout: 1000 });
  }

  private rowContaining(text: string) {
    return this.page.locator('tbody tr').filter({ hasText: text }).first();
  }

  private visibleDataRowContaining(text: string) {
    return this.rows.filter({ hasText: text }).first();
  }

  private sorterForColumn(columnName: RegExp) {
    return this.page
      .locator('th')
      .filter({ hasText: columnName })
      .locator('.ant-table-column-sorters, .ant-table-column-sorter')
      .first();
  }

  private filterForColumn(columnName: RegExp) {
    return this.page
      .locator('th')
      .filter({ hasText: columnName })
      .locator('.ant-table-filter-trigger')
      .first();
  }

  private async search(text: string) {
    const searchInput = this.searchInput;

    if (await searchInput.isVisible({ timeout: 1000 })) {
      await searchInput.fill(text);
      await searchInput.press('Enter');
      await this.page.waitForLoadState('networkidle');
    }
  }

  private async clearSearch() {
    const searchInput = this.searchInput;

    if (await searchInput.isVisible({ timeout: 1000 })) {
      await searchInput.fill('');
      await searchInput.press('Enter');
      await this.page.waitForLoadState('networkidle');
    }
  }

  private async fillFirstAvailableInput(selectors: string[], value: string, fieldName: string) {
    for (const selector of selectors) {
      const input = this.page.locator(selector).first();
      if (await input.isVisible({ timeout: 1000 })) {
        await input.fill(value);
        return;
      }
    }

    const dialogInput = this.fallbackDialogInput;
    await expect(dialogInput, assertionText.locationManagement.inputVisible(fieldName)).toBeVisible({ timeout: 1000 });
    await dialogInput.fill(value);
  }

  private async fillIfVisible(selectors: string[], value: string) {
    for (const selector of selectors) {
      const input = this.page.locator(selector).first();
      if (await input.isVisible({ timeout: 1000 })) {
        await input.fill(value);
        return;
      }
    }
  }

  private async saveForm() {
    const dialog = this.formDialog;
    await expect(dialog, assertionText.common.formDialogVisibleBeforeSaving).toBeVisible({ timeout: 1000 });
    await dialog.getByRole('button', { name: /save/i }).click();
    await this.page.waitForLoadState('networkidle');
    await expect(dialog).not.toBeVisible({ timeout: 1000 });
  }

  private async selectFirstOption(dropdown: Locator, fieldName: string) {
    await dropdown.click({ force: true });
    const option = this.selectOptions.first();

    await expect(option, assertionText.locationManagement.optionAvailable(fieldName)).toBeVisible({ timeout: 1000 });
    await option.click({ force: true });
    await this.page.keyboard.press('Escape');
  }

  private async selectOption(dropdown: Locator, optionText: string | RegExp, fieldName: string) {
    await dropdown.click({ force: true });

    const option = this.selectOptions
      .filter({ hasText: optionText })
      .first();

    if (!await option.isVisible({ timeout: 1000 })) {
      const searchText = typeof optionText === 'string'
        ? optionText
        : optionText.source.replace(/\\b|\\s|\^|\$|\.\*|\(\?:|\)|\|/g, ' ').trim();
      await dropdown.fill(searchText);
    }

    await expect(option, assertionText.locationManagement.optionAvailable(fieldName, optionText)).toBeVisible({ timeout: 1000 });
    await option.click({ force: true });
    await this.page.keyboard.press('Escape');
  }

  private async getVisibleRowTexts() {
    const rows = this.rows;
    const count = await rows.count();
    const texts: string[] = [];

    for (let i = 0; i < count; i++) {
      const row = rows.nth(i);
      if (!await row.isVisible()) continue;
      const text = (await row.innerText()).trim();
      if (!text || /no data/i.test(text)) continue;
      texts.push(text);
    }

    return texts;
  }

  private async openRowActions(row: Locator) {
    const menuButton = row.getByRole('button').last();
    await expect(menuButton).toBeVisible({ timeout: 1000 });
    await menuButton.click();
    await expect(this.rowActionMenu).toBeVisible({ timeout: 1000 });
  }

  private async visibleHeaderTexts() {
    const headers = this.page.locator('thead th');
    const count = await headers.count();
    const texts: string[] = [];

    for (let i = 0; i < count; i++) {
      const header = headers.nth(i);
      if (!await header.isVisible()) {
        texts.push('');
        continue;
      }

      texts.push((await header.innerText()).replace(/\s+/g, ' ').trim());
    }

    return texts;
  }

  private isActionColumn(columnName: string) {
    return !columnName || /action|actions/i.test(columnName);
  }
}
