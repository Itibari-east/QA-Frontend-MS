import { expect, Locator, Page } from '@playwright/test';
import { assertionText } from '../../helper/assertionText';
import _config from '../../config/configManager';

const geofencingCss = {
  dropdown: '.ant-dropdown:not(.ant-dropdown-hidden)',
  menu: '[role="menu"]',
  popup: '.ant-dropdown:not(.ant-dropdown-hidden), .ant-popover, [role="menu"], .ant-drawer',
  selectDropdown: '.ant-select-dropdown:not(.ant-select-dropdown-hidden)',
  selectOption: '.ant-select-item-option:not(.ant-select-item-option-disabled)',
  tableRow: 'tbody tr:not(.ant-table-measure-row)',
  validationError: '.ant-form-item-explain-error, [role="alert"], .ant-message-notice-content',
};

type ApiRecord = Record<string, any>;

export type GeofencingSetupData = {
  cityName: string;
  cityCode: string;
  createdCityName: string;
  districtName: string;
  branchName: string;
  warehouseName: string;
  geofenceName: string;
  geofenceCreated: boolean;
  geofenceCreateMessage: string;
  cityPublicId: string;
  regionPublicId: string;
  warehousePublicId: string;
};

export class GeofencingPage {
  readonly page: Page;
  readonly body: Locator;

  readonly heading: Locator;
  readonly breadcrumb: Locator;
  readonly table: Locator;
  readonly rows: Locator;
  readonly headers: Locator;

  readonly searchInput: Locator;
  readonly searchIcon: Locator;
  readonly filterButton: Locator;
  readonly sortButton: Locator;
  readonly visiblePopup: Locator;
  readonly rowActionMenu: Locator;

  readonly drawNewGeofenceButton: Locator;
  readonly viewCoordinatesButton: Locator;
  readonly coordinateDetails: Locator;

  readonly citySelect: Locator;
  readonly regionSelect: Locator;
  readonly warehouseSelect: Locator;
  readonly selectOptions: Locator;
  readonly geofenceNameInput: Locator;
  readonly startDrawingButton: Locator;
  readonly finishDrawingButton: Locator;
  readonly submitButton: Locator;
  readonly cancelButton: Locator;
  readonly map: Locator;
  readonly validationMessages: Locator;
  readonly warehouseText: Locator;

  constructor(page: Page) {
    this.page = page;
    this.body = page.locator('body');

    this.heading = page.getByText(/geo[\s-]?fencing|geo[\s-]?fence/i).first();
    this.breadcrumb = page.locator('.ant-breadcrumb, nav').first();
    this.table = page.locator('main').first();
    this.rows = page.locator('main .ant-card, main [class*="ant-card"]').filter({ hasText: /radius|district|warehouse|customers/i });
    this.headers = page.locator('main strong, main h5, main [class*="ant-card"] [class*="ant-typography"]');

    this.searchInput = page.locator('input[placeholder*="search" i], input[type="search"]').first();
    this.searchIcon = page.getByRole('img', { name: /^search$/i }).first();
    this.filterButton = page.getByRole('button', { name: /filters?/i }).first();
    this.sortButton = page.getByRole('button', { name: /sort/i }).first();
    this.visiblePopup = page.locator(geofencingCss.popup).first();
    this.rowActionMenu = page.locator(`${geofencingCss.dropdown}, ${geofencingCss.menu}`).last();

    this.drawNewGeofenceButton = page.getByRole('button', { name: /draw new geo[\s-]?fence/i }).first();
    this.viewCoordinatesButton = page.getByRole('button', { name: /view geo cordinates|view geo coordinates/i }).first();
    this.coordinateDetails = page.getByText(/coordinates|latitude|longitude|polygon|geojson/i).first();

    this.citySelect = page.locator('#cityPublicId').or(page.getByRole('combobox', { name: /city/i })).first();
    this.regionSelect = page.locator('#regionPublicId').or(page.getByRole('combobox', { name: /region|district/i })).first();
    this.warehouseSelect = page.getByRole('combobox', { name: /warehouse/i }).first();
    this.selectOptions = page.locator(`${geofencingCss.selectDropdown} ${geofencingCss.selectOption}`);
    this.geofenceNameInput = page.getByPlaceholder(/enter geo[\s-]?fence name/i).first();
    this.startDrawingButton = page.getByRole('button', { name: /start drawing geo[\s-]?fence/i }).first();
    this.finishDrawingButton = page.getByRole('button', { name: /finish drawing/i }).first();
    this.submitButton = page.getByRole('button', { name: /submit|save/i }).last();
    this.cancelButton = page.getByRole('button', { name: /cancel|back/i }).first();
    this.map = page.locator('.gm-style, main iframe').first();
    this.validationMessages = page.locator(geofencingCss.validationError);
    this.warehouseText = page.getByText(/warehouse/i).first();
  }

