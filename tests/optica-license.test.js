const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(
  path.join(__dirname, "../google-apps-script/Code.gs"),
  "utf8"
);

function createContext(licenses = [], options = {}) {
  const context = {
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (name) => name === "CONTROL_OPTICO_LICENSE_SECRET"
          ? "s".repeat(40)
          : options.scriptProperties?.[name] || "",
      }),
    },
    Session: {
      getScriptTimeZone: () => "America/Guayaquil",
      getEffectiveUser: () => ({ getEmail: () => options.effectiveAccount || "" }),
    },
    Utilities: {
      formatDate: () => "2026-12-22",
      getUuid: () => "generated-license-id",
    },
  };
  vm.createContext(context);
  vm.runInContext(source, context);
  context.matchesControlOpticoSecret_ = () => true;
  context.listAlmaDevelopmentLicensesFromFirestore_ = () => licenses;
  return context;
}

function createProvisioningDrive(context, parentSharingAccess = "PRIVATE") {
  const files = new Map();
  let nextId = 0;
  const iterator = (items) => {
    let index = 0;
    return {
      hasNext: () => index < items.length,
      next: () => items[index++],
    };
  };
  const makeFolder = (id, name, parent = null, sharingAccess = "PRIVATE") => {
    const folder = {
      getId: () => id,
      getName: () => name,
      getDescription: () => folder.description || "",
      setDescription: (description) => { folder.description = description; },
      getSharingAccess: () => sharingAccess,
      getOwner: () => ({ getEmail: () => "storage@example.com" }),
      getFoldersByName: (search) => iterator(folder.folders.filter((item) => item.getName() === search)),
      getFilesByName: (search) => iterator(folder.files.filter((item) => item.getName() === search)),
      createFolder: (childName) => {
        const child = makeFolder(`folder_copy_${String(++nextId).padStart(12, "0")}`, childName, folder);
        folder.folders.push(child);
        return child;
      },
      folders: [],
      files: [],
    };
    if (parent) folder.parent = parent;
    return folder;
  };
  const makeFile = (id, name, parent = null, description = "") => {
    const file = {
      getId: () => id,
      getName: () => name,
      getDescription: () => description || file.description || "",
      setDescription: (value) => { file.description = value; },
      getMimeType: () => "application/vnd.google-apps.spreadsheet",
      getSharingAccess: () => "PRIVATE",
      getOwner: () => ({ getEmail: () => "storage@example.com" }),
      makeCopy: (copyName, destination) => {
        const copy = makeFile(`sheet_copy_${String(++nextId).padStart(12, "0")}`, copyName, destination);
        destination.files.push(copy);
        files.set(copy.getId(), copy);
        return copy;
      },
      getParents: () => iterator(parent ? [parent] : []),
    };
    if (parent) file.parent = parent;
    return file;
  };
  const parent = makeFolder("parent_folder_1234567890", "Private root", null, parentSharingAccess);
  const clinical = makeFile("clinical_template_id_123456789", "Clinical template");
  const operations = makeFile("operations_template_id_123456", "Operations template");
  files.set(clinical.getId(), clinical);
  files.set(operations.getId(), operations);
  context.DriveApp = {
    Access: { PRIVATE: "PRIVATE" },
    getFolderById: (id) => id === parent.getId()
      ? parent
      : [...parent.folders, ...parent.folders.flatMap((folder) => folder.folders)].find((folder) => folder.getId() === id),
    getFileById: (id) => files.get(id),
  };
  context.MimeType = { GOOGLE_SHEETS: "application/vnd.google-apps.spreadsheet" };
  return { parent, files };
}

function trialLicense(overrides = {}) {
  return {
    id: "trial-license",
    application: "IPE3 Control Óptico",
    customer: "Óptica Demo",
    opticaId: "optica_demo",
    email: "optica@example.com",
    plan: "Demo gratuita",
    billingPeriod: "Prueba",
    price: 0,
    startDate: "2026-12-22",
    endDate: "2026-12-31",
    status: "Activa",
    paymentStatus: "Prueba",
    driveFolderId: "folder_id_1234567890",
    clinicalSpreadsheetId: "clinical_spreadsheet_id_123456",
    operationsSpreadsheetId: "operations_spreadsheet_id_123456",
    ...overrides,
  };
}

function licenseStatus(context) {
  return context.handleControlOpticoLicenseRequest_({
    action: "licenseStatus",
    secret: "test-secret",
    email: "optica@example.com",
    opticaId: "optica_demo",
  });
}

test("an active 10-day trial is licensed when private resources are configured", () => {
  const context = createContext([trialLicense()]);
  const result = licenseStatus(context);

  assert.equal(result.licensed, true);
  assert.deepEqual(JSON.parse(JSON.stringify(result.trial)), {
    startsAt: "2026-12-22",
    expiresAt: "2026-12-31",
    days: 10,
  });
});

