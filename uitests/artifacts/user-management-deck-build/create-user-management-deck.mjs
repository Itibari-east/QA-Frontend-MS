import fs from 'node:fs/promises';
import path from 'node:path';
import { Presentation, PresentationFile } from '@oai/artifact-tool';

const userScreenshotsDir = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/user-management-screenshots';
const managementScreenshotsDir = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/management-core-screenshots';
const authScreenshotsDir = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/auth-core-screenshots';
const commercialsScreenshotsDir = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/commercials-core-screenshots';
const warehouseScreenshotsDir = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/warehouse-core-screenshots';
const geofenceScreenshotsDir = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/geofence-core-screenshots';
const outputDir = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/user-management-deck-build';
const readableImageDir = path.join(outputDir, 'readable-assets');
const finalPptx = '/Users/kipropsilot/Desktop/itibariAutomation/QA-Frontend/uitests/artifacts/management-core-feature-flows.pptx';

const slideSize = { width: 1280, height: 720 };
const page = { left: 56, top: 48, width: 1168, height: 624 };
const green = '#1DBA3B';
const deep = '#17231C';
const muted = '#607066';
const pale = '#EEF8F1';

const authFlows = [
  {
    sourceDir: authScreenshotsDir,
    file: '01-login-page.png',
    title: 'Login starts from the public authentication page',
    subtitle: 'The login surface brings together email, password, remember-me, forgot-password, and sign-in actions.',
  },
  {
    sourceDir: authScreenshotsDir,
    file: '02-forgot-password-form.png',
    title: 'Password reset starts from Forgot Password',
    subtitle: 'The reset flow asks for the user email before sending reset instructions.',
  },
  {
    sourceDir: authScreenshotsDir,
    file: '03-password-reset-filled.png',
    title: 'Password reset request accepts the account email',
    subtitle: 'The email field can be filled for the reset request without changing the password directly.',
  },
  {
    sourceDir: authScreenshotsDir,
    file: '04-password-reset-submitted.png',
    title: 'Password reset submission remains on the reset page',
    subtitle: 'After submission, the reset page stays in view while the app completes the request.',
  },
  {
    sourceDir: authScreenshotsDir,
    file: '05-logout-menu.png',
    title: 'Logout is available from the profile menu',
    subtitle: 'The authenticated header profile dropdown exposes the Sign Out action.',
  },
  {
    sourceDir: authScreenshotsDir,
    file: '06-after-logout.png',
    title: 'Logout returns the user to the login page',
    subtitle: 'After Sign Out, the app redirects back to the public login route.',
  },
  {
    sourceDir: authScreenshotsDir,
    file: '07-after-login-credentials.png',
    title: 'Credential submit leads into the 2MFA challenge',
    subtitle: 'After entering valid credentials, the account continues into the second-factor verification path.',
  },
  {
    sourceDir: authScreenshotsDir,
    file: '08-mfa-verification-prompt.png',
    title: '2MFA verification prompt is shown for the enrolled account',
    subtitle: 'This account is already enrolled, so the app shows an OTP verification prompt rather than a QR setup prompt.',
  },
  {
    sourceDir: authScreenshotsDir,
    file: '09-reset-flow-login-entry.png',
    title: 'Forgot-password reset starts from the login page',
    subtitle: 'The reset-driven MFA setup flow begins by opening Forgot Password from the public login surface.',
  },
  {
    sourceDir: authScreenshotsDir,
    file: '10-reset-flow-email-prompt.png',
    title: 'Reset flow prompts for the account email',
    subtitle: 'The app asks for an email address before sending the one-time password or reset instructions.',
  },
  {
    sourceDir: authScreenshotsDir,
    file: '11-reset-flow-email-filled.png',
    title: 'Reset request is submitted with the QA account email',
    subtitle: 'The account email is entered before sending the password reset request.',
  },
  {
    sourceDir: authScreenshotsDir,
    file: '12-reset-flow-after-email-submit.png',
    title: 'Reset request moves to the check-email screen',
    subtitle: 'After submission, the app confirms a one-time password was sent and offers login with the new password.',
  },
  {
    sourceDir: authScreenshotsDir,
    file: '14-reset-mfa-setup-start.png',
    title: 'The reset path moves into 2MFA setup',
    subtitle: 'After signing in with the new password, the app requires multi-factor authentication setup before the workspace is available.',
  },
  {
    sourceDir: authScreenshotsDir,
    file: '15-reset-mfa-download-app.png',
    title: 'The setup flow confirms the authenticator app step',
    subtitle: 'The user is guided to use Google Authenticator or Authy before moving into QR registration.',
  },
  {
    sourceDir: authScreenshotsDir,
    file: '16-reset-mfa-qr-code.png',
    title: 'The QR code screen registers the authenticator',
    subtitle: 'The setup flow presents a scannable QR code and secret-key fallback before asking for the authenticator code.',
  },
  {
    sourceDir: authScreenshotsDir,
    file: '08-mfa-verification-prompt.png',
    title: 'The authenticator code is entered to finish verification',
    subtitle: 'For now, the enrolled-account OTP prompt is used to represent the code-entry step after scanning the QR code.',
  },
  {
    sourceDir: authScreenshotsDir,
    file: '18-reset-mfa-password-reset-required.png',
    title: 'Password reset is enforced after the security step',
    subtitle: 'The signed-in dashboard stays protected behind the required password reset modal until the new credentials are confirmed.',
  },
  {
    sourceDir: authScreenshotsDir,
    file: '13-reset-flow-final-visible-state.png',
    title: 'Reset and security setup complete into the dashboard',
    subtitle: 'After the reset and account security flow are completed, the user lands on the dashboard in an authenticated state.',
  },
];