  async navigate() {
    await this.page.goto('/geofencing', { waitUntil: 'domcontentloaded' });
    await this.page.waitForLoadState('networkidle');
    await expect(this.page).toHaveURL(/\/geofencing/);
    await expect(this.table, assertionText.geofencing.listLoaded).toBeVisible({ timeout: 1000 });
    await expect(this.rows.first(), assertionText.geofencing.rowsAvailable).toBeVisible({ timeout: 1000 });
  }

  async createPrerequisiteData(): Promise<GeofencingSetupData> {
    const runId = Date.now().toString().slice(-7);
    const createdCityName = `Geo QA City ${runId}`;
    const cityCode = `GQ${runId.slice(-4)}`;
    const districtName = `Geo QA District ${runId}`;
    const branchName = `Geo QA Branch ${runId}`;
    const warehouseName = `Geo QA Warehouse ${runId}`;
    const fencedWarehouseName = `Geo QA Fenced Warehouse ${runId}`;
    const geofenceName = `Geo QA Geofence ${runId}`;
    const lat = this.setupLatitude(runId);
    const lon = this.setupLongitude(runId);
    const token = await this.authToken();
    const country = await this.findRecord('/countries?search=Tanzania', /tanzania/i, token);

    const city = await this.api('POST', '/cities', token, {
      name: createdCityName,
      code: cityCode,
      countryPublicId: country.publicId,
    });

    const district = await this.api('POST', '/regions', token, {
      regionName: districtName,
      description: `QA geofence district ${runId}`,
      cityPublicId: city.publicId,
    });

    await this.api('POST', '/branches', token, {
      name: branchName,
      regionId: district.publicId,
    });

    const fencedWarehouse = await this.api('POST', '/warehouses', token, {
      warehouseName: fencedWarehouseName,
      regionPublicId: district.publicId,
      lat,
      lon,
      warehouseType: 'Main',
    });
    const warehouse = await this.api('POST', '/warehouses', token, {
      warehouseName,
      regionPublicId: district.publicId,
      lat: String(Number(lat) + 0.004),
      lon: String(Number(lon) + 0.004),
      warehouseType: 'Main',
    });

    const geofenceResponse = await this.apiResult('POST', '/geofencing', token, {
      name: geofenceName,
      description: `QA geofence ${runId}`,
      priority: 1,
      warehousePublicId: fencedWarehouse.publicId,
      regionPublicId: district.publicId,
      maxAreaSqKm: 0.01,
      geoJson: this.polygonGeoJson(Number(lat), Number(lon)),
    });

    return {
      cityName: createdCityName,
      cityCode,
      createdCityName,
      districtName,
      branchName,
      warehouseName,
      geofenceName,
      geofenceCreated: geofenceResponse.ok,
      geofenceCreateMessage: geofenceResponse.message,
      cityPublicId: city.publicId,
      regionPublicId: district.publicId,
      warehousePublicId: warehouse.publicId,
    };
  }

  async expectPrerequisiteGeofenceWasCreated(setupData: GeofencingSetupData) {
    expect(
      setupData.geofenceCreated,
      `beforeEach should create geofence "${setupData.geofenceName}": ${setupData.geofenceCreateMessage}`,
    ).toBeTruthy();
  }

  async expectListColumns() {
    const expectedColumns = [
      /geo[\s-]?fence name|name|^QA|warehouse/i,
      /warehouse/i,
      /region|district|area|location/i,
      /radius|coverage|max area/i,
      /customer/i,
      /active|inactive/i,
      /view geo cordinates|view geo coordinates|ellipsis/i,
    ];

    for (const column of expectedColumns) {
      await expect(
        this.body.getByText(column).first(),
        assertionText.geofencing.columnVisible(column.source),
      ).toBeVisible({ timeout: 1000 });
    }
  }

