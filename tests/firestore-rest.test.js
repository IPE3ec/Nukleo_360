const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(
  path.join(__dirname, "../google-apps-script/Firestore.gs"),
  "utf8"
);

function createFirestoreContext(fetch) {
  const calls = [];
  const context = {
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (name) => name === "FIRESTORE_PROJECT_ID" ? "ipe3-engineering" : null,
      }),
    },
    ScriptApp: { getOAuthToken: () => "test-oauth-token" },
    UrlFetchApp: {
      fetch: (url, options) => {
        calls.push({ url, options });
        return fetch(url, options);
      },
    },
  };
  vm.createContext(context);
  vm.runInContext(source, context);
  return { context, calls };
}

function response(status, body = {}) {
  return {
    getResponseCode: () => status,
    getContentText: () => JSON.stringify(body),
  };
}

test("Firestore values round-trip without losing supported field types", () => {
  const { context } = createFirestoreContext(() => response(200));
  const record = {
    id: "license-1",
    email: "optica@example.com",
    annualPrice: 240,
    active: true,
    metadata: { tags: ["trial", "annual"], optional: null },
  };
  const encoded = context.encodeAlmaFirestoreFields_(record);
  const decoded = context.decodeAlmaFirestoreFields_(encoded);
  assert.deepEqual(JSON.parse(JSON.stringify(decoded)), record);
});

test("Firestore requests use the configured project and OAuth token", () => {
  const { context, calls } = createFirestoreContext(() => response(200, { documents: [] }));
  context.almaFirestoreRequest_("get", "/almaLicenses?pageSize=1000");
  assert.match(calls[0].url, /projects\/ipe3-engineering\/databases\/\(default\)\/documents\/almaLicenses/);
  assert.equal(calls[0].options.headers.Authorization, "Bearer test-oauth-token");
});

test("Firestore 404 is nullable only for explicitly optional reads", () => {
  const { context } = createFirestoreContext(() => response(404, { error: { message: "missing" } }));
  assert.equal(context.almaFirestoreRequest_("get", "/almaLicenses/license-1", undefined, true), null);
  assert.throws(
    () => context.almaFirestoreRequest_("get", "/almaLicenses"),
    /Firestore respondió HTTP 404/
  );
});

test("migration creates documents only when they are still missing", () => {
  const { context, calls } = createFirestoreContext(() => response(200));
  context.createAlmaDevelopmentLicenseInFirestore_({ id: "license-1", email: "optica@example.com" });
  assert.match(calls[0].url, /\/almaLicenses\/license-1\?currentDocument\.exists=false$/);
});

test("migration preview counts missing and conflicting license records without writing", () => {
  const { context } = createFirestoreContext(() => response(200));
  const sourceRecords = [
    { id: "license-1", application: "IPE3 Control Óptico", customer: "Optica Uno" },
    { id: "license-2", application: "IPE3 Control Óptico", customer: "Optica Dos" },
    { id: "license-3", application: "IPE3 Control Óptico", customer: "Optica Tres" },
  ];
  const destinationRecords = [
    { id: "license-1", application: "IPE3 Control Óptico", customer: "Optica Uno" },
    { id: "license-3", application: "IPE3 Control Óptico", customer: "Dato diferente" },
  ];
  let writes = 0;
  context.getAlmaDevelopmentMigrationSource_ = () => sourceRecords;
  context.listAlmaDevelopmentLicensesFromFirestore_ = () => destinationRecords;
  context.normalizeAlmaManagementRecord_ = (_module, record) => record;
  context.batchUpsertAlmaDevelopmentLicensesInFirestore_ = () => { writes += 1; };

  const preview = context.previewAlmaDevelopmentLicenseMigration();
  assert.equal(preview.sourceCount, 3);
  assert.equal(preview.destinationCount, 2);
  assert.equal(preview.matchingCount, 1);
  assert.equal(preview.missingCount, 1);
  assert.equal(preview.conflictCount, 1);
  assert.equal(writes, 0);
  assert.throws(() => context.migrateAlmaDevelopmentLicensesToFirestore(), /Migración detenida/);
  assert.equal(writes, 0);
});

test("migration writes only missing licenses and leaves matching documents intact", () => {
  const { context } = createFirestoreContext(() => response(200));
  const sourceRecords = [
    { id: "license-1", application: "IPE3 Control Óptico", customer: "Optica Uno" },
    { id: "license-2", application: "IPE3 Control Óptico", customer: "Optica Dos" },
  ];
  const destinationRecords = [sourceRecords[0]];
  const written = [];
  context.getAlmaDevelopmentMigrationSource_ = () => sourceRecords;
  context.listAlmaDevelopmentLicensesFromFirestore_ = () => destinationRecords;
  context.getAlmaDevelopmentLicenseFromFirestore_ = (id) =>
    destinationRecords.find((record) => record.id === id) || null;
  context.createAlmaDevelopmentLicenseInFirestore_ = (record) => {
    written.push(record);
    destinationRecords.push(record);
  };
  context.normalizeAlmaManagementRecord_ = (_module, record) => record;

  const result = context.migrateAlmaDevelopmentLicensesToFirestore();
  assert.deepEqual(written.map((record) => record.id), ["license-2"]);
  assert.equal(result.migratedCount, 1);
  assert.equal(result.sourceCount, 2);
  assert.equal(result.destinationCount, 2);
});

test("migration stops rather than overwriting a conflict found after the preview", () => {
  const { context } = createFirestoreContext(() => response(200));
  const sourceRecord = { id: "license-1", application: "IPE3 Control Óptico", customer: "Optica Uno" };
  let writes = 0;
  context.getAlmaDevelopmentMigrationSource_ = () => [sourceRecord];
  context.listAlmaDevelopmentLicensesFromFirestore_ = () => [];
  context.getAlmaDevelopmentLicenseFromFirestore_ = () => ({
    id: "license-1",
    application: "IPE3 Control Óptico",
    customer: "Registro concurrente",
  });
  context.createAlmaDevelopmentLicenseInFirestore_ = () => { writes += 1; };
  context.normalizeAlmaManagementRecord_ = (_module, record) => record;

  assert.throws(
    () => context.migrateAlmaDevelopmentLicensesToFirestore(),
    /cambió después de la vista previa/
  );
  assert.equal(writes, 0);
});
