import test from '../helper/baseTest';
import type { GeofencingSetupData } from '../pageFactory/geofencing/geofencing';

test.describe('Geo-Fencing - core UI flows', { tag: '@geofencing' }, () => {
  test.setTimeout(120000);

  let setupData: GeofencingSetupData;

  test.beforeEach(async ({ geofencingPage }) => {
    setupData = await geofencingPage.createPrerequisiteData();
    await geofencingPage.navigate();
  });

  test('GF-UI-000 create prerequisite geofence', async ({ geofencingPage }) => {
    await geofencingPage.expectPrerequisiteGeofenceWasCreated(setupData);
  });

  test('GF-UI-001 view geo-fence listing', async ({ geofencingPage }) => {
    await geofencingPage.expectListColumns();
    await geofencingPage.expectRowsAvailable();
  });

  test('GF-UI-002 search by geo-fence name', async ({ geofencingPage }) => {
    await geofencingPage.expectSearchByFirstGeoFenceName();
  });

  test('GF-UI-003 search by region or location', async ({ geofencingPage }) => {
    await geofencingPage.expectSearchByRegionOrLocation();
  });

  test('GF-UI-004 start drawing a new fence', async ({ geofencingPage }) => {
    await geofencingPage.expectDrawPageControls();
  });

  test('GF-UI-005 select warehouse context for the fence', async ({ geofencingPage }) => {
    await geofencingPage.expectWarehouseContextAfterRegionSelection(
      setupData.cityName,
      setupData.districtName,
      setupData.warehouseName,
    );
  });

  test('GF-UI-006 draw a valid polygon boundary', async ({ geofencingPage }) => {
    await geofencingPage.expectCanDrawPolygon(
      setupData.cityName,
      setupData.districtName,
      setupData.warehouseName,
    );
  });

  test('GF-UI-007 mandatory name validation', async ({ geofencingPage }) => {
    await geofencingPage.expectNameValidationRequiresInput(
      setupData.cityName,
      setupData.districtName,
      setupData.warehouseName,
    );
  });

  test('GF-UI-010 empty search does not show exact missing record', async ({ geofencingPage }) => {
    await geofencingPage.expectEmptySearchDoesNotLeakExactMatch();
  });

  test('GF-UI-013 filters and sorting controls open', async ({ geofencingPage }) => {
    await geofencingPage.expectFiltersOpen();
    await geofencingPage.expectSortOpens();
  });

  test('GF-UI-015 view fence coordinate details', async ({ geofencingPage }) => {
    await geofencingPage.expectViewCoordinatesOpens();
  });
});
