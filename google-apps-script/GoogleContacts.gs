const ALMA_GOOGLE_CONTACT_SYNC_FIELDS_ = ["name", "organization", "email", "phone"];
const ALMA_GOOGLE_CONTACT_PERSON_FIELDS_ = "metadata,names,emailAddresses,phoneNumbers,organizations";

function authorizeAlmaGoogleContactsAccess() {
  const accountEmail = getAlmaGoogleContactsAccount_();
  requestAlmaGooglePeopleApi_("GET", "/v1/people/me/connections", {
    personFields: "metadata",
    sources: "READ_SOURCE_TYPE_CONTACT",
    pageSize: 1,
  });
  return "Google Contacts autorizado para " + accountEmail + ".";
}

function previewAlmaGoogleContactsSync_() {
  const accountEmail = getAlmaGoogleContactsAccount_();
  const contacts = listAlmaGoogleContacts_();
  const clients = getAlmaManagementRecords_().clients;
  const plan = planAlmaGoogleContactsSync_(contacts, clients);
  return {
    success: true,
    accountEmail: accountEmail,
    totalContacts: contacts.length,
    imports: plan.imports,
    creates: plan.creates,
    updatesGoogle: plan.updatesGoogle,
    updatesClients: plan.updatesClients,
    conflicts: plan.conflicts,
    staleLinks: plan.staleLinks,
    skipped: plan.skipped,
  };
}

function syncAlmaGoogleContacts_(expectedAccountEmail) {
  const accountEmail = getAlmaGoogleContactsAccount_();
  if (normalizeAlmaGoogleContactEmail_(expectedAccountEmail) !== normalizeAlmaGoogleContactEmail_(accountEmail)) {
    throw new Error("La cuenta de Google Contacts cambió después de la vista previa. Vuelve a revisar la cuenta y los cambios.");
  }

  const contacts = listAlmaGoogleContacts_();
  const clients = getAlmaManagementRecords_().clients;
  const plan = planAlmaGoogleContactsSync_(contacts, clients);
  const result = {
    success: true,
    accountEmail: accountEmail,
    totalContacts: contacts.length,
    imported: 0,
    createdGoogle: 0,
    updatedGoogle: 0,
    updatedClients: 0,
    linked: 0,
    conflictCount: plan.conflicts.length,
    conflicts: plan.conflicts.slice(0, 10),
    staleLinks: plan.staleLinks,
    skipped: plan.skipped,
    errors: [],
  };

  plan.actions.forEach(function (action) {
    try {
      if (action.type === "import") {
        const now = new Date().toISOString();
        const imported = normalizeAlmaManagementRecord_("clients", {
          id: Utilities.getUuid(),
          name: action.nextClientFields.name,
          organization: action.nextClientFields.organization,
          email: action.nextClientFields.email,
          phone: action.nextClientFields.phone,
          status: "Prospecto",
          googleResourceName: action.person.resourceName,
          googleSyncSnapshot: JSON.stringify({
            client: copyAlmaGoogleContactFields_(action.nextClientFields),
            google: copyAlmaGoogleContactFields_(action.googleFields),
          }),
          googleSyncConflicts: "[]",
          createdAt: now,
          updatedAt: now,
        });
        upsertAlmaManagementRecord_("clients", imported);
        result.imported += 1;
        return;
      }

      let person = action.person;
      if (action.type === "create") {
        person = createAlmaGoogleContact_(action.client);
        if (!person.resourceName) throw new Error("Google no devolvió el identificador del contacto creado.");
        result.createdGoogle += 1;
      } else if (action.googleChanges.length) {
        person = updateAlmaGoogleContact_(person, action.client, action.googleChanges);
        result.updatedGoogle += 1;
      }
      if (!person.resourceName) throw new Error("Google no devolvió el identificador del contacto sincronizado.");

      const googleFields = mapAlmaGoogleContactFields_(person);
      const conflictSet = action.conflictFields;
      const snapshot = { client: {}, google: {} };
      ALMA_GOOGLE_CONTACT_SYNC_FIELDS_.forEach(function (field) {
        if (conflictSet.indexOf(field) >= 0) {
          snapshot.client[field] = action.nextSnapshot.client[field] || "";
          snapshot.google[field] = action.nextSnapshot.google[field] || "";
        } else {
          snapshot.client[field] = action.nextClientFields[field] || "";
          snapshot.google[field] = googleFields[field] || "";
        }
      });

      const nextRecord = Object.assign({}, action.client, action.nextClientFields, {
        googleResourceName: person.resourceName,
        googleSyncSnapshot: JSON.stringify(snapshot),
        googleSyncConflicts: JSON.stringify(conflictSet),
      });
      const oldSnapshot = parseAlmaGoogleContactSnapshot_(action.client.googleSyncSnapshot, action.client.id);
      const oldConflicts = parseAlmaGoogleContactConflicts_(action.client.googleSyncConflicts, action.client.id);
      const needsSave = action.type === "create" ||
        action.client.googleResourceName !== person.resourceName ||
        action.clientChanges.length > 0 ||
        JSON.stringify(oldSnapshot) !== JSON.stringify(snapshot) ||
        JSON.stringify(oldConflicts) !== JSON.stringify(conflictSet);

      if (needsSave) {
        upsertAlmaManagementRecord_("clients", normalizeAlmaManagementRecord_("clients", nextRecord));
      }
      if (action.type === "link") result.linked += 1;
      if (action.clientChanges.length) result.updatedClients += 1;
    } catch (error) {
      const label = action.client?.name || action.nextClientFields?.name || action.person?.resourceName || "Contacto";
      result.errors.push(label + ": " + (error.message || String(error)));
    }
  });

  return result;
}

