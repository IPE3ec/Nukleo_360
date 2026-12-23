const ALMA_FIRESTORE_LICENSE_COLLECTION = "almaLicenses";

function getAlmaFirestoreDocumentsUrl_() {
  const projectId = String(
    PropertiesService.getScriptProperties().getProperty("FIRESTORE_PROJECT_ID") || ""
  ).trim();
  if (!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(projectId)) {
    throw new Error("Configura FIRESTORE_PROJECT_ID con el ID del proyecto Firebase.");
  }
  return "https://firestore.googleapis.com/v1/projects/" +
    encodeURIComponent(projectId) + "/databases/(default)/documents";
}

function almaFirestoreRequest_(method, path, body, allowNotFound) {
  const token = ScriptApp.getOAuthToken();
  if (!token) throw new Error("Apps Script no pudo obtener autorización para Firestore.");
  const options = {
    method: method,
    headers: { Authorization: "Bearer " + token },
    muteHttpExceptions: true,
  };
  if (body !== undefined) {
    options.contentType = "application/json";
    options.payload = JSON.stringify(body);
  }
  const response = UrlFetchApp.fetch(getAlmaFirestoreDocumentsUrl_() + path, options);
  const status = response.getResponseCode();
  const content = response.getContentText() || "";
  if (allowNotFound && status === 404) return null;
  let result = {};
  if (content) {
    try {
      result = JSON.parse(content);
    } catch (error) {
      throw new Error("Firestore devolvió una respuesta JSON no válida.");
    }
  }
  if (status < 200 || status >= 300) {
    const message = result.error && result.error.message
      ? String(result.error.message).slice(0, 300)
      : "solicitud rechazada";
    throw new Error("Firestore respondió HTTP " + status + ": " + message);
  }
  return result;
}

function encodeAlmaFirestoreValue_(value) {
  if (value === null) return { nullValue: "NULL_VALUE" };
  if (value instanceof Date) return { timestampValue: value.toISOString() };
  if (typeof value === "string") return { stringValue: value };
  if (typeof value === "boolean") return { booleanValue: value };
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("Un registro de licencia contiene un número no válido.");
    return Number.isInteger(value)
      ? { integerValue: String(value) }
      : { doubleValue: value };
  }
  if (Array.isArray(value)) {
    return { arrayValue: { values: value.map(encodeAlmaFirestoreValue_) } };
  }
  if (typeof value === "object") {
    return { mapValue: { fields: encodeAlmaFirestoreFields_(value) } };
  }
  throw new Error("Un registro de licencia contiene un tipo de dato no compatible.");
}

function encodeAlmaFirestoreFields_(record) {
  const fields = {};
  Object.keys(record).forEach(function (key) {
    if (record[key] !== undefined) fields[key] = encodeAlmaFirestoreValue_(record[key]);
  });
  return fields;
}

function decodeAlmaFirestoreValue_(value) {
  if (Object.prototype.hasOwnProperty.call(value, "nullValue")) return null;
  if (Object.prototype.hasOwnProperty.call(value, "stringValue")) return value.stringValue;
  if (Object.prototype.hasOwnProperty.call(value, "booleanValue")) return value.booleanValue;
  if (Object.prototype.hasOwnProperty.call(value, "integerValue")) return Number(value.integerValue);
  if (Object.prototype.hasOwnProperty.call(value, "doubleValue")) return Number(value.doubleValue);
  if (Object.prototype.hasOwnProperty.call(value, "timestampValue")) return value.timestampValue;
  if (Object.prototype.hasOwnProperty.call(value, "arrayValue")) {
    return (value.arrayValue.values || []).map(decodeAlmaFirestoreValue_);
  }
  if (Object.prototype.hasOwnProperty.call(value, "mapValue")) {
    return decodeAlmaFirestoreFields_(value.mapValue.fields || {});
  }
  throw new Error("Firestore devolvió un campo de licencia no compatible.");
}

function decodeAlmaFirestoreFields_(fields) {
  const record = {};
  Object.keys(fields).forEach(function (key) {
    record[key] = decodeAlmaFirestoreValue_(fields[key]);
  });
  return record;
}

function decodeAlmaFirestoreLicense_(document) {
  const parts = String(document.name || "").split("/");
  const id = parts[parts.length - 1];
  if (!/^[A-Za-z0-9._-]{1,100}$/.test(id)) {
    throw new Error("Firestore devolvió una licencia con ID no válido.");
  }
  const record = decodeAlmaFirestoreFields_(document.fields || {});
  if (record.id && record.id !== id) {
    throw new Error("El ID del documento de Firestore no coincide con la licencia.");
  }
  record.id = id;
  return record;
}

function listAlmaDevelopmentLicensesFromFirestore_() {
  const records = [];
  let pageToken = "";
  do {
    const query = "?pageSize=1000" +
      (pageToken ? "&pageToken=" + encodeURIComponent(pageToken) : "");
    const result = almaFirestoreRequest_(
      "get",
      "/" + ALMA_FIRESTORE_LICENSE_COLLECTION + query
    );
    (result.documents || []).forEach(function (document) {
      records.push(decodeAlmaFirestoreLicense_(document));
    });
    pageToken = String(result.nextPageToken || "");
  } while (pageToken);
  return records;
}

