import test from '../helper/baseTest';
import { uniqueName } from '../helper/testData';

test.describe('Roles & Permission Groups - core privilege flows', () => {
  test.beforeEach(async ({ rolesAndPermissionsPage }) => {
    await rolesAndPermissionsPage.navigate();
  });

  test('creates two permission groups with Create and Update privileges', async ({ rolesAndPermissionsPage }) => {
    await rolesAndPermissionsPage.goToPermissionGroupsTab();

    const groupA = uniqueName('QA_Group_A');
    const groupB = uniqueName('QA_Group_B');

    await rolesAndPermissionsPage.addPermissionGroup(groupA);
    await rolesAndPermissionsPage.expectPermissionGroupInTable(new RegExp(groupA, 'i'));
    await rolesAndPermissionsPage.addPermissionsToGroup(new RegExp(groupA, 'i'), ['Create, Update']);

    await rolesAndPermissionsPage.addPermissionGroup(groupB);
    await rolesAndPermissionsPage.expectPermissionGroupInTable(new RegExp(groupB, 'i'));
    await rolesAndPermissionsPage.addPermissionsToGroup(new RegExp(groupB, 'i'), ['Create, Update']);
  });

  test('aborts role Add Permissions wizard when Cancel is clicked', async ({ rolesAndPermissionsPage }) => {
    await rolesAndPermissionsPage.goToRolesTab();

    const roleName = uniqueName('QA_Role_Cancel');
    const roleMatcher = new RegExp(roleName, 'i');

    await rolesAndPermissionsPage.addRole(roleName);
    await rolesAndPermissionsPage.expectRoleInTable(roleMatcher);

    await rolesAndPermissionsPage.openRolePermissionsWizard(roleMatcher);
    await rolesAndPermissionsPage.choosePermissionGroup(/MANAGE_USERS|MANAGE_ROLES|MANAGE_PERMISSIONS/i);
    await rolesAndPermissionsPage.cancelPermissionsWizard();

    await rolesAndPermissionsPage.expectRoleInTable(roleMatcher);
  });

  test('walks through role Add Permissions wizard previous, next, and complete actions', async ({ rolesAndPermissionsPage }) => {
    await rolesAndPermissionsPage.goToRolesTab();

    const roleName = uniqueName('QA_Role_Wizard');
    const roleMatcher = new RegExp(roleName, 'i');

    await rolesAndPermissionsPage.addRole(roleName);
    await rolesAndPermissionsPage.expectRoleInTable(roleMatcher);

    await rolesAndPermissionsPage.openRolePermissionsWizard(roleMatcher);
    await rolesAndPermissionsPage.choosePermissionGroup(/MANAGE_USERS|MANAGE_ROLES|MANAGE_PERMISSIONS/i);
    await rolesAndPermissionsPage.goNextFromPermissionsWizard('permission group selection');
    await rolesAndPermissionsPage.chooseRolePermissions(['Create', 'Update']);
    await rolesAndPermissionsPage.goNextFromPermissionsWizard('permission selection');
    await rolesAndPermissionsPage.goPreviousFromPermissionsWizard();
    await rolesAndPermissionsPage.goNextFromPermissionsWizard('permission selection after going back');
    await rolesAndPermissionsPage.completePermissionsWizard();
  });
});