function planAlmaGoogleContactsSync_(contacts, clients) {
  const clientsByGoogleResource = {};
  const clientsByEmail = {};
  const clientsByPhone = {};
  const duplicateGoogleResources = getDuplicateAlmaGoogleContactResources_(contacts || []);
  (clients || []).forEach(function (client) {
    const id = String(client.id || "");
    if (!id) return;
    if (client.googleResourceName) clientsByGoogleResource[client.googleResourceName] = client;
    addAlmaGoogleContactIndex_(clientsByEmail, normalizeAlmaGoogleContactEmail_(client.email), client);
    addAlmaGoogleContactIndex_(clientsByPhone, normalizeAlmaGoogleContactPhone_(client.phone), client);
  });

  const actions = [];
  const conflicts = [];
  const claimedClients = {};
  const reviewClients = {};
  const seenResources = {};
  let skipped = 0;
  let staleLinks = 0;

  (contacts || []).forEach(function (person) {
    const resourceName = String(person.resourceName || "");
    if (!resourceName) {
      skipped += 1;
      return;
    }
    seenResources[resourceName] = true;
    const googleFields = mapAlmaGoogleContactFields_(person);
    const candidates = [];
    if (clientsByGoogleResource[resourceName]) candidates.push(clientsByGoogleResource[resourceName]);
    if (!candidates.length) {
      (person.emailAddresses || []).forEach(function (item) {
        addUniqueAlmaGoogleContactCandidates_(candidates, clientsByEmail[normalizeAlmaGoogleContactEmail_(item.value)]);
      });
      if (!candidates.length) {
        (person.phoneNumbers || []).forEach(function (item) {
          addUniqueAlmaGoogleContactCandidates_(candidates, clientsByPhone[normalizeAlmaGoogleContactPhone_(item.value)]);
        });
      }
    }

    if (candidates.length > 1) {
      candidates.forEach(function (client) { reviewClients[client.id] = true; });
      conflicts.push({ clientName: googleFields.name || resourceName, fields: ["email/phone"] });
      return;
    }
    if (candidates.length === 1) {
      const client = candidates[0];
      if (client.googleResourceName && client.googleResourceName !== resourceName) {
        reviewClients[client.id] = true;
        if (!seenResources[client.googleResourceName]) staleLinks += 1;
        conflicts.push({ clientName: client.name, fields: ["Google contact link"] });
        return;
      }
      if (claimedClients[client.id]) {
        reviewClients[client.id] = true;
        const previousActionIndex = actions.findIndex(function (action) {
          return action.client && action.client.id === client.id;
        });
        if (previousActionIndex >= 0) actions.splice(previousActionIndex, 1);
        conflicts.push({ clientName: client.name, fields: ["duplicate Google contact"] });
        return;
      }
      claimedClients[client.id] = true;
      const action = prepareAlmaGoogleContactPair_(client, person, googleFields);
      actions.push(action);
      if (action.conflictFields.length) {
        conflicts.push({ clientName: client.name, fields: action.conflictFields });
      }
      return;
    }

    if (duplicateGoogleResources[resourceName]) {
      conflicts.push({ clientName: googleFields.name || resourceName, fields: ["duplicate Google contact"] });
      return;
    }
    if (!googleFields.name && !googleFields.email && !googleFields.phone) {
      skipped += 1;
      return;
    }
    actions.push({
      type: "import",
      person: person,
      googleFields: googleFields,
      nextClientFields: copyAlmaGoogleContactFields_(googleFields),
    });
  });

  (clients || []).forEach(function (client) {
    const id = String(client.id || "");
    if (!id || claimedClients[id] || reviewClients[id]) return;
    if (client.googleResourceName) {
      if (!seenResources[client.googleResourceName]) staleLinks += 1;
      return;
    }
    actions.push({
      type: "create",
      person: null,
      client: client,
      nextClientFields: copyAlmaGoogleContactFields_(client),
      googleChanges: ALMA_GOOGLE_CONTACT_SYNC_FIELDS_.filter(function (field) {
        return Boolean(String(client[field] || "").trim());
      }),
      clientChanges: [],
      conflictFields: [],
      nextSnapshot: { client: copyAlmaGoogleContactFields_(client), google: {} },
    });
  });

  const pairedActions = actions.filter(function (action) { return action.type === "pair" || action.type === "link"; });
  return {
    actions: actions,
    imports: actions.filter(function (action) { return action.type === "import"; }).length,
    creates: actions.filter(function (action) { return action.type === "create"; }).length,
    updatesGoogle: actions.filter(function (action) {
      return action.type !== "create" && action.googleChanges?.length;
    }).length,
    updatesClients: actions.filter(function (action) { return action.clientChanges?.length; }).length,
    conflicts: conflicts,
    staleLinks: staleLinks,
    skipped: skipped,
    paired: pairedActions.length,
  };
}