const commercialModules = [
  { prefix: '01', key: 'categories', label: 'Categories', noun: 'category' },
  { prefix: '02', key: 'classes', label: 'Classes', noun: 'class' },
  { prefix: '03', key: 'banks', label: 'Banks', noun: 'bank' },
  { prefix: '04', key: 'suppliers', label: 'Suppliers', noun: 'supplier' },
];

const commercialFlows = commercialModules.flatMap((module) => [
  {
    sourceDir: commercialsScreenshotsDir,
    file: `${module.prefix}-${module.key}-list.png`,
    title: `${module.label} open on the Commercials list view`,
    subtitle: `The ${module.label} page shows existing ${module.noun} records with search and operational controls.`,
  },
  {
    sourceDir: commercialsScreenshotsDir,
    file: `${module.prefix}-${module.key}-create-form.png`,
    title: `${module.label} creation opens from the primary add action`,
    subtitle: `The create flow presents the configured fields needed to add a new ${module.noun}.`,
  },
  {
    sourceDir: commercialsScreenshotsDir,
    file: `${module.prefix}-${module.key}-create-validation.png`,
    title: `${module.label} creation validates required data`,
    subtitle: `Submitting the create form without required values keeps the user in the form and surfaces validation state.`,
  },
  {
    sourceDir: commercialsScreenshotsDir,
    file: `${module.prefix}-${module.key}-row-actions.png`,
    title: `${module.label} records expose row-level actions`,
    subtitle: `The selected ${module.noun} record exposes its available operational actions from the list.`,
  },
  {
    sourceDir: commercialsScreenshotsDir,
    file: `${module.prefix}-${module.key}-edit-or-details.png`,
    title: `${module.label} edit or details flow opens from row actions`,
    subtitle: `The row menu provides a path into the available edit, view, or detail state for the selected ${module.noun}.`,
  },
  {
    sourceDir: commercialsScreenshotsDir,
    file: `${module.prefix}-${module.key}-delete-or-status-action.png`,
    title: `${module.label} show delete or status options in the row menu`,
    subtitle: `The menu shows the available record controls while leaving shared QA data unchanged.`,
  },
]);

