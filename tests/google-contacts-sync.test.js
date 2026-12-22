const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const sourcePath = path.join(__dirname, "..", "google-apps-script", "GoogleContacts.gs");
const context = {};
vm.runInNewContext(fs.readFileSync(sourcePath, "utf8"), context, { filename: sourcePath });

function googleContact(overrides = {}) {
  return {
    resourceName: "people/contact-1",
    names: [{ displayName: "Ana Pérez" }],
    organizations: [{ name: "Acme", metadata: { primary: true } }],
    emailAddresses: [{ value: "ana@acme.example", metadata: { primary: true } }],
    phoneNumbers: [{ value: "+593 99 111 2222", metadata: { primary: true } }],
    ...overrides,
  };
}

test("links matching contacts and fills only empty CRM fields on first sync", () => {
  const plan = context.planAlmaGoogleContactsSync_(
    [googleContact()],
    [{ id: "client-1", name: "Acme", organization: "", email: "ana@acme.example", phone: "", status: "Prospecto" }]
  );

  assert.equal(plan.actions.length, 1);
  assert.equal(plan.actions[0].type, "link");
  assert.equal(plan.actions[0].nextClientFields.organization, "Ana Pérez");
  assert.equal(plan.actions[0].nextClientFields.phone, "+593 99 111 2222");
  assert.deepEqual(Array.from(plan.actions[0].conflictFields), []);
});

test("updates the unchanged side when only Google Contacts changed", () => {
  const snapshot = JSON.stringify({
    client: { name: "Acme", organization: "Ana Pérez", email: "ana@acme.example", phone: "" },
    google: { name: "Acme", organization: "Ana Pérez", email: "ana@acme.example", phone: "" },
  });
  const contact = googleContact({ names: [{ displayName: "Bea Pérez" }], phoneNumbers: [] });
  const client = {
    id: "client-1",
    name: "Acme",
    organization: "Ana Pérez",
    email: "ana@acme.example",
    phone: "",
    googleResourceName: "people/contact-1",
    googleSyncSnapshot: snapshot,
    googleSyncConflicts: "[]",
  };
  const plan = context.planAlmaGoogleContactsSync_([contact], [client]);

  assert.equal(plan.actions[0].nextClientFields.organization, "Bea Pérez");
  assert.deepEqual(Array.from(plan.actions[0].clientChanges), ["organization"]);
  assert.deepEqual(Array.from(plan.actions[0].conflictFields), []);
});

test("leaves simultaneous conflicting edits for manual review", () => {
  const snapshot = JSON.stringify({
    client: { name: "Acme", organization: "Ana Pérez", email: "ana@acme.example", phone: "" },
    google: { name: "Acme", organization: "Ana Pérez", email: "ana@acme.example", phone: "" },
  });
  const contact = googleContact({ names: [{ displayName: "Carla Pérez" }], phoneNumbers: [] });
  const client = {
    id: "client-1",
    name: "Acme",
    organization: "Bea Pérez",
    email: "ana@acme.example",
    phone: "",
    googleResourceName: "people/contact-1",
    googleSyncSnapshot: snapshot,
    googleSyncConflicts: "[]",
  };
  const plan = context.planAlmaGoogleContactsSync_([contact], [client]);

  assert.deepEqual(Array.from(plan.actions[0].conflictFields), ["organization"]);
  assert.deepEqual(Array.from(plan.actions[0].clientChanges), []);
  assert.deepEqual(Array.from(plan.actions[0].googleChanges), []);
});

test("does not recreate a CRM client whose linked Google contact is missing", () => {
  const plan = context.planAlmaGoogleContactsSync_([], [{
    id: "client-1",
    name: "Acme",
    email: "ana@acme.example",
    googleResourceName: "people/deleted-contact",
  }]);

  assert.equal(plan.staleLinks, 1);
  assert.equal(plan.actions.length, 0);
});

test("does not guess when an email matches multiple CRM clients", () => {
  const plan = context.planAlmaGoogleContactsSync_([googleContact()], [
    { id: "client-1", name: "Acme 1", email: "ana@acme.example" },
    { id: "client-2", name: "Acme 2", email: "ana@acme.example" },
  ]);

  assert.equal(plan.actions.length, 0);
  assert.equal(plan.conflicts.length, 1);
});

test("does not relink a CRM client to a different Google resource by email alone", () => {
  const plan = context.planAlmaGoogleContactsSync_([googleContact()], [{
    id: "client-1",
    name: "Acme",
    email: "ana@acme.example",
    googleResourceName: "people/previous-contact",
  }]);

  assert.equal(plan.actions.length, 0);
  assert.equal(plan.staleLinks, 1);
  assert.equal(plan.conflicts[0].fields[0], "Google contact link");
});

test("does not import duplicate Google contacts as separate CRM clients", () => {
  const plan = context.planAlmaGoogleContactsSync_([
    googleContact(),
    googleContact({ resourceName: "people/contact-2" }),
  ], []);

  assert.equal(plan.actions.length, 0);
  assert.equal(plan.conflicts.length, 2);
});