function getDuplicateAlmaGoogleContactResources_(contacts) {
  const emailResources = {};
  const add = function (index, key, resourceName) {
    if (!key || !resourceName) return;
    if (!index[key]) index[key] = {};
    index[key][resourceName] = true;
  };
  contacts.forEach(function (person) {
    const resourceName = String(person.resourceName || "");
    (person.emailAddresses || []).forEach(function (item) {
      add(emailResources, normalizeAlmaGoogleContactEmail_(item.value), resourceName);
    });
  });
  const duplicates = {};
  Object.keys(emailResources).forEach(function (key) {
    const resources = Object.keys(emailResources[key]);
    if (resources.length > 1) resources.forEach(function (resourceName) { duplicates[resourceName] = true; });
  });
  return duplicates;
}

function addUniqueAlmaGoogleContactCandidates_(candidates, matches) {
  (matches || []).forEach(function (client) {
    if (!candidates.some(function (item) { return item.id === client.id; })) candidates.push(client);
  });
}

function prepareAlmaGoogleContactPair_(client, person, googleFields) {
  const currentClient = copyAlmaGoogleContactFields_(client);
  const nextClient = copyAlmaGoogleContactFields_(client);
  const currentGoogle = copyAlmaGoogleContactFields_(googleFields);
  const nextGoogle = copyAlmaGoogleContactFields_(googleFields);
  const previousSnapshot = parseAlmaGoogleContactSnapshot_(client.googleSyncSnapshot, client.id);
  const conflictFields = parseAlmaGoogleContactConflicts_(client.googleSyncConflicts, client.id);
  const conflictSet = conflictFields.slice();
  const nextSnapshot = previousSnapshot || { client: {}, google: {} };

  ALMA_GOOGLE_CONTACT_SYNC_FIELDS_.forEach(function (field) {
    const clientValue = currentClient[field] || "";
    const googleValue = currentGoogle[field] || "";
    const wasConflict = conflictSet.indexOf(field) >= 0;

    if (!previousSnapshot) {
      if (!clientValue && googleValue) nextClient[field] = googleValue;
      else if (clientValue && !googleValue) nextGoogle[field] = clientValue;
      else if (clientValue && googleValue && !sameAlmaGoogleContactValue_(field, clientValue, googleValue)) {
        conflictSet.push(field);
      }
      nextSnapshot.client[field] = conflictSet.indexOf(field) >= 0 ? clientValue : (nextClient[field] || "");
      nextSnapshot.google[field] = conflictSet.indexOf(field) >= 0 ? googleValue : (nextGoogle[field] || "");
      return;
    }

    const oldClientValue = previousSnapshot.client[field] || "";
    const oldGoogleValue = previousSnapshot.google[field] || "";
    const clientChanged = !sameAlmaGoogleContactValue_(field, clientValue, oldClientValue);
    const googleChanged = !sameAlmaGoogleContactValue_(field, googleValue, oldGoogleValue);
    const valuesEqual = sameAlmaGoogleContactValue_(field, clientValue, googleValue);

    if (wasConflict) {
      if (valuesEqual) {
        conflictSet.splice(conflictSet.indexOf(field), 1);
        nextSnapshot.client[field] = clientValue;
        nextSnapshot.google[field] = googleValue;
      } else if (clientChanged && !googleChanged && clientValue) {
        nextGoogle[field] = clientValue;
        conflictSet.splice(conflictSet.indexOf(field), 1);
        nextSnapshot.client[field] = clientValue;
        nextSnapshot.google[field] = clientValue;
      } else if (googleChanged && !clientChanged && googleValue) {
        nextClient[field] = googleValue;
        conflictSet.splice(conflictSet.indexOf(field), 1);
        nextSnapshot.client[field] = googleValue;
        nextSnapshot.google[field] = googleValue;
      }
      return;
    }

    if (clientChanged && googleChanged) {
      if (valuesEqual) {
        nextSnapshot.client[field] = clientValue;
        nextSnapshot.google[field] = googleValue;
      } else {
        conflictSet.push(field);
      }
    } else if (clientChanged) {
      if (clientValue) {
        nextGoogle[field] = clientValue;
        nextSnapshot.client[field] = clientValue;
        nextSnapshot.google[field] = clientValue;
      } else {
        conflictSet.push(field);
      }
    } else if (googleChanged) {
      if (googleValue) {
        nextClient[field] = googleValue;
        nextSnapshot.client[field] = googleValue;
        nextSnapshot.google[field] = googleValue;
      } else {
        conflictSet.push(field);
      }
    }
  });

  const normalizedConflicts = ALMA_GOOGLE_CONTACT_SYNC_FIELDS_.filter(function (field) {
    return conflictSet.indexOf(field) >= 0;
  });
  return {
    type: client.googleResourceName ? "pair" : "link",
    person: person,
    client: client,
    googleFields: googleFields,
    nextClientFields: nextClient,
    googleChanges: ALMA_GOOGLE_CONTACT_SYNC_FIELDS_.filter(function (field) {
      return !sameAlmaGoogleContactValue_(field, currentGoogle[field], nextGoogle[field]);
    }),
    clientChanges: ALMA_GOOGLE_CONTACT_SYNC_FIELDS_.filter(function (field) {
      return !sameAlmaGoogleContactValue_(field, currentClient[field], nextClient[field]);
    }),
    conflictFields: normalizedConflicts,
    nextSnapshot: nextSnapshot,
  };
}

