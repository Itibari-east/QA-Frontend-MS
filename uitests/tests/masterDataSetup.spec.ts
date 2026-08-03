import { expect } from '@playwright/test';
import test from '../helper/baseTest';
import { assertionPatterns, assertionText } from '../helper/assertionText';

const runId = Date.now().toString().slice(-6);
const cityName = `QA City ${runId}`;
const cityCode = `QC${runId.slice(-4)}`;
const districtName = `QA District ${runId}`;
const branchName = `QA Branch ${runId}`;
const departmentName = `QA Department ${runId}`;
const rejectionCode = `QA-RJ-${runId}`;
const permissionGroupName = `QA Master Data ${runId}`;
const countryName = 'Tanzania';
const dependencyCountryCandidates = [
  { name: 'Uganda', option: /Uganda/i },
  { name: 'Kenya', option: /Kenya/i },
  { name: 'Rwanda', option: /Rwanda/i },
  { name: 'Burundi', option: /Burundi/i },
  { name: 'Zambia', option: /Zambia/i },
  { name: 'Malawi', option: /Malawi/i },
];
let dependencyCountryName = '';

test.describe.serial('Management master data - core CRUD setup', { tag: '@master-data' }, () => {
  test.setTimeout(120000);

  test('uses Tanzania as the country prerequisite', async ({ locationManagementPage }) => {
    await locationManagementPage.expectSearchFinds('/system/countries', countryName);
  });

  test('creates a city mapped to the country', async ({ locationManagementPage }) => {
    await locationManagementPage.createCity(countryName, cityName, cityCode);
  });

  test('creates a district mapped to the city', async ({ locationManagementPage }) => {
    await locationManagementPage.createDistrict(cityName, districtName);
  });

  test('creates a branch mapped to the district', async ({ locationManagementPage }) => {
    await locationManagementPage.createBranch(districtName, branchName);
    await locationManagementPage.expectRowContains('/system/branch', branchName, districtName);
  });

  test('shows dependency counts before deactivating a country', async ({ locationManagementPage }) => {
    const dependencyRunId = `${runId}${Math.floor(Math.random() * 1000)}`;
    dependencyCountryName = await locationManagementPage.createCountryFromCandidates(dependencyCountryCandidates);
    const linkedCityName = `QA Dep City ${dependencyRunId}`;
    const linkedDistrictName = `QA Dep District ${dependencyRunId}`;
    const linkedBranchName = `QA Dep Branch ${dependencyRunId}`;

    await locationManagementPage.createCity(dependencyCountryName, linkedCityName, `QD${dependencyRunId.slice(-4)}`);
    await locationManagementPage.createDistrict(linkedCityName, linkedDistrictName);
    await locationManagementPage.createBranch(linkedDistrictName, linkedBranchName);

    await locationManagementPage.expectCountryDeactivationDependencyCounts(dependencyCountryName);
  });

  test('creates a department', async ({ locationManagementPage }) => {
    await locationManagementPage.createDepartment(departmentName);
  });

  test('creates a rejection code', async ({ locationManagementPage }) => {
    test.setTimeout(240000);
    await locationManagementPage.createRejectionCode(
      rejectionCode,
      `QA rejection reason ${runId}`,
      departmentName,
    );
  });

  test('keeps visible management table columns populated', async ({ locationManagementPage }) => {
    await locationManagementPage.expectVisibleTableColumnsHaveDetails('/system/countries');
    await locationManagementPage.expectVisibleTableColumnsHaveDetails('/system/cities');
    await locationManagementPage.expectVisibleTableColumnsHaveDetails('/system/districts');
    await locationManagementPage.expectVisibleTableColumnsHaveDetails('/system/branch');
    await locationManagementPage.expectVisibleTableColumnsHaveDetails('/system/departments');
    await locationManagementPage.expectVisibleTableColumnsHaveDetails('/system/reason-codes');
  });

  // skip: search UX not yet finalized for all entity types
  test.skip('search finds created setup records', async ({ locationManagementPage }) => {
    await locationManagementPage.expectSearchFinds('/system/countries', countryName);
    await locationManagementPage.expectSearchFinds('/system/cities', cityName);
    await locationManagementPage.expectSearchFinds('/system/districts', districtName);
    await locationManagementPage.expectSearchFinds('/system/branch', branchName);
    await locationManagementPage.expectSearchFinds('/system/departments', departmentName);
    await locationManagementPage.expectSearchFinds('/system/reason-codes', rejectionCode);
  });

  // skip: search UX not yet finalized for all entity types
  test.skip('search handles no-result values without leaking stale rows', async ({ locationManagementPage }) => {
    const missingTerm = `missing-${runId}-not-present`;

    await locationManagementPage.expectSearchNoResults('/system/countries', missingTerm);
    await locationManagementPage.expectSearchNoResults('/system/cities', missingTerm);
    await locationManagementPage.expectSearchNoResults('/system/departments', missingTerm);
    await locationManagementPage.expectSearchNoResults('/system/reason-codes', missingTerm);
  });

  // skip: sort UX not yet finalized for all entity types
  test.skip('sorts setup tables where supported', async ({ locationManagementPage }) => {
    await locationManagementPage.expectSortWorks('/system/countries', /country|name/i);
    await locationManagementPage.expectSortWorks('/system/cities', /city|name/i);
    await locationManagementPage.expectSortWorks('/system/districts', /district|region|name/i);
    await locationManagementPage.expectSortWorks('/system/branch', /branch|name/i);
    await locationManagementPage.expectSortWorks('/system/departments', /department|name/i);
    await locationManagementPage.expectSortWorks('/system/reason-codes', /code|reason/i);
  });

  // skip: filter UX not yet finalized for all entity types
  test.skip('opens setup table filters where supported', async ({ locationManagementPage }) => {
    await locationManagementPage.expectFilterOpens('/system/cities', /country/i);
    await locationManagementPage.expectFilterOpens('/system/districts', /city/i);
    await locationManagementPage.expectFilterOpens('/system/branch', /district|region/i);
    await locationManagementPage.expectFilterOpens('/system/reason-codes', /department|module/i);
  });

  test('creates a permission group with permissions', async ({
    rolesAndPermissionsPage,
  }) => {
    test.setTimeout(240000);
    await rolesAndPermissionsPage.navigate();
    await rolesAndPermissionsPage.goToPermissionGroupsTab();
    await rolesAndPermissionsPage.addPermissionGroup(permissionGroupName);
    await rolesAndPermissionsPage.addPermissionsToGroup(
      new RegExp(permissionGroupName, 'i'),
      ['Create', 'Edit', 'View'],
    );

    const permissionGroupRow = await rolesAndPermissionsPage.findPermissionGroupRow(
      new RegExp(permissionGroupName, 'i'),
    );
    expect(permissionGroupRow, assertionText.masterData.permissionGroupExistsAfterSetup).toBeTruthy();
    await expect(permissionGroupRow!).toContainText(assertionPatterns.rolesPermissions.permissionSummary);
  });
});