const flows = [
  ...authFlows,
  ...commercialFlows,
  {
    sourceDir: warehouseScreenshotsDir,
    file: '01-warehouse-list-cards.png',
    title: 'Warehouse opens as a card-based record list',
    subtitle: 'The Warehouse module lists active warehouse records with type, city, district, latitude, and longitude details.',
  },
  {
    sourceDir: warehouseScreenshotsDir,
    file: '02-add-warehouse-form.png',
    title: 'Warehouse creation opens from Add Warehouse',
    subtitle: 'The create form brings together warehouse name, city, district, latitude, and longitude.',
  },
  {
    sourceDir: warehouseScreenshotsDir,
    file: '03-quarantine-pending-click-state.png',
    title: 'Quarantine warehouse flow is still pending',
    subtitle: 'The Add Quarantine Warehouse action is visible, but it did not open a separate quarantine flow.',
    notes: 'Observed live state: clicking Add Quarantine Warehouse left the user on the Warehouse list page, so Quarantine remains pending for follow-up validation.',
  },
  {
    sourceDir: warehouseScreenshotsDir,
    file: '04-warehouse-row-actions.png',
    title: 'Warehouse records expose View, Edit, and Delete actions',
    subtitle: 'Each warehouse card has an overflow menu with record-level actions.',
  },
  {
    sourceDir: warehouseScreenshotsDir,
    file: '05-warehouse-record-details.png',
    title: 'Warehouse detail view shows record metadata',
    subtitle: 'The View action opens record details including name, type, city, district, latitude, and longitude.',
  },
  {
    sourceDir: warehouseScreenshotsDir,
    file: '06-warehouse-edit-form.png',
    title: 'Warehouse update opens from the Edit action',
    subtitle: 'The edit form loads the selected warehouse and exposes editable location and warehouse fields.',
  },
  {
    sourceDir: warehouseScreenshotsDir,
    file: '07-warehouse-delete-action-visible.png',
    title: 'Warehouse delete action was inspected safely',
    subtitle: 'The Delete option is visible in the warehouse action menu; it was not clicked to avoid destructive changes on shared QA records.',
  },
  {
    sourceDir: geofenceScreenshotsDir,
    file: '15-geofencing-list.png',
    title: 'Geofencing opens on active warehouse coverage records',
    subtitle: 'The list shows active geofence records with radius, district, warehouse, customers, search, sort, and filter controls.',
  },
  {
    sourceDir: geofenceScreenshotsDir,
    file: '18-geofencing-coordinate-details.png',
    title: 'Existing geofence coordinates can be inspected',
    subtitle: 'The View Geo Cordinates action opens the polygon coordinate list for an existing geofence record.',
  },
  {
    sourceDir: geofenceScreenshotsDir,
    file: '19-draw-geofence-entry.png',
    title: 'Draw Geofence starts with city and warehouse context',
    subtitle: 'The create flow requires a city and warehouse context before the map drawing controls become available.',
  },
  {
    sourceDir: geofenceScreenshotsDir,
    file: '14-create-known-city-warehouse-result.png',
    title: 'Warehouse coordinates are validated against city boundaries',
    subtitle: 'A warehouse creation attempt was blocked because the coordinates were outside the selected city boundary.',
    notes: 'Observed live blocker: the app validates warehouse latitude and longitude against the selected city geocoding boundary before saving.',
  },
  {
    sourceDir: geofenceScreenshotsDir,
    file: '24-new-dar-warehouse-search-result.png',
    title: 'A fresh Dar warehouse was created for geofence setup',
    subtitle: 'The QA Dar warehouse was created under a fresh Dar district so the new geofence has its own warehouse context.',
    notes: 'Created setup data: QA Dar Geo Warehouse 1785438905214 under QA Dar Geo District 1785438905214.',
  },
  {
    sourceDir: geofenceScreenshotsDir,
    file: '27-draw-form-new-warehouse-selected.png',
    title: 'The new warehouse is selected in the Draw Geofence flow',
    subtitle: 'Selecting Dar and the fresh district auto-selects the matching QA Dar warehouse and shows the map marker.',
  },
  {
    sourceDir: geofenceScreenshotsDir,
    file: '28-draw-geofence-polygon-before-finish.png',
    title: 'The geofence is drawn around the warehouse marker',
    subtitle: 'The map accepts polygon points once drawing starts, and Finish Drawing becomes available when the warehouse is inside the polygon.',
  },
  {
    sourceDir: geofenceScreenshotsDir,
    file: '29-draw-geofence-coordinate-confirmation.png',
    title: 'Geofence submission confirms the polygon coordinates',
    subtitle: 'Before submit, the app shows the selected latitude and longitude points and prompts for the geofence name.',
  },
  {
    sourceDir: geofenceScreenshotsDir,
    file: '30-new-dar-geofence-after-submit.png',
    title: 'The new Dar geofence is created successfully',
    subtitle: 'Submitting the drawn polygon creates the geofence and returns to the Geofencing list with the new record present.',
    notes: 'Created geofence: QA Dar Geofence UI 1785439110155 for QA Dar Geo Warehouse 1785438905214. The UI posted to /api/v1/geofencing/geofences.',
  },
  {
    sourceDir: geofenceScreenshotsDir,
    file: '31-new-dar-geofence-search-result-ui.png',
    title: 'The created geofence is searchable from the list',
    subtitle: 'Searching by the new geofence name returns the Dar warehouse geofence, confirming it persists in the list view.',
  },
  {
    sourceDir: userScreenshotsDir,
    file: '01-user-management-list.png',
    title: 'User Management opens on the operational list',
    subtitle: 'The landing state shows counters, tabs, search, export controls, and active users.',
  },
  {
    sourceDir: userScreenshotsDir,
    file: '02-create-user-empty-form.png',
    title: 'Create User exposes the required input set',
    subtitle: 'The form presents identity, contact, role, branch, department, and identification fields.',
  },
  {
    sourceDir: userScreenshotsDir,
    file: '03-create-user-required-validation.png',
    title: 'Empty submission triggers required-field validation',
    subtitle: 'Submitting without values highlights required fields before the request can continue.',
  },
  {
    sourceDir: userScreenshotsDir,
    file: '04-create-user-filled-form.png',
    title: 'Required create-user details can be filled end to end',
    subtitle: 'Tanzania, branch, department, role, and identification type are selected with valid contact details.',
  },
  {
    sourceDir: userScreenshotsDir,
    file: '05-created-user-search-result.png',
    title: 'Created-user lookup currently returns no visible row',
    subtitle: 'The create request is accepted, but the immediate active-list search does not surface the new email.',
  },
  {
    sourceDir: userScreenshotsDir,
    file: '06-duplicate-email-submit.png',
    title: 'Duplicate email is rejected by the backend',
    subtitle: 'A second submission for the same email returns a 400 response and an already-exists message.',
  },
  {
    sourceDir: userScreenshotsDir,
    file: '07-row-actions-menu.png',
    title: 'Row actions expose edit, activity, and status controls',
    subtitle: 'The per-user menu is reachable from the overflow button in the user table.',
  },
  {
    sourceDir: userScreenshotsDir,
    file: '08-edit-user-form.png',
    title: 'Edit User opens from the selected row',
    subtitle: 'The edit route loads the existing user form and supports review of the editable data set.',
  },
  {
    sourceDir: userScreenshotsDir,
    file: '09-deactivate-user-confirmation.png',
    title: 'Status toggle asks for confirmation before deactivation',
    subtitle: 'Moving the active slider left presents a confirmation step before changing status.',
  },
  {
    sourceDir: userScreenshotsDir,
    file: '10-deactivated-user-status.png',
    title: 'Deactivation result currently needs follow-up',
    subtitle: 'After confirmation, the inactive tab is reachable, but the UI shows no inactive row and a request-failed toast.',
  },
  {
    sourceDir: userScreenshotsDir,
    file: '11-toolbar-search-export.png',
    title: 'Toolbar controls cover search, sort, filters, and export',
    subtitle: 'The management screen includes operational controls needed for day-to-day user review.',
  },
  {
    sourceDir: managementScreenshotsDir,
    file: '01-countries-list.png',
    title: 'Countries management opens on the list view',
    subtitle: 'Country records are presented with the table and operational controls for review.',
  },
  {
    sourceDir: managementScreenshotsDir,
    file: '01-countries-create-form.png',
    title: 'Country creation starts from the add action',
    subtitle: 'The add-country flow opens from Management and presents the configured country selector.',
  },
  {
    sourceDir: managementScreenshotsDir,
    file: '02-cities-list.png',
    title: 'Cities management exposes city records',
    subtitle: 'The Cities module lists existing city data with search and table controls.',
  },
  {
    sourceDir: managementScreenshotsDir,
    file: '02-cities-create-form.png',
    title: 'City creation connects country, name, and code',
    subtitle: 'The create-city form supports mapping a city to a country with its city code.',
  },
  {
    sourceDir: managementScreenshotsDir,
    file: '03-districts-list.png',
    title: 'Districts management exposes district records',
    subtitle: 'The Districts module lists regional records under the Management navigation.',
  },
  {
    sourceDir: managementScreenshotsDir,
    file: '03-districts-create-form.png',
    title: 'District creation maps a district to a city',
    subtitle: 'The add-district flow supports selecting a city and naming the district or region.',
  },
  {
    sourceDir: managementScreenshotsDir,
    file: '04-branch-list.png',
    title: 'Branch management exposes branch records',
    subtitle: 'The Branch module provides the operational list for branch setup and review.',
  },
  {
    sourceDir: managementScreenshotsDir,
    file: '04-branch-create-form.png',
    title: 'Branch creation maps a branch to a district',
    subtitle: 'The add-branch form keeps district mapping and branch name together.',
  },
  {
    sourceDir: managementScreenshotsDir,
    file: '05-departments-list.png',
    title: 'Departments management exposes department records',
    subtitle: 'The Departments module lists department setup records and table controls.',
  },
  {
    sourceDir: managementScreenshotsDir,
    file: '05-departments-create-form.png',
    title: 'Department creation starts with the basic details',
    subtitle: 'The add-department flow opens a create form for department name and description.',
  },
  {
    sourceDir: managementScreenshotsDir,
    file: '06-reason-codes-list.png',
    title: 'Reason Codes management exposes reason records',
    subtitle: 'The Reason Codes module lists configured rejection or reason-code values.',
  },
  {
    sourceDir: managementScreenshotsDir,
    file: '06-reason-codes-create-form.png',
    title: 'Reason Code creation organizes code metadata',
    subtitle: 'The create form supports code, description, department, and module assignment.',
  },
  {
    sourceDir: managementScreenshotsDir,
    file: '13-user-management-roles-tab.png',
    title: 'Roles are managed inside User Management',
    subtitle: 'The Roles tab lists role records alongside the same Management table controls.',
  },
  {
    sourceDir: managementScreenshotsDir,
    file: '14-user-management-role-create-form.png',
    title: 'Role creation opens from the Roles tab',
    subtitle: 'The add-role flow sets up role details before permissions are assigned.',
  },
  {
    sourceDir: managementScreenshotsDir,
    file: '15-user-management-permission-groups-tab.png',
    title: 'Permission Groups are managed as a separate tab',
    subtitle: 'The Permission Groups tab exposes permission-group records and controls.',
  },
  {
    sourceDir: managementScreenshotsDir,
    file: '16-user-management-permission-group-form.png',
    title: 'Permission Group creation opens from the tab',
    subtitle: 'The add-permission-group flow sets up the group before permissions are attached.',
  },
];