function getAlmaGoogleContactsAccount_() {
  const expectedEmail = normalizeAlmaGoogleContactEmail_(
    PropertiesService.getScriptProperties().getProperty("ALMA_GOOGLE_CONTACTS_ACCOUNT_EMAIL")
  );
  if (!expectedEmail) {
    throw new Error("Configura ALMA_GOOGLE_CONTACTS_ACCOUNT_EMAIL con el correo de la agenda corporativa antes de sincronizar.");
  }
  let accountEmail = normalizeAlmaGoogleContactEmail_(Session.getEffectiveUser().getEmail());
  if (!accountEmail) {
    const profile = requestAlmaGooglePeopleApi_("GET", "/v1/people/me", {
      personFields: "names,emailAddresses",
      sources: "READ_SOURCE_TYPE_PROFILE",
    });
    accountEmail = normalizeAlmaGoogleContactEmail_(pickAlmaGoogleContactValue_(profile.emailAddresses, "value"));
  }
  if (!accountEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(accountEmail)) {
    throw new Error("Google People API no devolvió el correo de la cuenta propietaria de Apps Script.");
  }
  if (accountEmail !== expectedEmail) {
    throw new Error("Apps Script se ejecuta como " + accountEmail + ", pero la agenda corporativa configurada es " + expectedEmail + ".");
  }
  return accountEmail;
}

