import { expect, Locator, Page } from '@playwright/test';
import { assertionText } from '../../helper/assertionText';

const bankCss = {
  dialog: '[role="dialog"], .ant-modal',
  dropdown: '.ant-dropdown:not(.ant-dropdown-hidden)',
  selectDropdown: '.ant-select-dropdown:not(.ant-select-dropdown-hidden)',
  selectOption: '.ant-select-item-option:not(.ant-select-item-option-disabled)',
  tableRow: 'tbody tr:not(.ant-table-measure-row)',
};

export type BankData = {
  name: string;
  country?: string | RegExp;
  code: string;
  swiftCode: string;
};

export class AccountingBanksPage {
  readonly page: Page;

  readonly pageBody: Locator;
  readonly heading: Locator;
  readonly addBankButton: Locator;
  readonly table: Locator;
  readonly rows: Locator;
  readonly searchInput: Locator;
  readonly searchIcon: Locator;
  readonly dialog: Locator;
  readonly visibleDropdown: Locator;
  readonly selectOptions: Locator;

  readonly bankNameInput: Locator;
  readonly countrySelect: Locator;
  readonly bankCodeInput: Locator;
  readonly swiftCodeInput: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;

  readonly viewMenuItem: Locator;
  readonly editMenuItem: Locator;
  readonly branchSelect: Locator;
  readonly branchNameInput: Locator;
  readonly branchCodeInput: Locator;
  readonly citySelect: Locator;
  readonly saveBranchButton: Locator;
  readonly submitButton: Locator;
  readonly backButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.pageBody = page.locator('body');
    this.heading = page.getByText(/bank setup|banks/i).first();
    this.addBankButton = page.getByRole('button', { name: /add bank/i }).first();
    this.table = page.locator('table:visible').first();
    this.rows = this.table.locator(bankCss.tableRow);
    this.searchInput = page.getByPlaceholder(/search by code|search/i).first();
    this.searchIcon = page.getByRole('img', { name: /^search$/i }).first();
    this.dialog = page.locator(bankCss.dialog).first();
    this.visibleDropdown = page.locator(bankCss.dropdown).last();
    this.selectOptions = page.locator(`${bankCss.selectDropdown} ${bankCss.selectOption}`);

    this.bankNameInput = page.getByPlaceholder(/^Bank Name$/i).first();
    this.countrySelect = page.getByRole('combobox', { name: /select country|country/i }).first();
    this.bankCodeInput = page.getByPlaceholder(/^Bank Code$/i).first();
    this.swiftCodeInput = page.getByPlaceholder(/swift code/i).first();
    this.saveButton = page.getByRole('button', { name: /save/i }).last();
    this.cancelButton = page.getByRole('button', { name: /cancel/i }).last();