const crudModules = [
  { prefix: '01', key: 'countries', label: 'Countries' },
  { prefix: '02', key: 'cities', label: 'Cities' },
  { prefix: '03', key: 'districts', label: 'Districts' },
  { prefix: '04', key: 'branch', label: 'Branch' },
  { prefix: '05', key: 'departments', label: 'Departments' },
  { prefix: '06', key: 'reason-codes', label: 'Reason Codes' },
];

for (const module of crudModules) {
  flows.push(
    {
      sourceDir: managementScreenshotsDir,
      file: `${module.prefix}-${module.key}-row-actions.png`,
      title: `${module.label} row actions support record inspection`,
      subtitle: 'The selected record exposes the available row-level actions from the list view.',
    },
    {
      sourceDir: managementScreenshotsDir,
      file: `${module.prefix}-${module.key}-edit-form.png`,
      title: `${module.label} update opens from the row action menu`,
      subtitle: 'The edit/update form opens for an existing record, showing the available update fields.',
    },
    {
      sourceDir: managementScreenshotsDir,
      file: `${module.prefix}-${module.key}-delete-action.png`,
      title: `${module.label} show delete or deactivate options in the row menu`,
      subtitle: 'The menu shows the available record controls while leaving shared QA data unchanged.',
    },
  );
}

