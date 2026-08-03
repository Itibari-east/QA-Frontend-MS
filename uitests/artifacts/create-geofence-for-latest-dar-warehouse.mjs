import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const appUrl = 'https://micro-dev.itibari.io';
const apiUrl = 'https://api-micro-dev.itibari.io/api/v1';
const storageState = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/playwright/.auth/user.json';
const outputDir = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/geofence-core-screenshots';

const warehousePrefix = 'QA Dar Geo Warehouse';
const geofenceName = `QA Dar Geofence ${Date.now()}`;

function tokenFromStorageState(state) {
  const origin = state.origins.find((item) => item.origin === appUrl);
  return origin?.localStorage.find((item) => item.name === 'itibari_t')?.value;
}

async function readToken() {
  const state = JSON.parse(await fs.readFile(storageState, 'utf8'));
  const token = tokenFromStorageState(state);
  if (!token) throw new Error('No itibari_t token found in storage state.');
  return token;
}

async function api(method, endpoint, token, body) {
  const response = await fetch(`${apiUrl}${endpoint}`, {
    method,
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
      accept: 'application/json, text/plain, */*',
      origin: appUrl,
      referer: `${appUrl}/`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  const payload = text ? JSON.parse(text) : null;
  console.log(`[api] ${method} ${endpoint} -> ${response.status}`);
  console.log(JSON.stringify(payload, null, 2));
  if (!response.ok) throw new Error(`${method} ${endpoint} failed with ${response.status}`);
  return payload;
}

function polygonAround(lat, lng) {
  const d = 0.0012;
  const points = [
    { lat: lat + d, lng: lng - d },
    { lat: lat + d, lng: lng + d },
    { lat: lat - d, lng: lng + d },
    { lat: lat - d, lng: lng - d },
  ];
  return {
    points,
    geoJson: {
      type: 'Polygon',
      coordinates: [[...points.map((item) => [item.lng, item.lat]), [points[0].lng, points[0].lat]]],
    },
  };
}

async function screenshot(page, name) {
  await page.screenshot({
    path: path.join(outputDir, name),
    fullPage: false,
    timeout: 10000,
    animations: 'disabled',
  });
  console.log(`[capture] ${name}`);
}

async function main() {
  await fs.mkdir(outputDir, { recursive: true });
  const token = await readToken();

  const warehouses = await api('GET', '/warehouses?page=0&size=50', token);
  const warehouse = warehouses.content
    .filter((item) => item.warehouseName.startsWith(warehousePrefix))
    .sort((a, b) => new Date(b.creationTime) - new Date(a.creationTime))[0];

  if (!warehouse) throw new Error(`No ${warehousePrefix} warehouse found.`);

  const lat = Number(warehouse.lat);
  const lng = Number(warehouse.lon);
  const { points, geoJson } = polygonAround(lat, lng);

  const geofence = await api('POST', '/geofencing', token, {
    name: geofenceName,
    priority: 1,
    Description: 'Created for non-overlapping QA geofence evidence',
    warehousePublicId: warehouse.publicId,
    regionPublicId: warehouse.regionPublicId,
    maxAreaSqKm: 0.07,
    geoJson,
  });

  const browser = await chromium.launch({ headless: false, slowMo: 80 });
  try {
    const context = await browser.newContext({
      storageState,
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();

    await page.goto(`${appUrl}/warehouse/warehouse`, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.getByPlaceholder(/search/i).first().fill(warehouse.warehouseName);
    await page.waitForTimeout(2500);
    await screenshot(page, '24-new-dar-warehouse-search-result.png');

    await page.goto(`${appUrl}/geofencing`, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.getByPlaceholder(/search/i).first().fill(geofenceName);
    await page.waitForTimeout(2500);
    await screenshot(page, '25-new-dar-geofence-search-result.png');

    const coordinatesButton = page.getByRole('button', { name: /view geo cordinates|view geo coordinates/i }).first();
    if (await coordinatesButton.isVisible({ timeout: 3000 }).catch(() => false)) {
      await coordinatesButton.click();
      await page.waitForTimeout(1500);
      await screenshot(page, '26-new-dar-geofence-coordinates.png');
    }

    await page.goto(`${appUrl}/geofencing`, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.getByRole('button', { name: /draw new geofence/i }).click();
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.locator('#cityPublicId').locator('..').click({ force: true });
    await page.getByText(warehouse.city, { exact: true }).click();
    await page.waitForTimeout(1200);
    await page.locator('#regionPublicId').locator('..').click({ force: true });
    await page.getByText(warehouse.region, { exact: true }).click();
    await page.waitForTimeout(2500);
    await screenshot(page, '27-draw-form-new-warehouse-selected.png');

    console.log('[created]');
    console.log(JSON.stringify({ warehouse, geofence, points }, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