function listAlmaGoogleContacts_() {
  const contacts = [];
  let pageToken = "";
  do {
    const query = {
      personFields: ALMA_GOOGLE_CONTACT_PERSON_FIELDS_,
      sources: "READ_SOURCE_TYPE_CONTACT",
      pageSize: 1000,
    };
    if (pageToken) query.pageToken = pageToken;
    const page = requestAlmaGooglePeopleApi_("GET", "/v1/people/me/connections", query);
    if (Array.isArray(page.connections)) contacts.push.apply(contacts, page.connections);
    pageToken = page.nextPageToken || "";
  } while (pageToken);
  return contacts;
}

function requestAlmaGooglePeopleApi_(method, path, query, payload) {
  const parameters = Object.keys(query || {}).map(function (key) {
    return encodeURIComponent(key) + "=" + encodeURIComponent(query[key]);
  });
  const url = "https://people.googleapis.com" + path + (parameters.length ? "?" + parameters.join("&") : "");
  const options = {
    method: method.toLowerCase(),
    headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() },
    muteHttpExceptions: true,
  };
  if (payload) {
    options.contentType = "application/json";
    options.payload = JSON.stringify(payload);
  }
  let response;
  try {
    response = UrlFetchApp.fetch(url, options);
  } catch (error) {
    throw new Error("No se pudo consultar Google People API. Autoriza los alcances de Google Contacts y solicitudes externas en Apps Script: " + (error.message || String(error)));
  }
  const status = response.getResponseCode();
  const text = response.getContentText() || "{}";
  let result;
  try {
    result = JSON.parse(text);
  } catch (error) {
    throw new Error("Google People API devolvió una respuesta inválida (HTTP " + status + ").");
  }
  if (status < 200 || status >= 300) {
    const message = result.error && result.error.message ? result.error.message : "Error de Google People API.";
    throw new Error("Google People API respondió HTTP " + status + ": " + message);
  }
  return result;
}

function createAlmaGoogleContact_(client) {
  const personName = String(client.organization || client.name || "").trim();
  const payload = {
    names: personName ? [toAlmaGoogleContactName_(personName)] : [],
  };
  if (client.organization && client.name) payload.organizations = [{ name: client.name, type: "work" }];
  if (client.email) payload.emailAddresses = [{ value: client.email, type: "work" }];
  if (client.phone) payload.phoneNumbers = [{ value: client.phone, type: "work" }];
  return requestAlmaGooglePeopleApi_("POST", "/v1/people:createContact", {
    personFields: ALMA_GOOGLE_CONTACT_PERSON_FIELDS_,
  }, payload);
}

function updateAlmaGoogleContact_(person, client, changedFields) {
  const resourceName = String(person.resourceName || "");
  if (!/^people\/[A-Za-z0-9._-]+$/.test(resourceName)) {
    throw new Error("Google devolvió un identificador de contacto no válido.");
  }
  const sources = person.metadata && Array.isArray(person.metadata.sources)
    ? person.metadata.sources.filter(function (source) { return source.type === "CONTACT"; })
    : [];
  if (!sources.length || !sources.some(function (source) { return source.etag; })) {
    throw new Error("Google no devolvió la versión necesaria para actualizar el contacto. Vuelve a sincronizar.");
  }

  const payload = {
    resourceName: resourceName,
    metadata: { sources: sources },
  };
  const updateFields = [];
  const hasGoogleOrganization = (person.organizations || []).some(function (item) { return Boolean(item.name); });

  if (changedFields.indexOf("name") >= 0 || changedFields.indexOf("organization") >= 0) {
    if (client.organization) {
      payload.names = [toAlmaGoogleContactName_(client.organization)];
      payload.organizations = mergeAlmaGoogleContactValues_(person.organizations, "name", client.name, "work");
      updateFields.push("names", "organizations");
    } else if (changedFields.indexOf("name") >= 0 && hasGoogleOrganization) {
      payload.organizations = mergeAlmaGoogleContactValues_(person.organizations, "name", client.name, "work");
      updateFields.push("organizations");
    } else if (changedFields.indexOf("name") >= 0 && client.name) {
      payload.names = [toAlmaGoogleContactName_(client.name)];
      updateFields.push("names");
    }
  }
  if (changedFields.indexOf("email") >= 0 && client.email) {
    payload.emailAddresses = mergeAlmaGoogleContactValues_(person.emailAddresses, "value", client.email, "work");
    updateFields.push("emailAddresses");
  }
  if (changedFields.indexOf("phone") >= 0 && client.phone) {
    payload.phoneNumbers = mergeAlmaGoogleContactValues_(person.phoneNumbers, "value", client.phone, "work");
    updateFields.push("phoneNumbers");
  }
  if (!updateFields.length) return person;
  const path = resourceName.split("/").map(encodeURIComponent).join("/") + ":updateContact";
  return requestAlmaGooglePeopleApi_("PATCH", "/v1/" + path, {
    updatePersonFields: Array.from(new Set(updateFields)).join(","),
    personFields: ALMA_GOOGLE_CONTACT_PERSON_FIELDS_,
  }, payload);
}

