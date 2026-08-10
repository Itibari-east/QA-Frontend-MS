import test from '../helper/baseTest';
import type { BankData } from '../pageFactory/accounting/banks';

const existingBankWithCityData: BankData = {
  name: 'CRDB Bank',
  code: 'CRDB',
  swiftCode: 'SDTG67XXX',
};

function bankData(): BankData {
  const runId = `${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 90 + 10)}`;

  return {
    name: `QA Bank ${runId}`,
    country: /tanzania/i,
    code: `QB${runId}`,
    swiftCode: `QABK${runId}`,
  };
}

test.describe('Accounting Banks - core bank flows', { tag: '@banks' }, () => {
  test.beforeEach(async ({ accountingBanksPage }) => {
    await accountingBanksPage.navigate();
  });

  test('adds a bank', async ({ accountingBanksPage }) => {
    const bank = bankData();
    await accountingBanksPage.createBank(bank);
  });

  test('views bank details', async ({ accountingBanksPage }) => {
    await accountingBanksPage.expectViewBankDetails(existingBankWithCityData);
  });

  test('opens edit with bank details prefilled', async ({ accountingBanksPage }) => {
    await accountingBanksPage.expectEditFormPrefillsBankDetails(existingBankWithCityData);
  });

  test('maps a branch to the bank', async ({ accountingBanksPage }) => {
    await accountingBanksPage.mapFirstBranchToBank(existingBankWithCityData);
  });
});