async function writeBlob(filePath, blob) {
  await fs.writeFile(filePath, new Uint8Array(await blob.arrayBuffer()));
}

function addText(slide, text, position, style) {
  const shape = slide.shapes.add({
    geometry: 'textbox',
    position,
    fill: 'none',
    line: { style: 'solid', fill: 'none', width: 0 },
  });
  shape.text = text;
  shape.text.style = style;
  return shape;
}

async function bestImagePath(sourcePath) {
  const readablePath = path.join(readableImageDir, `${path.basename(path.dirname(sourcePath))}__${path.basename(sourcePath)}`);
  try {
    await fs.access(readablePath);
    return readablePath;
  } catch {
    return sourcePath;
  }
}

async function addScreenshotSlide(presentation, flow, index) {
  const slide = presentation.slides.add();
  slide.background.fill = '#FFFFFF';
  const textCol = { left: page.left, top: page.top, width: 300, height: 602 };
  const imageFrame = { left: 384, top: 42, width: 840, height: 636 };

  addText(slide, flow.section || 'MICROSERVICE UI WALKTHROUGH', {
    left: textCol.left,
    top: textCol.top,
    width: textCol.width,
    height: 28,
  }, { fontSize: 12, bold: true, color: green });

  addText(slide, flow.title, {
    left: textCol.left,
    top: textCol.top + 56,
    width: textCol.width,
    height: 246,
  }, { fontSize: 32, bold: true, color: deep });

  addText(slide, flow.subtitle, {
    left: textCol.left,
    top: textCol.top + 334,
    width: textCol.width,
    height: 156,
  }, { fontSize: 18, color: muted });

  const sourcePath = path.join(flow.sourceDir, flow.file);
  const displayPath = await bestImagePath(sourcePath);
  const imageBytes = await fs.readFile(displayPath);
  slide.images.add({
    blob: imageBytes,
    contentType: 'image/png',
    alt: flow.title,
    fit: 'contain',
    position: imageFrame,
  });

  slide.speakerNotes.textFrame.setText([
    `Flow: ${flow.title}`,
    flow.subtitle,
    ...(flow.notes ? [flow.notes] : []),
    `Evidence file: ${sourcePath}`,
    ...(displayPath !== sourcePath ? [`Presentation view: ${displayPath}`] : []),
  ]);
  slide.speakerNotes.setVisible(true);
}