test("an expired trial is blocked with a trial-specific reason", () => {
  const context = createContext([trialLicense({
    startDate: "2026-12-01",
    endDate: "2026-12-10",
  })]);

  assert.equal(licenseStatus(context).reason, "trial_expired");
});

test("an unpaid paid license remains blocked", () => {
  const context = createContext([trialLicense({
    plan: "Básico / Emprendedor",
    billingPeriod: "Anual",
    price: 240,
    annualPrice: 240,
    paymentStatus: "Pendiente",
  })]);

  assert.equal(licenseStatus(context).reason, "payment_pending");
});

test("malformed trial periods fail closed", () => {
  const context = createContext([trialLicense({ endDate: "2027-01-01" })]);

  assert.equal(licenseStatus(context).reason, "invalid_dates");
});

test("legacy annual prices normalize without changing the stored plan", () => {
  const context = createContext();
  const record = context.normalizeAlmaManagementRecord_("development", {
    application: "IPE3 Control Óptico",
    customer: "Óptica Uno",
    opticaId: "optica_uno",
    email: "uno@example.com",
    plan: "Básico / Emprendedor",
    annualPrice: 240,
    status: "Activa",
    paymentStatus: "Pagado",
    startDate: "2026-12-22",
    endDate: "2027-12-21",
    driveFolderId: "folder_id_1234567890",
    clinicalSpreadsheetId: "clinical_spreadsheet_id_123456",
    operationsSpreadsheetId: "operations_spreadsheet_id_123456",
  });

  assert.equal(record.billingPeriod, "Anual");
  assert.equal(record.price, 240);
  assert.equal(record.annualPrice, 240);
});

test("development licenses reject attempts to change the application", () => {
  const context = createContext();
  assert.throws(() => context.normalizeAlmaManagementRecord_("development", {
    application: "Otra aplicación",
    customer: "Óptica Uno",
    opticaId: "optica_uno",
    email: "uno@example.com",
    plan: "Básico / Emprendedor",
    billingPeriod: "Anual",
    price: 240,
    status: "Pendiente de pago",
    paymentStatus: "Pendiente",
    startDate: "2026-12-22",
    endDate: "2027-12-21",
    driveFolderId: "folder_id_1234567890",
    clinicalSpreadsheetId: "clinical_spreadsheet_id_123456",
    operationsSpreadsheetId: "operations_spreadsheet_id_123456",
  }), /fijada en IPE3 Control Óptico/);
});

test("monthly subscriptions accept an explicitly approved price", () => {
  const context = createContext();
  const record = context.normalizeAlmaManagementRecord_("development", {
    application: "IPE3 Control Óptico",
    customer: "Óptica Uno",
    opticaId: "optica_uno",
    email: "uno@example.com",
    plan: "Básico / Emprendedor",
    billingPeriod: "Mensual",
    price: 35,
    status: "Pendiente de pago",
    paymentStatus: "Pendiente",
    startDate: "2026-12-22",
    endDate: "2027-01-21",
    driveFolderId: "folder_id_1234567890",
    clinicalSpreadsheetId: "clinical_spreadsheet_id_123456",
    operationsSpreadsheetId: "operations_spreadsheet_id_123456",
  });

  assert.equal(record.billingPeriod, "Mensual");
  assert.equal(record.price, 35);
  assert.equal(record.annualPrice, "");
});

test("demo license records must span exactly ten calendar days", () => {
  const context = createContext();
  assert.throws(() => context.normalizeAlmaManagementRecord_("development", {
    application: "IPE3 Control Óptico",
    customer: "Óptica Demo",
    opticaId: "optica_demo",
    email: "optica@example.com",
    plan: "Demo gratuita",
    billingPeriod: "Prueba",
    price: 0,
    startDate: "2026-12-22",
    endDate: "2026-12-30",
    status: "Activa",
    paymentStatus: "Prueba",
    driveFolderId: "folder_id_1234567890",
    clinicalSpreadsheetId: "clinical_spreadsheet_id_123456",
    operationsSpreadsheetId: "operations_spreadsheet_id_123456",
  }), /exactamente 10 días calendario/);
});

test("Control Óptico registration stores the optical business profile", () => {
  const context = createContext();
  let saved;
  context.saveControlOpticaAccessRequest_ = (email, name, profile) => {
    saved = { email, name, profile };
    return { success: true };
  };

  const result = context.handleControlOpticoLicenseRequest_({
    action: "registerOpticaProfile",
    secret: "test-secret",
    email: "optica@example.com",
    name: "Responsable",
    opticaName: "Óptica Demo",
    phone: "+593 99 123 4567",
  });

  assert.equal(result.success, true);
  assert.deepEqual(JSON.parse(JSON.stringify(saved)), {
    email: "optica@example.com",
    name: "Responsable",
    profile: { opticaName: "Óptica Demo", phone: "+593 99 123 4567" },
  });
});

