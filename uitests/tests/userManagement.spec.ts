import { expect } from '@playwright/test';
import test from '../helper/baseTest';
import { assertionText } from '../helper/assertionText';
import { uniqueEmail, uniqueTestUser } from '../helper/testData';

const longText = 'A'.repeat(260);

test.describe('User Management - core walkthrough flows', { tag: '@user-management' }, () => {
  test.beforeEach(async ({ userManagementPage }) => {
    await userManagementPage.navigate();
    await userManagementPage.expectLoaded();
  });

  test.describe('Create user', () => {
    test('creates a user with all required fields and assignments',
      async ({ userManagementPage }) => {
        await userManagementPage.createUser(uniqueTestUser());
      });

    test('rejects a duplicate email address',
      async ({ userManagementPage }) => {
        const existingEmail = await userManagementPage.getFirstRowEmail();
        expect(existingEmail, assertionText.userManagement.existingEmailForDuplicate).toBeTruthy();

        await userManagementPage.expectDuplicateEmailIsRejected(existingEmail!);
      });

    test('shows validation when required fields are missing',
      async ({ userManagementPage }) => {
        await userManagementPage.expectRequiredCreateUserValidation();
      });

    test('rejects an invalid email format',
      async ({ userManagementPage }) => {
        await userManagementPage.expectInvalidEmailIsRejected();
      });

    test('rejects names that exceed the supported character limit',
      async ({ userManagementPage }) => {
        await userManagementPage.expectLongNamesAreRejected(longText, uniqueEmail());
      });
  });

  test.describe('Update user', () => {
    test('opens an existing user with prefilled basic information',
      async ({ userManagementPage }) => {
        await userManagementPage.expectEditFormPrefillsUserDetails();
      });

    test('opens role assignment controls for an existing user',
      async ({ userManagementPage }) => {
        await userManagementPage.expectEditFormRoleSelectionIsAvailable();
      });

    test('prevents saving when required update fields are cleared',
      async ({ userManagementPage }) => {
        await userManagementPage.expectRequiredUpdateValidation();
      });
  });

  test.describe('Status and activity', () => {
    test('deactivates and reactivates the same user',
      async ({ userManagementPage }) => {
        await userManagementPage.deactivateAndReactivateFirstActiveUser();
      });

    test('moves a deactivated user into the inactive users tab',
      async ({ userManagementPage }) => {
        await userManagementPage.deactivateFirstActiveUserAndExpectInactiveUsersTab();
      });

    test('shows user activity tracking when the feature is available',
      async ({ userManagementPage }) => {
        await userManagementPage.expectActivityTrackingVisible();
      });
  });

  test.describe('Dashboard and responsive view', () => {
    test('keeps the user management view usable on mobile, tablet, and desktop',
      async ({ page, userManagementPage }) => {
      for (const viewport of [
        { width: 390, height: 844 },
        { width: 768, height: 1024 },
        { width: 1440, height: 900 },
      ]) {
        await page.setViewportSize(viewport);
        await userManagementPage.navigate();
        await userManagementPage.expectLoaded();
        await expect(userManagementPage.body).toBeVisible();
      }
    });

    test('shows the user dashboard summary cards',
      async ({ userManagementPage }) => {
      await userManagementPage.expectDashboardSummaryCards();
    });

    test('validates the active users dashboard count',
      async ({ userManagementPage }) => {
      await userManagementPage.expectActiveUsersDashboardCountIsValid();
    });
  });

  test.describe('Realtime dashboard sync', () => {
    test.skip('increments totals when a user is added',
      async ({ userManagementPage }) => {
      await userManagementPage.expectTotalUsersCardHasCount();
    });

    test.skip('decrements totals when a user is removed',
      async ({ userManagementPage }) => {
      await userManagementPage.expectTotalUsersCardHasCount();
    });
  });

  test.describe('Table controls', () => {
    test('exports users to Excel',
      async ({ userManagementPage }) => {
        await userManagementPage.expectExportStarted(/excel|xlsx/i, /\.xlsx?$/i);
      });

    test('exports users to PDF',
      async ({ userManagementPage }) => {
        await userManagementPage.expectExportStarted(/pdf/i, /\.pdf$/i);
      });

    test('moves to the next page when pagination is available',
      async ({ userManagementPage }) => {
      const moved = await userManagementPage.goToNextPageIfAvailable();
      expect(moved, assertionText.userManagement.paginationNextAvailable).toBeTruthy();
      await expect(userManagementPage.table).toBeVisible();
    });

    test('searches users by an existing email',
      async ({ userManagementPage }) => {
      const existingEmail = await userManagementPage.getFirstRowEmail();
      expect(existingEmail, assertionText.userManagement.existingEmailForSearch).toBeTruthy();

      await userManagementPage.expectSearchFinds(existingEmail!);
      await userManagementPage.clearSearch();
      await expect(userManagementPage.table).toBeVisible();
    });

    test('keeps stale rows out of empty search results',
      async ({ userManagementPage }) => {
      await userManagementPage.expectSearchNoResults(`missing-user-${Date.now()}@itibari.io`);
      await userManagementPage.clearSearch();
      await expect(userManagementPage.table).toBeVisible();
    });

    test('opens sorting and keeps the table usable',
      async ({ userManagementPage, page }) => {
      await userManagementPage.expectSortKeepsTableUsable();
      await expect(userManagementPage.visiblePopup).toBeVisible({ timeout: 1000 });
    });

    test('opens the user filter menu',
      async ({ userManagementPage, page }) => {
      const opened = await userManagementPage.openFilterMenu();
      expect(opened, assertionText.userManagement.filtersControlAvailable).toBeTruthy();
      await expect(userManagementPage.visiblePopup).toBeVisible({ timeout: 1000 });
    });
  });
});