    this.viewMenuItem = page.getByText(/^View$/i).last();
    this.editMenuItem = page.getByText(/^Edit$/i).last();
    this.branchSelect = page.getByRole('combobox').last();
    this.branchNameInput = page.getByPlaceholder(/^Branch Name$/i).first();
    this.branchCodeInput = page.getByPlaceholder(/^Code$/i).first();
    this.citySelect = page.getByRole('combobox', { name: /city/i }).first();
    this.saveBranchButton = page.getByRole('button', { name: /save branch/i }).first();
    this.submitButton = page.getByRole('button', { name: /^submit$/i }).first();
    this.backButton = page.getByRole('button', { name: /^back$/i }).first();
  }

  async navigate() {
    await this.page.goto('/accounting/bank-reconciliation', { waitUntil: 'domcontentloaded' });
    await this.page.waitForLoadState('networkidle');
    await expect(this.page).toHaveURL(/\/accounting\/bank-reconciliation/);
    await expect(this.heading).toBeVisible({ timeout: 1000 });
    await expect(this.table).toBeVisible({ timeout: 1000 });
  }

  async createBank(bank: BankData) {
    await this.openAddBankForm();
    await this.fillBankForm(bank);
    await this.saveForm();
    await this.expectBankVisible(bank);
  }

  async expectViewBankDetails(bank: BankData) {
    await this.openRowAction(bank, this.viewMenuItem);
    await this.expectActionDidNotOpen404('View bank');
    await expect(this.page.getByText(bank.name).first()).toBeVisible({ timeout: 1000 });
    await expect(this.page.getByText(bank.swiftCode).first()).toBeVisible({ timeout: 1000 });
  }

  async expectEditFormPrefillsBankDetails(bank: BankData) {
    await this.navigate();
    await this.openRowAction(bank, this.editMenuItem);
    await expect(this.bankNameInput, assertionText.banks.bankNamePrefilled).toHaveValue(bank.name, { timeout: 1000 });
    await expect(this.bankCodeInput, assertionText.banks.bankCodePrefilled).toHaveValue(bank.code, { timeout: 1000 });
    await expect(this.swiftCodeInput, assertionText.banks.swiftCodePrefilled).toHaveValue(bank.swiftCode, { timeout: 1000 });
    await this.cancelButton.click();
  }

  async mapFirstBranchToBank(bank: BankData) {
    await this.navigate();
    await this.search(bank.code);

    const row = this.rowContaining(bank.name);
    await expect(row, assertionText.banks.bankRowVisible(bank.name)).toBeVisible({ timeout: 1000 });

    const branchCountBefore = await this.branchCount(row);
    await row.getByText(/^Add Branches$/i).click();
    await this.page.waitForLoadState('networkidle');
    await this.expectActionDidNotOpen404('Add Branches');
    await expect(this.branchNameInput, assertionText.banks.branchMappingDialogVisible).toBeVisible({ timeout: 1000 });

    const branchRunId = Date.now().toString().slice(-6);
    const branchName = `${bank.name} Branch ${branchRunId}`;
    const branchCode = `BR${branchRunId}`;
    await this.branchNameInput.fill(branchName);
    await this.branchCodeInput.fill(branchCode);
    await this.selectOption(this.citySelect, /dar/i, 'City');
    await this.saveBranchButton.click();
    await expect(this.rowContaining(branchName)).toBeVisible({ timeout: 1000 });
    await this.submitButton.click();
    await this.page.waitForLoadState('networkidle');

    await this.navigate();
    await this.search(bank.code);
    const updatedRow = this.rowContaining(bank.name);
    await expect(updatedRow, assertionText.banks.bankRowVisible(bank.name)).toBeVisible({ timeout: 1000 });
    const branchCountAfter = await this.branchCount(updatedRow);
    expect(branchCountAfter, assertionText.banks.branchMappedToBank(bank.name)).toBeGreaterThan(branchCountBefore);
    await expect(updatedRow).toContainText(/branch/i, { timeout: 1000 });
  }

  async openAddBankForm() {
    await this.addBankButton.click();
    await expect(this.dialog).toBeVisible({ timeout: 1000 });
    await expect(this.bankNameInput).toBeVisible({ timeout: 1000 });
  }

  async fillBankForm(bank: BankData) {
    await this.bankNameInput.fill(bank.name);
    if (bank.country) {
      await this.selectOption(this.countrySelect, bank.country, 'Country');
    } else {
      await this.selectFirstOption(this.countrySelect, 'Country');
    }
    await this.bankCodeInput.fill(bank.code);
    await this.swiftCodeInput.fill(bank.swiftCode);
  }

  async saveForm() {
    await this.saveButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async search(value: string) {
    await expect(this.searchInput).toBeVisible({ timeout: 1000 });
    await this.searchInput.fill(value);
    await this.searchInput.press('Enter');
    await this.searchIcon.click();
    await this.page.waitForLoadState('networkidle');
  }

  async expectBankVisible(bank: BankData) {
    await this.search(bank.code);
    await expect(
      this.rowContaining(bank.name),
      assertionText.banks.bankRowVisible(bank.name),
    ).toBeVisible({ timeout: 1000 });
  }

  async openRowAction(bank: BankData, menuItem: Locator) {
    await this.search(bank.code);

    const row = this.rowContaining(bank.name);
    await expect(row, assertionText.banks.bankRowVisible(bank.name)).toBeVisible({ timeout: 1000 });
    await row.getByRole('button').last().click();
    await expect(this.visibleDropdown).toBeVisible({ timeout: 1000 });
    await expect(menuItem).toBeVisible({ timeout: 1000 });
    await menuItem.click();
    await this.page.waitForLoadState('networkidle');
  }

  rowContaining(text: string) {
    return this.rows.filter({ hasText: text }).first();
  }

  async selectOption(dropdown: Locator, optionText: string | RegExp, fieldName: string) {
    await dropdown.click({ force: true });
    const option = this.selectOptions.filter({ hasText: optionText }).first();
    const searchValue = typeof optionText === 'string'
      ? optionText
      : optionText.source.replace(/\\b|\\s|\^|\$|\.\*|\(\?:|\)|\|/g, ' ').trim();

    await dropdown.fill(searchValue);
    await expect(option, assertionText.banks.dropdownOptionAvailable(fieldName)).toBeVisible({ timeout: 1000 });
    await option.click({ force: true });
    await this.page.keyboard.press('Escape');
  }

  async selectFirstOption(dropdown: Locator, fieldName: string) {
    await dropdown.click({ force: true });
    const option = this.selectOptions.first();
    await expect(option, assertionText.banks.dropdownOptionAvailable(fieldName)).toBeVisible({ timeout: 1000 });
    await option.click({ force: true });
    await this.page.keyboard.press('Escape');
  }

  async branchCount(row: Locator) {
    const rowText = await row.innerText();
    const count = rowText.match(/\b(\d+)\s+Branch(?:es)?\b/i)?.[1];
    expect(count, assertionText.banks.branchCountVisible).toBeTruthy();
    return Number(count);
  }

  async expectActionDidNotOpen404(actionName: string) {
    await expect(
      this.pageBody,
      assertionText.banks.actionShouldNotOpen404(actionName),
    ).not.toContainText(/sorry, the page you visited does not exist|^404$/i, { timeout: 1000 });
  }
}