test("optical registration updates the pending request without creating duplicates", () => {
  const context = createContext();
  const rows = [];
  const sheet = {
    getLastRow: () => rows.length + 1,
    getRange(row, column, rowCount, columnCount) {
      return {
        getDisplayValues: () => rows.slice(row - 2, row - 2 + rowCount)
          .map((values) => Array.from({ length: columnCount }, (_, index) => values[column - 1 + index] || "")),
        setValue: (value) => { rows[row - 2][column - 1] = value; },
        setValues: (values) => values.forEach((valuesRow, rowIndex) =>
          valuesRow.forEach((value, columnIndex) => {
            rows[row - 2 + rowIndex][column - 1 + columnIndex] = value;
          })
        ),
      };
    },
    appendRow: (values) => rows.push(values.slice()),
  };
  context.getControlOpticaAccessRequestsSheet_ = () => sheet;
  context.LockService = {
    getScriptLock: () => ({ waitLock() {}, releaseLock() {} }),
  };
  context.safeSheetText_ = (value) => value;
  context.deliverAlmaNotifications_ = () => ({ errors: [] });
  context.getAlmaManagementSuperadmins_ = () => [];

  context.saveControlOpticaAccessRequest_("optica@example.com", "Responsable");
  context.saveControlOpticaAccessRequest_("optica@example.com", "Responsable", {
    opticaName: "Óptica Demo",
    phone: "+593 99 123 4567",
  });
  const result = context.listControlOpticaAccessRequests_();

  assert.equal(rows.length, 1);
  assert.equal(result.requests[0].opticaName, "Óptica Demo");
  assert.equal(result.requests[0].phone, "+593 99 123 4567");
});