function toAlmaGoogleContactName_(value) {
  const parts = String(value || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return {};
  return parts.length === 1
    ? { givenName: parts[0] }
    : { givenName: parts.slice(0, -1).join(" "), familyName: parts[parts.length - 1] };
}

function mergeAlmaGoogleContactValues_(items, key, value, type) {
  const allowedFields = key === "name" ? ["name", "title", "department", "type"] : ["value", "type"];
  const result = (items || []).map(function (item) {
    const copy = {};
    allowedFields.forEach(function (field) {
      if (item[field] != null) copy[field] = item[field];
    });
    return copy;
  });
  const index = (items || []).findIndex(function (item) { return item.metadata && item.metadata.primary; });
  const targetIndex = index >= 0 ? index : 0;
  if (targetIndex < result.length) {
    result[targetIndex][key] = value;
  } else {
    const item = {};
    item[key] = value;
    item.type = type;
    result.push(item);
  }
  return result;
}

function mapAlmaGoogleContactFields_(person) {
  const personName = pickAlmaGoogleContactValue_(person.names, "displayName") ||
    (person.names || []).map(function (item) {
      return [item.givenName, item.familyName].filter(Boolean).join(" ");
    }).filter(Boolean)[0] || "";
  const companyName = pickAlmaGoogleContactValue_(person.organizations, "name");
  const email = pickAlmaGoogleContactValue_(person.emailAddresses, "value");
  const phone = pickAlmaGoogleContactValue_(person.phoneNumbers, "value");
  return {
    name: companyName || personName || email || phone || "",
    organization: companyName ? personName : "",
    email: email,
    phone: phone,
  };
}

function pickAlmaGoogleContactValue_(items, key) {
  const values = Array.isArray(items) ? items.filter(function (item) { return item && item[key]; }) : [];
  const primary = values.find(function (item) { return item.metadata && item.metadata.primary; });
  return String((primary || values[0] || {})[key] || "").trim();
}

function copyAlmaGoogleContactFields_(record) {
  const result = {};
  ALMA_GOOGLE_CONTACT_SYNC_FIELDS_.forEach(function (field) {
    result[field] = String(record && record[field] || "").trim();
  });
  return result;
}

function parseAlmaGoogleContactSnapshot_(value, recordId) {
  if (!value) return null;
  let snapshot;
  try {
    snapshot = JSON.parse(value);
  } catch (error) {
    throw new Error("El estado de sincronización de Google Contacts no es válido para el cliente " + recordId + ".");
  }
  if (!snapshot || !snapshot.client || !snapshot.google) {
    throw new Error("El estado de sincronización de Google Contacts está incompleto para el cliente " + recordId + ".");
  }
  return snapshot;
}

function parseAlmaGoogleContactConflicts_(value, recordId) {
  if (!value) return [];
  let conflicts;
  try {
    conflicts = JSON.parse(value);
  } catch (error) {
    throw new Error("La lista de conflictos de Google Contacts no es válida para el cliente " + recordId + ".");
  }
  if (!Array.isArray(conflicts) || conflicts.some(function (field) {
    return ALMA_GOOGLE_CONTACT_SYNC_FIELDS_.indexOf(field) < 0;
  })) {
    throw new Error("La lista de conflictos de Google Contacts está incompleta para el cliente " + recordId + ".");
  }
  return conflicts;
}

function addAlmaGoogleContactIndex_(index, key, client) {
  if (!key) return;
  if (!index[key]) index[key] = [];
  index[key].push(client);
}

function normalizeAlmaGoogleContactEmail_(value) {
  return String(value || "").trim().toLowerCase();
}

function normalizeAlmaGoogleContactPhone_(value) {
  return String(value || "").replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "");
}

function sameAlmaGoogleContactValue_(field, first, second) {
  const normalize = function (value) {
    const text = String(value || "").trim();
    if (field === "email") return text.toLowerCase();
    if (field === "phone") return normalizeAlmaGoogleContactPhone_(text);
    return text.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");
  };
  return normalize(first) === normalize(second);
}
