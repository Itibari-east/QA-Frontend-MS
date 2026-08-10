import { test as baseTest } from '@playwright/test';
import { _common } from './common';
import { _loginPage } from '../pageFactory/auth/login';
import { UserManagementPage } from '../pageFactory/system/userManagement';
import { RolesAndPermissionsPage } from '../pageFactory/system/rolesPermissions';
import { LocationManagementPage } from '../pageFactory/system/locationManagement';
import { AccountingBanksPage } from '../pageFactory/accounting/banks';
import { GeofencingPage } from '../pageFactory/geofencing/geofencing';

const test = baseTest.extend<{
  common: _common;
  loginPage: _loginPage;
  userManagementPage: UserManagementPage;
  rolesAndPermissionsPage: RolesAndPermissionsPage;
  locationManagementPage: LocationManagementPage;
  accountingBanksPage: AccountingBanksPage;
  geofencingPage: GeofencingPage;
}>({
  common: async ({ page, context, baseURL }, use) => {
    await use(new _common(page, context, baseURL));
  },
  loginPage: async ({ page }, use) => {
    await use(new _loginPage(page));
  },
  userManagementPage: async ({ page }, use) => {
    await use(new UserManagementPage(page));
  },
  rolesAndPermissionsPage: async ({ page }, use) => {
    await use(new RolesAndPermissionsPage(page));
  },
  locationManagementPage: async ({ page }, use) => {
    await use(new LocationManagementPage(page));
  },
  accountingBanksPage: async ({ page }, use) => {
    await use(new AccountingBanksPage(page));
  },
  geofencingPage: async ({ page }, use) => {
    await use(new GeofencingPage(page));
  },
});

export default test;