test("demo provisioning creates private sheets, starts ten days, and stores generated IDs", () => {
  const licenses = [];
  const scriptProperties = {
    CONTROL_OPTICO_STORAGE_ACCOUNT_EMAIL: "storage@example.com",
    CONTROL_OPTICO_BASE_FOLDER_ID: "parent_folder_1234567890",
    CONTROL_OPTICO_CLINICAL_TEMPLATE_ID: "clinical_template_id_123456789",
    CONTROL_OPTICO_OPERATIONS_TEMPLATE_ID: "operations_template_id_123456",
  };
  const context = createContext(licenses, { scriptProperties, effectiveAccount: "storage@example.com" });
  const { parent, files } = createProvisioningDrive(context);
  context.getAlmaDevelopmentLicenseFromFirestore_ = (id) => licenses.find((license) => license.id === id) || null;
  context.upsertAlmaManagementRecord_ = (module, record) => {
    assert.equal(module, "development");
    licenses.push(record);
  };

  const result = context.createControlOpticaDemoLicense_({
    id: "demo-optica-1",
    customer: "Óptica Demo",
    opticaId: "optica_demo",
    email: "demo@example.com",
  });

  assert.equal(result.record.startDate, "2026-12-22");
  assert.equal(result.record.endDate, "2026-12-31");
  assert.equal(result.record.paymentStatus, "Prueba");
  assert.match(result.record.driveFolderId, /^https:\/\/drive\.google\.com\/drive\/folders\//);
  assert.match(result.record.clinicalSpreadsheetId, /^https:\/\/docs\.google\.com\/spreadsheets\/d\//);
  assert.match(result.record.operationsSpreadsheetId, /^https:\/\/docs\.google\.com\/spreadsheets\/d\//);
  assert.equal(licenses.length, 1);
  assert.equal(parent.folders.length, 1);
  assert.equal(parent.folders[0].getSharingAccess(), "PRIVATE");
  assert.equal(parent.folders[0].files.length, 2);
  assert.equal(files.size, 4);

  const retry = context.createControlOpticaDemoLicense_({
    id: "demo-optica-1",
    customer: "Óptica Demo",
    opticaId: "optica_demo",
    email: "demo@example.com",
  });
  assert.equal(retry.alreadyProvisioned, true);
  assert.equal(parent.folders[0].files.length, 2);
});

test("demo provisioning refuses a shared destination folder", () => {
  const licenses = [];
  const scriptProperties = {
    CONTROL_OPTICO_STORAGE_ACCOUNT_EMAIL: "storage@example.com",
    CONTROL_OPTICO_BASE_FOLDER_ID: "parent_folder_1234567890",
    CONTROL_OPTICO_CLINICAL_TEMPLATE_ID: "clinical_template_id_123456789",
    CONTROL_OPTICO_OPERATIONS_TEMPLATE_ID: "operations_template_id_123456",
  };
  const context = createContext(licenses, { scriptProperties, effectiveAccount: "storage@example.com" });
  const { parent } = createProvisioningDrive(context, "ANYONE_WITH_LINK");
  context.getAlmaDevelopmentLicenseFromFirestore_ = () => null;
  context.upsertAlmaManagementRecord_ = () => assert.fail("A shared folder must not create a license.");

  assert.throws(() => context.createControlOpticaDemoLicense_({
    id: "demo-optica-2",
    customer: "Óptica Demo",
    opticaId: "optica_demo_2",
    email: "demo2@example.com",
  }), /debe ser privada/);
  assert.equal(parent.folders.length, 0);
  assert.equal(licenses.length, 0);
});

test("demo provisioning refuses to run under a different Google account", () => {
  const scriptProperties = {
    CONTROL_OPTICO_STORAGE_ACCOUNT_EMAIL: "storage@example.com",
    CONTROL_OPTICO_BASE_FOLDER_ID: "parent_folder_1234567890",
    CONTROL_OPTICO_CLINICAL_TEMPLATE_ID: "clinical_template_id_123456789",
    CONTROL_OPTICO_OPERATIONS_TEMPLATE_ID: "operations_template_id_123456",
  };
  const context = createContext([], { scriptProperties, effectiveAccount: "other@example.com" });
  const { parent } = createProvisioningDrive(context);
  context.getAlmaDevelopmentLicenseFromFirestore_ = () => null;

  assert.throws(() => context.createControlOpticaDemoLicense_({
    id: "demo-optica-2",
    customer: "Óptica Demo",
    opticaId: "optica_demo_2",
    email: "demo2@example.com",
  }), /cuenta operativa/);
  assert.equal(parent.folders.length, 0);
});

test("paid conversion copies demo sheets to a new private folder and keeps the demo", () => {
  const licenses = [];
  const scriptProperties = {
    CONTROL_OPTICO_STORAGE_ACCOUNT_EMAIL: "storage@example.com",
    CONTROL_OPTICO_BASE_FOLDER_ID: "parent_folder_1234567890",
    CONTROL_OPTICO_CLINICAL_TEMPLATE_ID: "clinical_template_id_123456789",
    CONTROL_OPTICO_OPERATIONS_TEMPLATE_ID: "operations_template_id_123456",
  };
  const context = createContext(licenses, { scriptProperties, effectiveAccount: "storage@example.com" });
  const { parent } = createProvisioningDrive(context);
  context.getAlmaDevelopmentLicenseFromFirestore_ = (id) => licenses.find((license) => license.id === id) || null;
  context.upsertAlmaManagementRecord_ = (module, record) => {
    assert.equal(module, "development");
    const index = licenses.findIndex((license) => license.id === record.id);
    if (index >= 0) licenses[index] = record;
    else licenses.push(record);
  };
  const demo = context.createControlOpticaDemoLicense_({
    id: "demo-optica-3",
    customer: "Óptica Demo",
    opticaId: "optica_demo_3",
    email: "demo3@example.com",
  });
  const paidInput = {
    ...JSON.parse(JSON.stringify(demo.record)),
    plan: "Básico / Emprendedor",
    billingPeriod: "Anual",
    price: 240,
    annualPrice: 240,
    startDate: "2027-01-01",
    endDate: "2027-12-31",
    status: "Activa",
    paymentStatus: "Pendiente",
  };
  assert.throws(() => context.convertControlOpticaDemoToPaidBase_(paidInput), /Confirma el pago/);
  assert.equal(parent.folders.length, 1);

  const paid = context.convertControlOpticaDemoToPaidBase_({
    ...paidInput,
    paymentStatus: "Pagado",
  });

  assert.equal(parent.folders.length, 2);
  assert.equal(parent.folders[0].getName().startsWith("DEMO - "), true);
  assert.equal(parent.folders[1].getName().startsWith("PAGADA - "), true);
  assert.equal(parent.folders[0].files.length, 2);
  assert.equal(parent.folders[1].files.length, 2);
  assert.notEqual(paid.record.driveFolderId, demo.record.driveFolderId);
  assert.notEqual(paid.record.clinicalSpreadsheetId, demo.record.clinicalSpreadsheetId);
  assert.equal(licenses[0].paymentStatus, "Pagado");

  const retry = context.convertControlOpticaDemoToPaidBase_(paid.record);
  assert.equal(retry.alreadyProvisioned, true);
  assert.equal(parent.folders.length, 2);
});