  async expectRowsAvailable() {
    expect(await this.visibleRowTexts(), assertionText.geofencing.rowsAvailable).not.toHaveLength(0);
  }

  async expectSearchByFirstGeoFenceName() {
    const searchTerm = await this.firstVisibleGeoFenceName();

    await this.search(searchTerm);
    await expect(
      this.rows.filter({ hasText: searchTerm }).first(),
      assertionText.geofencing.rowVisible(searchTerm),
    ).toBeVisible({ timeout: 1000 });
  }

  async expectSearchByRegionOrLocation() {
    const rowText = await this.firstVisibleRowText();
    const searchTerm = this.searchCandidateFromRow(rowText, 1);

    await this.search(searchTerm);
    await expect(this.rows.first(), assertionText.geofencing.searchRetainsRows).toBeVisible({ timeout: 1000 });
  }

  async expectEmptySearchDoesNotLeakExactMatch() {
    const missingTerm = `missing-geofence-${Date.now()}`;

    await this.search(missingTerm);
    await expect(this.rows.filter({ hasText: missingTerm }).first()).not.toBeVisible({ timeout: 1000 });
  }

  async clearSearch() {
    await expect(this.searchInput, assertionText.geofencing.searchInputVisible).toBeVisible({ timeout: 1000 });
    await this.searchInput.fill('');
    await this.searchInput.press('Enter');
    await this.page.waitForLoadState('networkidle');
  }

  async expectFiltersOpen() {
    await expect(this.filterButton).toBeVisible({ timeout: 1000 });
    await this.filterButton.click();
    await expect(this.visiblePopup, assertionText.geofencing.filterPopupVisible).toBeVisible({ timeout: 1000 });
    await this.page.keyboard.press('Escape');
  }

  async expectSortOpens() {
    await expect(this.sortButton).toBeVisible({ timeout: 1000 });
    await this.sortButton.click();
    await expect(this.visiblePopup, assertionText.geofencing.sortPopupVisible).toBeVisible({ timeout: 1000 });
    await this.page.keyboard.press('Escape');
  }

  async openDrawPage() {
    await this.navigate();
    await this.drawNewGeofenceButton.click();
    await this.page.waitForLoadState('networkidle');
    await expect(this.page).toHaveURL(/geofencing|create|draw/i);
    await expect(this.citySelect, assertionText.geofencing.citySelectVisible).toBeVisible({ timeout: 1000 });
    await expect(this.warehouseSelect, assertionText.geofencing.warehouseSelectVisible).toBeVisible({ timeout: 1000 });
  }

  async expectDrawPageControls() {
    await this.openDrawPage();
  }

  async expectWarehouseContextAfterRegionSelection(cityName: string | RegExp, regionName: string | RegExp, warehouseName: string | RegExp) {
    await this.openDrawPage();
    await this.selectWarehouseContext(cityName, regionName, warehouseName);
    await expect(this.warehouseSelect, assertionText.geofencing.warehouseContextVisible).toBeVisible({ timeout: 1000 });
  }

  async expectNameValidationRequiresInput(cityName: string | RegExp, regionName: string | RegExp, warehouseName: string | RegExp) {
    await this.openDrawPage();
    await this.selectWarehouseContext(cityName, regionName, warehouseName);
    await this.startDrawingButton.click();
    await this.drawSimplePolygon();
    await this.finishDrawingButton.click();
    await this.submitButton.click();
    await expect(this.validationMessages, assertionText.geofencing.validationVisible).toBeVisible({ timeout: 1000 });
  }

  async expectCanDrawPolygon(cityName: string | RegExp, regionName: string | RegExp, warehouseName: string | RegExp) {
    await this.openDrawPage();
    await this.selectWarehouseContext(cityName, regionName, warehouseName);
    await expect(this.startDrawingButton, assertionText.geofencing.drawingButtonVisible).toBeVisible({ timeout: 1000 });
    await this.startDrawingButton.click();
    await this.drawSimplePolygon();
    await expect(this.finishDrawingButton, assertionText.geofencing.finishDrawingVisible).toBeVisible({ timeout: 1000 });
  }