async function main() {
  await fs.mkdir(outputDir, { recursive: true });
  for (const name of await fs.readdir(outputDir)) {
    if (/^slide-\d+\.(png|layout\.json)$/.test(name)) {
      await fs.unlink(path.join(outputDir, name));
    }
  }

  await fs.writeFile(
    path.join(outputDir, 'source-notes.txt'),
    [
      'Sources:',
      `- Live QA frontend: https://micro-dev.itibari.io/system/user-management`,
      `- Auth visual evidence: ${authScreenshotsDir}`,
      `- Commercials visual evidence: ${commercialsScreenshotsDir}`,
      `- Warehouse visual evidence: ${warehouseScreenshotsDir}`,
      `- Geofencing visual evidence: ${geofenceScreenshotsDir}`,
      `- User Management visual evidence: ${userScreenshotsDir}`,
      `- Management master-data visual evidence: ${managementScreenshotsDir}`,
      '- No external research claims were used.',
    ].join('\n'),
  );

  const presentation = Presentation.create({ slideSize });

  const cover = presentation.slides.add();
  cover.background.fill = pale;
  addText(cover, 'Itibari Microservice UI', {
    left: page.left,
    top: 76,
    width: 560,
    height: 48,
  }, { fontSize: 24, bold: true, color: green });
  addText(cover, 'Microservice UI walkthrough', {
    left: page.left,
    top: 168,
    width: 900,
    height: 150,
  }, { fontSize: 52, bold: true, color: deep });
  addText(cover, 'A guided view of the main Microservice UI flows across authentication, Commercials, Warehouse, Geofencing, User Management, master data, Roles, and Permission Groups.', {
    left: page.left,
    top: 342,
    width: 860,
    height: 96,
  }, { fontSize: 24, color: muted });
  addText(cover, 'Environment: micro-dev.itibari.io', {
    left: page.left,
    top: 586,
    width: 480,
    height: 32,
  }, { fontSize: 16, bold: true, color: deep });
  cover.speakerNotes.textFrame.setText([
    'Purpose: provide a presentation-ready walkthrough of the Microservice UI flows.',
    'Evidence was gathered from the live QA frontend using the authenticated Playwright storage state.',
  ]);
  cover.speakerNotes.setVisible(true);

  for (let index = 0; index < flows.length; index += 1) {
    await addScreenshotSlide(presentation, flows[index], index + 1);
  }

  for (const [index, slide] of presentation.slides.items.entries()) {
    const stem = `slide-${String(index + 1).padStart(2, '0')}`;
    await writeBlob(path.join(outputDir, `${stem}.png`), await presentation.export({ slide, format: 'png', scale: 1 }));
    await fs.writeFile(path.join(outputDir, `${stem}.layout.json`), await (await slide.export({ format: 'layout' })).text());
  }

  await writeBlob(path.join(outputDir, 'deck-montage.webp'), await presentation.export({ format: 'webp', montage: true, scale: 1 }));
  const pptx = await PresentationFile.exportPptx(presentation);
  await pptx.save(finalPptx);
  console.log(finalPptx);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
