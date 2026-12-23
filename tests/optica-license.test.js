const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(
  path.join(__dirname, "../google-apps-script/Code.gs"),
  "utf8"
);

function createContext(licenses = []) {
  const context = {
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (name) => name === "CONTROL_OPTICO_LICENSE_SECRET" ? "s".repeat(40) : "",
      }),
    },
    Session: { getScriptTimeZone: () => "America/Guayaquil" },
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