  async expectViewCoordinatesOpens() {
    await this.navigate();
    await expect(this.viewCoordinatesButton).toBeVisible({ timeout: 1000 });
    await this.viewCoordinatesButton.click();
    await this.page.waitForLoadState('networkidle');
    await this.expectActionDidNotOpen404('View geo coordinates');
    await expect(this.coordinateDetails, assertionText.geofencing.coordinatesVisible).toBeVisible({ timeout: 1000 });
  }

  async expectActionDidNotOpen404(actionName: string) {
    await expect(
      this.body,
      assertionText.geofencing.actionShouldNotOpen404(actionName),
    ).not.toContainText(/sorry, the page you visited does not exist|^404$/i, { timeout: 1000 });
  }

  async search(text: string) {
    await expect(this.searchInput, assertionText.geofencing.searchInputVisible).toBeVisible({ timeout: 1000 });
    await this.searchInput.fill(text);
    await this.searchInput.press('Enter');
    if (await this.searchIcon.isVisible({ timeout: 1000 })) {
      await this.searchIcon.click();
    }
    await this.page.waitForLoadState('networkidle');
  }

  async selectOption(dropdown: Locator, optionText: string | RegExp, fieldName: string) {
    await dropdown.scrollIntoViewIfNeeded();
    await expect(dropdown, assertionText.geofencing.columnVisible(`${fieldName} dropdown enabled`)).toBeEnabled({ timeout: 1000 });
    await dropdown.click({ force: true });

    const searchText = typeof optionText === 'string'
      ? optionText
      : optionText.source.replace(/\\b|\\s|\^|\$|\.\*|\(\?:|\)|\|/g, ' ').trim();
    await dropdown.fill(searchText);
    await this.page.waitForLoadState('networkidle');

    if (fieldName === 'City' && optionText === 'Dar') {
      await this.scrollOpenSelectToBottom();
    }

    const titleOption = typeof optionText === 'string'
      ? this.page.locator(`${geofencingCss.selectDropdown} .ant-select-item-option[title="${optionText}"]`).last()
      : this.page.locator('body').locator('text=/^$/');
    const option = typeof optionText === 'string' && await titleOption.count() > 0
      ? titleOption
      : typeof optionText === 'string'
        ? this.page.getByText(optionText, { exact: true }).last()
        : this.page.getByText(optionText).last();

    await expect(option, assertionText.geofencing.columnVisible(`${fieldName} option`)).toBeVisible({ timeout: 1000 });
    await option.click({ force: true });
    await this.page.keyboard.press('Escape');
    await this.page.waitForLoadState('networkidle');
  }

  async selectFirstOption(dropdown: Locator, fieldName: string) {
    await dropdown.scrollIntoViewIfNeeded();
    await dropdown.click({ force: true });

    const option = this.selectOptions.first();
    await expect(option, assertionText.geofencing.columnVisible(`${fieldName} option`)).toBeVisible({ timeout: 1000 });
    await option.click({ force: true });
    await this.page.keyboard.press('Escape');
  }

  async selectWarehouseContext(cityName: string | RegExp, regionName: string | RegExp, warehouseName: string | RegExp) {
    await this.selectOption(this.citySelect, cityName, 'City');
    await expect(this.regionSelect, assertionText.geofencing.regionSelectVisible).toBeVisible({ timeout: 1000 });
    await this.selectOption(this.regionSelect, regionName, 'District');
    await this.selectOption(this.warehouseSelect, warehouseName, 'Warehouse');
  }