function getAlmaDevelopmentLicenseFromFirestore_(id) {
  const safeId = String(id || "");
  if (!/^[A-Za-z0-9._-]{1,100}$/.test(safeId)) {
    throw new Error("El ID de la licencia no es válido.");
  }
  const document = almaFirestoreRequest_(
    "get",
    "/" + ALMA_FIRESTORE_LICENSE_COLLECTION + "/" + encodeURIComponent(safeId),
    undefined,
    true
  );
  return document ? decodeAlmaFirestoreLicense_(document) : null;
}

function upsertAlmaDevelopmentLicenseInFirestore_(record) {
  const existing = getAlmaDevelopmentLicenseFromFirestore_(record.id);
  if (existing && existing.createdAt) record.createdAt = existing.createdAt;
  almaFirestoreRequest_(
    "patch",
    "/" + ALMA_FIRESTORE_LICENSE_COLLECTION + "/" + encodeURIComponent(record.id),
    { fields: encodeAlmaFirestoreFields_(record) }
  );
  return record;
}

function createAlmaDevelopmentLicenseInFirestore_(record) {
  almaFirestoreRequest_(
    "patch",
    "/" + ALMA_FIRESTORE_LICENSE_COLLECTION + "/" +
      encodeURIComponent(record.id) + "?currentDocument.exists=false",
    { fields: encodeAlmaFirestoreFields_(record) }
  );
}

function batchUpsertAlmaDevelopmentLicensesInFirestore_(records) {
  records.forEach(function (record) {
    upsertAlmaDevelopmentLicenseInFirestore_(record);
  });
}

function deleteAlmaDevelopmentLicenseFromFirestore_(id) {
  const safeId = String(id || "");
  if (!/^[A-Za-z0-9._-]{1,100}$/.test(safeId)) {
    throw new Error("El ID de la licencia no es válido.");
  }
  almaFirestoreRequest_(
    "delete",
    "/" + ALMA_FIRESTORE_LICENSE_COLLECTION + "/" + encodeURIComponent(safeId)
  );
}

function stableAlmaJson_(value) {
  if (Array.isArray(value)) return "[" + value.map(stableAlmaJson_).join(",") + "]";
  if (value && typeof value === "object") {
    return "{" + Object.keys(value).sort().map(function (key) {
      return JSON.stringify(key) + ":" + stableAlmaJson_(value[key]);
    }).join(",") + "}";
  }
  return JSON.stringify(value);
}

function getAlmaDevelopmentMigrationSource_() {
  const spreadsheet = getAlmaManagementSpreadsheet_();
  return spreadsheet.getSheetByName(ALMA_MANAGEMENT_SHEETS.development)
    ? readAlmaModuleSheet_(spreadsheet, "development")
    : [];
}

function previewAlmaDevelopmentLicenseMigration() {
  const source = getAlmaDevelopmentMigrationSource_();
  const destination = listAlmaDevelopmentLicensesFromFirestore_();
  const sourceById = new Map();
  const destinationById = new Map(destination.map(function (record) {
    return [record.id, record];
  }));
  const invalidIds = [];
  let conflictCount = 0;
  let matchingCount = 0;
  let missingCount = 0;
  source.forEach(function (record) {
    try {
      normalizeAlmaManagementRecord_("development", record);
      if (sourceById.has(record.id)) {
        invalidIds.push(record.id);
        conflictCount += 1;
        return;
      }
      sourceById.set(record.id, record);
      const current = destinationById.get(record.id);
      if (!current) {
        missingCount += 1;
        return;
      }
      if (stableAlmaJson_(current) === stableAlmaJson_(record)) matchingCount += 1;
      else conflictCount += 1;
    } catch (error) {
      invalidIds.push(String(record.id || "sin-id"));
    }
  });
  return {
    sourceCount: source.length,
    destinationCount: destination.length,
    missingCount: missingCount,
    matchingCount: matchingCount,
    conflictCount: conflictCount,
    invalidIds: invalidIds.slice(0, 50),
  };
}

function migrateAlmaDevelopmentLicensesToFirestore() {
  const preview = previewAlmaDevelopmentLicenseMigration();
  if (preview.conflictCount || preview.invalidIds.length) {
    throw new Error(
      "Migración detenida: revisa " + preview.conflictCount +
      " conflictos y " + preview.invalidIds.length + " registros inválidos en la vista previa."
    );
  }
  const source = getAlmaDevelopmentMigrationSource_();
  let migratedCount = 0;
  source.forEach(function (record) {
    const existing = getAlmaDevelopmentLicenseFromFirestore_(record.id);
    if (existing) {
      if (stableAlmaJson_(existing) !== stableAlmaJson_(record)) {
        throw new Error(
          "Migración detenida: la licencia " + record.id +
          " cambió después de la vista previa; no se modificó el documento."
        );
      }
      return;
    }
    createAlmaDevelopmentLicenseInFirestore_(record);
    migratedCount += 1;
  });
  const verified = previewAlmaDevelopmentLicenseMigration();
  if (verified.missingCount || verified.conflictCount || verified.invalidIds.length) {
    throw new Error("La verificación de Firestore no coincide; conserva intacta la hoja ALMA_Desarrollo.");
  }
  return {
    migratedCount: migratedCount,
    existingMatches: verified.matchingCount,
    sourceCount: verified.sourceCount,
    destinationCount: verified.destinationCount,
  };
}