  async scrollOpenSelectToBottom() {
    const holder = this.page.locator(`${geofencingCss.selectDropdown} .rc-virtual-list-holder`).last();
    await expect(holder, assertionText.geofencing.columnVisible('select options')).toBeVisible({ timeout: 1000 });
    await holder.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
      element.dispatchEvent(new Event('scroll'));
    });
  }

  async authToken() {
    const state = await this.page.context().storageState();
    const origin = state.origins.find((item) => item.origin === _config.baseUrl.replace(/\/$/, ''));
    const token = origin?.localStorage.find((item) => item.name === 'itibari_t')?.value;

    expect(token, 'authenticated storage state should include itibari_t').toBeTruthy();
    return token!;
  }

  async api(method: string, endpoint: string, token: string, body?: ApiRecord): Promise<ApiRecord> {
    const result = await this.apiResult(method, endpoint, token, body);

    expect(result.ok, `${method} ${endpoint} should succeed: ${result.message}`).toBeTruthy();
    return result.payload;
  }

  async apiResult(method: string, endpoint: string, token: string, body?: ApiRecord) {
    const apiBaseUrl = process.env.API_BASE_URL || 'https://api-micro-dev.itibari.io/api/v1';
    const response = await fetch(`${apiBaseUrl}${endpoint}`, {
      method,
      headers: {
        authorization: `Bearer ${token}`,
        'content-type': 'application/json',
        accept: 'application/json, text/plain, */*',
        origin: _config.baseUrl.replace(/\/$/, ''),
        referer: _config.baseUrl,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await response.text();
    const payload = text ? JSON.parse(text) : {};

    return {
      ok: response.ok,
      status: response.status,
      payload,
      message: text,
    };
  }

  async findRecord(endpoint: string, name: string | RegExp, token: string): Promise<ApiRecord> {
    const payload = await this.api('GET', endpoint, token);
    const records = Array.isArray(payload.content) ? payload.content : payload;
    const matcher = typeof name === 'string' ? new RegExp(`^${name}$`, 'i') : name;
    const record = records.find((item: ApiRecord) => matcher.test(item.name || item.countryName || item.regionName || item.warehouseName || ''));

    expect(record, `record matching "${matcher}" should exist from ${endpoint}`).toBeTruthy();
    return record;
  }

  async drawSimplePolygon() {
    await expect(this.map, assertionText.geofencing.mapVisible).toBeVisible({ timeout: 1000 });
    await this.map.scrollIntoViewIfNeeded();

    const box = await this.map.boundingBox();
    expect(box, assertionText.geofencing.mapVisible).toBeTruthy();

    const centerX = box!.x + box!.width / 2;
    const centerY = box!.y + box!.height / 2;
    const points = [
      [centerX - 65, centerY - 55],
      [centerX + 65, centerY - 55],
      [centerX + 65, centerY + 55],
      [centerX - 65, centerY + 55],
    ];

    for (const [x, y] of points) {
      await this.page.mouse.click(x, y);
    }
  }

  setupLatitude(runId: string) {
    const spread = Number(runId.slice(-3)) % 30;
    return String(-6.76 - spread * 0.002);
  }

  setupLongitude(runId: string) {
    const spread = Number(runId.slice(-5, -3)) % 30;
    return String(39.18 + spread * 0.002);
  }

  polygonGeoJson(lat: number, lon: number) {
    const offset = 0.00035;
    return {
      type: 'Polygon',
      coordinates: [[
        [lon - offset, lat - offset],
        [lon + offset, lat - offset],
        [lon + offset, lat + offset],
        [lon - offset, lat + offset],
        [lon - offset, lat - offset],
      ]],
    };
  }

  async visibleRowTexts() {
    const count = await this.rows.count();
    const texts: string[] = [];

    for (let i = 0; i < count; i++) {
      const row = this.rows.nth(i);
      if (!await row.isVisible()) continue;
      const text = (await row.innerText()).replace(/\s+/g, ' ').trim();
      if (!text || /no data/i.test(text)) continue;
      texts.push(text);
    }

    return texts;
  }

  async firstVisibleRowText() {
    const rows = await this.visibleRowTexts();
    expect(rows, assertionText.geofencing.rowsAvailable).not.toHaveLength(0);
    return rows[0];
  }

  async firstVisibleGeoFenceName() {
    const firstRow = this.rows.first();
    await expect(firstRow, assertionText.geofencing.rowsAvailable).toBeVisible({ timeout: 1000 });
    return (await firstRow.locator('h5').first().innerText()).trim();
  }

  searchCandidateFromRow(rowText: string, offset = 0) {
    const parts = rowText
      .split(/\s{2,}|\t|\n/)
      .map((item) => item.trim())
      .filter(Boolean);

    return parts[offset] || rowText.split(/\s+/).slice(0, 2).join(' ');
  }

}
