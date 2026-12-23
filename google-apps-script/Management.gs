const ALMA_MANAGEMENT_SHEETS = {
  clients: "ALMA_Clientes",
  projects: "ALMA_Proyectos",
  tasks: "ALMA_Actividades",
  expenses: "ALMA_Gastos",
  equipment: "ALMA_Equipos",
  development: "ALMA_Desarrollo",
};

const ALMA_MANAGEMENT_FIELDS = {
  clients: {
    text: { name: 180, registrationDate: 10, organization: 180, businessType: 100, phone: 60, email: 254, status: 40, notes: 4000, sourcePath: 400, googleResourceName: 200, googleSyncSnapshot: 3000, googleSyncConflicts: 100 },
    required: ["name", "status"],
    enums: { status: ["Por revisar", "Activo", "Prospecto", "Inactivo"] },
  },
  quotes: {
    text: { code: 100, client: 180, ownerEmail: 254, service: 120, date: 10, status: 40, notes: 4000 },
    required: ["code", "client", "service", "date", "status"],
    enums: { status: ["Nueva", "Contactada", "Enviada", "Aceptada", "Rechazada", "Completada"] },
    numbers: { amount: { min: 0, optional: true } },
  },
  projects: {
    text: { name: 240, client: 180, manager: 180, startDate: 10, dueDate: 10, status: 40, notes: 4000, sourcePath: 400 },
    required: ["name", "status"],
    enums: { status: ["Por revisar", "Planificado", "En curso", "En revisión", "Completado", "Pausado"] },
  },
  tasks: {
    text: { title: 240, project: 240, assignee: 180, dueDate: 10, priority: 20, status: 40, notes: 4000 },
    required: ["title", "priority", "status"],
    enums: { priority: ["Baja", "Media", "Alta"], status: ["Pendiente", "En curso", "Completado"] },
  },
  expenses: {
    text: { description: 240, category: 60, date: 10, project: 240, status: 40, notes: 4000 },
    required: ["description", "category", "amount", "date", "status"],
    enums: { category: ["Materiales", "Transporte", "Herramientas", "Servicios", "Otro"], status: ["Pendiente", "Pagado"] },
    numbers: { amount: { min: 0.01, optional: false } },
  },
  equipment: {
    text: { name: 240, serial: 120, location: 180, assignedTo: 180, lastMaintenance: 10, status: 40, notes: 4000 },
    required: ["name", "status"],
    enums: { status: ["Disponible", "En uso", "En mantenimiento", "Fuera de servicio"] },
  },
  development: {
    text: { application: 180, customer: 180, opticaId: 100, driveFolderId: 500, clinicalSpreadsheetId: 500, operationsSpreadsheetId: 500, contactName: 180, email: 254, phone: 60, plan: 80, billingPeriod: 20, startDate: 10, endDate: 10, status: 40, paymentStatus: 40, notes: 4000 },
    required: ["application", "customer", "plan", "status", "paymentStatus"],
    enums: {
      plan: ["Demo gratuita", "Básico / Emprendedor", "Profesional / Estándar", "Multi-Sucursal / Clínica"],
      billingPeriod: ["Mensual", "Anual", "Prueba"],
      status: ["Prospecto", "Pendiente de pago", "Activa", "Vencida", "Cancelada"],
      paymentStatus: ["Pendiente", "Pagado", "Prueba"],
    },
    numbers: { price: { min: 0, optional: true }, annualPrice: { min: 0, optional: true } },
  },
};

function authorizeAlmaEmailNotifications() {
  MailApp.getRemainingDailyQuota();
}

function authorizeAlmaPushNotifications() {
  const properties = PropertiesService.getScriptProperties();
  const endpoint = properties.getProperty("ALMA_PUSH_URL");
  const secret = properties.getProperty("ALMA_PUSH_SECRET");
  if (!endpoint || !secret) throw new Error("Configura ALMA_PUSH_URL y ALMA_PUSH_SECRET antes de autorizar los avisos push.");
  const response = UrlFetchApp.fetch(endpoint, {
    method: "post",
    contentType: "application/json",
    headers: { "X-ALMA-PUSH-SECRET": secret },
    payload: JSON.stringify({ action: "health" }),
    muteHttpExceptions: true,
  });
  const result = JSON.parse(response.getContentText() || "{}");
  if (response.getResponseCode() >= 300 || !result.success) {
    throw new Error("No se pudo validar el servicio push: " + (result.message || response.getResponseCode()));
  }
  return "Servicio push autorizado.";
}

function sendAlmaAccessDecisionEmail_(email, decision, role) {
  const applicationUrl = "https://ipe3ec.github.io/IPE3-Engineering/";
  const approved = decision === "approve";
  const roleLabels = {
    usuario: "Cliente",
    tecnico: "Técnico",
    admin: "Administrador",
    superadmin: "Superadministrador",
  };
  const subject = approved ? "Acceso aprobado a NUKLEO360" : "Actualización de tu solicitud a NUKLEO360";
  const body = approved
    ? [
      "Hola,",
      "",
      "Tu solicitud de acceso a NUKLEO360 fue aprobada por el equipo de IPE3.",
      "Rol asignado: " + (roleLabels[role] || "Usuario") + ".",
      "",
      "Ingresa a la aplicación: " + applicationUrl,
      "Usa el método de inicio de sesión con el que registraste tu cuenta.",
      "Si usas Google, elige «Continuar con Google»; Google no crea una contraseña separada para NUKLEO360.",
      "Si usas correo y contraseña y no la recuerdas, solicita un enlace individual con «¿Olvidaste tu contraseña?» en la pantalla de ingreso.",
      "",
      "Por seguridad, nunca envíes tu contraseña, PIN ni datos biométricos por correo.",
      "IPE3 Engineering",
    ].join("\n")
    : [
      "Hola,",
      "",
      "El equipo de IPE3 actualizó tu solicitud de acceso a NUKLEO360.",
      "En este momento no fue aprobada. Si necesitas más información, contacta al equipo de IPE3.",
      "",
      "IPE3 Engineering",
    ].join("\n");
  MailApp.sendEmail({
    to: email,
    subject: subject,
    body: body,
    name: "IPE3 Engineering · NUKLEO360",
  });
}

function getAlmaNotificationsSheet_() {
  const spreadsheet = getAlmaManagementSpreadsheet_();
  let sheet = spreadsheet.getSheetByName("ALMA_Notificaciones");
  if (!sheet) sheet = spreadsheet.insertSheet("ALMA_Notificaciones");
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["id", "recipientEmail", "title", "message", "view", "recordId", "createdAt", "readAt", "actorEmail"]);
  }
  return sheet;
}

function deliverAlmaNotifications_(emails, details, actorEmail, sendEmail, allowUnapproved) {
  const errors = [];
  const normalizedActor = String(actorEmail || "").trim().toLowerCase();
  const recipients = Array.from(new Set((emails || []).map(function (email) {
    return String(email || "").trim().toLowerCase();
  }))).filter(function (email) {
    return email && email !== normalizedActor &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
      (allowUnapproved || getAlmaManagementRole_({ email: email }));
  });
  if (!recipients.length) return { inAppCount: 0, emailCount: 0, errors: errors };

  const lock = LockService.getScriptLock();
  let locked = false;
  try {
    lock.waitLock(10000);
    locked = true;
    const sheet = getAlmaNotificationsSheet_();
    const createdAt = new Date().toISOString();
    const rows = recipients.map(function (email) {
      return [
        Utilities.getUuid(),
        safeSheetText_(email, 254),
        safeSheetText_(details.title, 180),
        safeSheetText_(details.message, 1000),
        safeSheetText_(details.view, 60),
        safeSheetText_(details.recordId, 100),
        createdAt,
        "",
        safeSheetText_(normalizedActor, 254),
      ];
    });
    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
  } catch (error) {
    errors.push("No se pudo guardar la notificación dentro de NUKLEO360: " + (error && error.message ? error.message : String(error)));
    console.error("ALMA: no se pudo guardar la notificación dentro de la aplicación.", error);
  } finally {
    if (locked) lock.releaseLock();
  }

  let emailCount = 0;
  if (sendEmail) {
    recipients.forEach(function (email) {
      try {
        MailApp.sendEmail({
          to: email,
          subject: "NUKLEO360: " + String(details.title || "Actualización"),
          body: [
            String(details.message || ""),
            "",
            "Abre NUKLEO360: https://ipe3ec.github.io/IPE3-Engineering/",
            "",
            "Por seguridad, no compartas tu contraseña, PIN ni datos biométricos.",
            "IPE3 Engineering",
          ].join("\n"),
          name: "IPE3 Engineering · NUKLEO360",
        });
        emailCount += 1;
      } catch (error) {
        errors.push("No se pudo enviar un correo de notificación: " + (error && error.message ? error.message : String(error)));
        console.error("ALMA: no se pudo enviar un correo de notificación.", error);
      }
    });
  }
  const pushUrl = PropertiesService.getScriptProperties().getProperty("ALMA_PUSH_URL");
  const pushSecret = PropertiesService.getScriptProperties().getProperty("ALMA_PUSH_SECRET");
  if (!pushUrl || !pushSecret) {
    errors.push("Los avisos push no están configurados. Define ALMA_PUSH_URL y ALMA_PUSH_SECRET en Apps Script.");
  } else {
    try {
      const response = UrlFetchApp.fetch(pushUrl, {
        method: "post",
        contentType: "application/json",
        headers: { "X-ALMA-PUSH-SECRET": pushSecret },
        payload: JSON.stringify({
          action: "send",
          recipients: recipients,
          title: String(details.title || "Actualización de NUKLEO360"),
          message: String(details.message || "Tienes una actualización en NUKLEO360."),
          view: String(details.view || "dashboard"),
          recordId: String(details.recordId || ""),
        }),
        muteHttpExceptions: true,
      });
      const result = JSON.parse(response.getContentText() || "{}");
      if (response.getResponseCode() >= 300 || !result.success) {
        errors.push("No se pudieron enviar los avisos push: " + (result.message || response.getResponseCode()));
      }
    } catch (error) {
      errors.push("No se pudieron enviar los avisos push: " + (error && error.message ? error.message : String(error)));
      console.error("ALMA: no se pudieron enviar los avisos push.", error);
    }
  }
  return { inAppCount: errors.some(function (message) { return message.indexOf("No se pudo guardar") === 0; }) ? 0 : recipients.length, emailCount: emailCount, errors: errors };
}

function listAlmaNotifications_(identity) {
  const sheet = getAlmaManagementSpreadsheet_().getSheetByName("ALMA_Notificaciones");
  if (!sheet || sheet.getLastRow() < 2) return { success: true, notifications: [], unreadCount: 0 };
  const email = String(identity.email || "").trim().toLowerCase();
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 9).getDisplayValues()
    .filter(function (row) { return String(row[1] || "").trim().toLowerCase() === email; })
    .slice(-100)
    .reverse()
    .map(function (row) {
      return {
        id: row[0],
        title: row[2],
        message: row[3],
        view: row[4],
        recordId: row[5],
        createdAt: row[6],
        read: Boolean(row[7]),
      };
    });
  return {
    success: true,
    notifications: rows,
    unreadCount: rows.filter(function (notification) { return !notification.read; }).length,
  };
}

function markAlmaNotificationsRead_(identity, data) {
  const ids = Array.isArray(data.ids) ? data.ids.map(String).slice(0, 100) : [];
  const markAll = data.all === true;
  if (!ids.length && !markAll) throw new Error("Selecciona las notificaciones que quieres marcar como leídas.");
  const email = String(identity.email || "").trim().toLowerCase();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getAlmaManagementSpreadsheet_().getSheetByName("ALMA_Notificaciones");
    if (!sheet || sheet.getLastRow() < 2) return { success: true, updated: 0 };
    const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 9).getDisplayValues();
    const selected = new Set(ids);
    const readAt = new Date().toISOString();
    let updated = 0;
    rows.forEach(function (row, index) {
      if (String(row[1] || "").trim().toLowerCase() !== email || row[7]) return;
      if (!markAll && !selected.has(row[0])) return;
      sheet.getRange(index + 2, 8).setValue(readAt);
      updated += 1;
    });
    return { success: true, updated: updated };
  } finally {
    lock.releaseLock();
  }
}

function getAlmaExistingRecordForNotification_(module, id) {
  if (!id) return null;
  if (module === "quotes") {
    return readAlmaQuotes_(getAlmaManagementSpreadsheet_()).find(function (record) {
      return record.id === id || record.code === id;
    }) || null;
  }
  if (!ALMA_MANAGEMENT_SHEETS[module]) return null;
  if (module === "development") return getAlmaDevelopmentLicenseFromFirestore_(id);
  return readAlmaModuleSheet_(getAlmaManagementSpreadsheet_(), module).find(function (record) {
    return record.id === id;
  }) || null;
}

function dispatchAlmaRecordNotifications_(identity, module, event, previous, record) {
  const actorRole = getAlmaManagementRole_(identity);
  if (module === "development") {
    const superadmins = getAlmaManagementSuperadmins_();
    const license = record || previous || {};
    return deliverAlmaNotifications_(superadmins, {
      title: event === "created" ? "Nueva licencia anual" : event === "deleted" ? "Licencia eliminada" : "Licencia actualizada",
      message: "Se " + (event === "created" ? "registró" : event === "deleted" ? "eliminó" : "actualizó") +
        " una licencia de " + String(license.application || "una aplicación") + " para " + String(license.customer || "un cliente") + ".",
      view: "development",
      recordId: String(license.id || ""),
    }, identity.email, false, false);
  }
  const admins = getAlmaManagementSuperadmins_().concat(getAlmaManagementAdminEmails_());
  const moduleLabels = {
    clients: "cliente",
    quotes: "cotización",
    projects: "proyecto",
    tasks: "actividad",
    equipment: "equipo",
    expenses: "gasto",
    products: "producto",
  };
  const nameFields = { clients: "name", quotes: "code", projects: "name", tasks: "title", equipment: "name", expenses: "description", products: "name" };
  const assignmentFields = { projects: "manager", tasks: "assignee", equipment: "assignedTo" };
  const label = String((record || previous || {})[nameFields[module]] || moduleLabels[module] || "registro").slice(0, 100);
  const actionLabels = { created: "creó", updated: "actualizó", deleted: "eliminó" };
  const moduleLabel = moduleLabels[module] || "registro";
  const details = {
    title: (event === "created" ? "Nuevo " : event === "deleted" ? "Eliminación de " : "Actualización de ") + moduleLabel,
    message: (actorRole === "usuario" ? "Un cliente" : actorRole === "tecnico" ? "Un técnico" : "Un administrador") +
      " " + actionLabels[event] + " " + moduleLabel + " «" + label + "».",
    view: module === "quotes" ? "quotes" : module,
    recordId: String((record || previous || {}).id || ""),
  };
  const recipients = [];
  const oldRecord = previous || {};
  const nextRecord = record || {};
  const statusChanged = String(oldRecord.status || "") !== String(nextRecord.status || "");
  const notesChanged = String(oldRecord.notes || "") !== String(nextRecord.notes || "");
  let important = event !== "updated" || statusChanged || notesChanged;
  let unassignedRecipient = false;

  if (module === "quotes") {
    if (actorRole === "usuario") recipients.push.apply(recipients, admins);
    else {
      const ownerEmail = String(nextRecord.ownerEmail || oldRecord.ownerEmail || "").trim().toLowerCase();
      if (ownerEmail && getAlmaManagementRole_({ email: ownerEmail }) === "usuario") recipients.push(ownerEmail);
      important = event !== "updated" || statusChanged || notesChanged;
    }
  } else if (assignmentFields[module]) {
    const field = assignmentFields[module];
    const technicians = getAlmaManagementTechnicians_().map(function (email) {
      return String(email || "").trim().toLowerCase();
    });
    [oldRecord[field], nextRecord[field]].forEach(function (value) {
      const email = String(value || "").trim().toLowerCase();
      if (email && technicians.indexOf(email) >= 0) recipients.push(email);
      else if (email) unassignedRecipient = true;
    });
    if (actorRole === "tecnico") recipients.push.apply(recipients, admins);
    important = event !== "updated" || statusChanged ||
      String(oldRecord[field] || "").trim().toLowerCase() !== String(nextRecord[field] || "").trim().toLowerCase() ||
      notesChanged;
  } else if (module === "clients" && actorRole !== "usuario" && actorRole !== "tecnico") {
    const clientEmail = String(nextRecord.email || oldRecord.email || "").trim().toLowerCase();
    if (clientEmail && getAlmaManagementRole_({ email: clientEmail }) === "usuario") recipients.push(clientEmail);
    recipients.push.apply(recipients, admins);
  } else {
    recipients.push.apply(recipients, admins);
    if (actorRole === "usuario" || actorRole === "tecnico") important = event !== "updated" || statusChanged || notesChanged;
  }

  const delivery = deliverAlmaNotifications_(recipients, details, identity.email, important, false);
  if (unassignedRecipient) {
    delivery.errors.push("El responsable no coincide con el correo registrado de un técnico; no se le notificó.");
  }
  return delivery;
}

function notifyAlmaAdminOperation_(identity, title, message, view) {
  const admins = getAlmaManagementSuperadmins_().concat(getAlmaManagementAdminEmails_());
  return deliverAlmaNotifications_(admins, {
    title: title,
    message: message,
    view: view || "dashboard",
    recordId: "",
  }, identity.email, false, false);
}

function handleControlOpticoLicenseRequest_(data) {
  const expectedSecret = PropertiesService.getScriptProperties().getProperty("CONTROL_OPTICO_LICENSE_SECRET") || "";
  const suppliedSecret = String(data.secret || "");
  if (expectedSecret.length < 32 || !matchesControlOpticoSecret_(suppliedSecret, expectedSecret)) {
    throw new Error("Solicitud de licencia no autorizada.");
  }
  const action = String(data.action || "");
  if (action === "requestOpticaAccess") {
    return saveControlOpticaAccessRequest_(data.email, data.name);
  }
  if (action === "registerOpticaProfile") {
    return saveControlOpticaAccessRequest_(data.email, data.name, {
      opticaName: data.opticaName,
      phone: data.phone,
    });
  }
  if (action !== "licenseStatus") throw new Error("Acción de licencia no válida.");

  const email = String(data.email || "").trim().toLowerCase();
  const opticaId = String(data.opticaId || "").trim();
  if ((!email && !opticaId) ||
      (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
      (opticaId && !/^[A-Za-z0-9._-]{1,100}$/.test(opticaId))) {
    throw new Error("La identidad de la óptica no es válida.");
  }

  const licenses = listAlmaDevelopmentLicensesFromFirestore_().filter(function (record) {
    const matchesEmail = String(record.email || "").trim().toLowerCase() === email;
    return String(record.application || "").trim().toLocaleLowerCase() === "ipe3 control óptico" &&
      (opticaId
        ? String(record.opticaId || "").trim() === opticaId && (!email || matchesEmail)
        : matchesEmail);
  });
  if (!licenses.length) return { success: true, licensed: false, reason: "not_found" };
  if (licenses.length !== 1) return { success: true, licensed: false, reason: "multiple_licenses" };

  const license = licenses[0];
  if (license.status !== "Activa") return { success: true, licensed: false, reason: "inactive" };
  if (license.paymentStatus !== "Pagado") return { success: true, licensed: false, reason: "payment_pending" };
  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
  if (!isValidAlmaManagementDate_(license.startDate) || !isValidAlmaManagementDate_(license.endDate)) {
    return { success: true, licensed: false, reason: "invalid_dates" };
  }
  if (license.startDate > today) return { success: true, licensed: false, reason: "not_yet_valid" };
  if (license.endDate < today) return { success: true, licensed: false, reason: "expired" };
  const folderId = extractGoogleDriveFolderId_(license.driveFolderId);
  if (!folderId) return { success: true, licensed: false, reason: "drive_folder_missing" };
  const clinicalSpreadsheetId = extractGoogleSpreadsheetId_(license.clinicalSpreadsheetId);
  const operationsSpreadsheetId = extractGoogleSpreadsheetId_(license.operationsSpreadsheetId);
  if (!clinicalSpreadsheetId || !operationsSpreadsheetId) {
    return { success: true, licensed: false, reason: "spreadsheets_missing" };
  }
  return {
    success: true,
    licensed: true,
    opticaId: license.opticaId,
    adminEmail: String(license.email || "").trim().toLowerCase(),
    driveFolderId: folderId,
    clinicalSpreadsheetId: clinicalSpreadsheetId,
    operationsSpreadsheetId: operationsSpreadsheetId,
    expiresAt: license.endDate,
  };
}

function extractGoogleSpreadsheetId_(value) {
  const input = String(value || "").trim();
  const urlMatch = input.match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([A-Za-z0-9_-]+)/i);
  const spreadsheetId = urlMatch ? urlMatch[1] : input;
  return /^[A-Za-z0-9_-]{20,}$/.test(spreadsheetId) ? spreadsheetId : "";
}

function extractGoogleDriveFolderId_(value) {
  const input = String(value || "").trim();
  const urlMatch = input.match(/\/folders\/([A-Za-z0-9_-]+)/);
  const folderId = urlMatch ? urlMatch[1] : input;
  return /^[A-Za-z0-9_-]{10,}$/.test(folderId) ? folderId : "";
}

function authorizeControlOpticaProvisioning() {
  const config = getControlOpticaProvisioningConfig_();
  const parent = DriveApp.getFolderById(config.parentFolderId);
  const clinicalTemplate = DriveApp.getFileById(config.clinicalTemplateId);
  const operationsTemplate = DriveApp.getFileById(config.operationsTemplateId);
  requireControlOpticaStorageOwner_(parent, config.expectedAccount);
  requireControlOpticaStorageOwner_(clinicalTemplate, config.expectedAccount);
  requireControlOpticaStorageOwner_(operationsTemplate, config.expectedAccount);
  requirePrivateControlOpticaFolder_(parent);
  if (clinicalTemplate.getSharingAccess() !== DriveApp.Access.PRIVATE ||
      operationsTemplate.getSharingAccess() !== DriveApp.Access.PRIVATE) {
    throw new Error("Las plantillas maestras deben permanecer privadas.");
  }
  return "Acceso a Drive verificado para las plantillas de Control Óptico.";
}

function getControlOpticaProvisioningConfig_() {
  const properties = PropertiesService.getScriptProperties();
  const expectedAccount = String(properties.getProperty("CONTROL_OPTICO_STORAGE_ACCOUNT_EMAIL") || "").trim().toLowerCase();
  const effectiveAccount = String(Session.getEffectiveUser().getEmail() || "").trim().toLowerCase();
  const parentFolderId = extractGoogleDriveFolderId_(properties.getProperty("CONTROL_OPTICO_BASE_FOLDER_ID"));
  const clinicalTemplateId = extractGoogleSpreadsheetId_(properties.getProperty("CONTROL_OPTICO_CLINICAL_TEMPLATE_ID"));
  const operationsTemplateId = extractGoogleSpreadsheetId_(properties.getProperty("CONTROL_OPTICO_OPERATIONS_TEMPLATE_ID"));
  if (!expectedAccount || !parentFolderId || !clinicalTemplateId || !operationsTemplateId) {
    throw new Error("Configura CONTROL_OPTICO_STORAGE_ACCOUNT_EMAIL, CONTROL_OPTICO_BASE_FOLDER_ID, CONTROL_OPTICO_CLINICAL_TEMPLATE_ID y CONTROL_OPTICO_OPERATIONS_TEMPLATE_ID en las propiedades del script.");
  }
  if (!effectiveAccount || effectiveAccount !== expectedAccount) {
    throw new Error("La provisión debe ejecutarse con la cuenta operativa de Google configurada.");
  }
  return {
    parentFolderId: parentFolderId,
    clinicalTemplateId: clinicalTemplateId,
    operationsTemplateId: operationsTemplateId,
    expectedAccount: expectedAccount,
  };
}

function createControlOpticaDemoLicense_(input) {
  const recordInput = Object.assign({}, input || {});
  const id = String(recordInput.id || "").trim();
  if (!/^[A-Za-z0-9._-]{1,100}$/.test(id)) throw new Error("El ID de la licencia no es válido.");

  const existingById = getAlmaDevelopmentLicenseFromFirestore_(id);
  if (existingById) {
    if (existingById.plan === "Demo gratuita" &&
        String(existingById.email || "").trim().toLowerCase() === String(recordInput.email || "").trim().toLowerCase() &&
        existingById.opticaId === String(recordInput.opticaId || "").trim() &&
        existingById.driveFolderId && existingById.clinicalSpreadsheetId && existingById.operationsSpreadsheetId) {
      return { success: true, record: existingById, alreadyProvisioned: true };
    }
    throw new Error("Ya existe una licencia con este identificador. Actualiza la lista antes de continuar.");
  }

  const customer = String(recordInput.customer || "").trim();
  const email = String(recordInput.email || "").trim().toLowerCase();
  const opticaId = String(recordInput.opticaId || "").trim();
  if (!customer || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !/^[A-Za-z0-9._-]{1,100}$/.test(opticaId)) {
    throw new Error("Completa el nombre de la óptica, el correo verificado del cliente y un ID de óptica válido.");
  }
  recordInput.email = email;
  recordInput.opticaId = opticaId;
  const duplicates = listAlmaDevelopmentLicensesFromFirestore_().some(function (license) {
    return String(license.application || "").trim() === "IPE3 Control Óptico" &&
      (String(license.email || "").trim().toLowerCase() === email ||
       String(license.opticaId || "").trim() === opticaId);
  });
  if (duplicates) throw new Error("Ya existe una licencia de Control Óptico con ese correo o ID de óptica.");

  const config = getControlOpticaProvisioningConfig_();
  const parent = DriveApp.getFolderById(config.parentFolderId);
  requireControlOpticaStorageOwner_(parent, config.expectedAccount);
  requirePrivateControlOpticaFolder_(parent);
  const folder = getOrCreateControlOpticaBaseFolder_(parent, "DEMO", opticaId, customer, config.expectedAccount);
  const clinicalTemplate = DriveApp.getFileById(config.clinicalTemplateId);
  const operationsTemplate = DriveApp.getFileById(config.operationsTemplateId);
  requireControlOpticaStorageOwner_(clinicalTemplate, config.expectedAccount);
  requireControlOpticaStorageOwner_(operationsTemplate, config.expectedAccount);
  const clinicalCopy = copyControlOpticaSpreadsheet_(clinicalTemplate, folder, opticaId, "DEMO", "Historias clínicas");
  const operationsCopy = copyControlOpticaSpreadsheet_(operationsTemplate, folder, opticaId, "DEMO", "Operaciones");
  const startDate = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
  const endDate = addControlOpticaCalendarDays_(startDate, 9);
  const record = normalizeAlmaManagementRecord_("development", Object.assign(recordInput, {
    id: id,
    application: "IPE3 Control Óptico",
    plan: "Demo gratuita",
    billingPeriod: "Prueba",
    price: 0,
    startDate: startDate,
    endDate: endDate,
    status: "Activa",
    paymentStatus: "Prueba",
    driveFolderId: "https://drive.google.com/drive/folders/" + folder.getId(),
    clinicalSpreadsheetId: "https://docs.google.com/spreadsheets/d/" + clinicalCopy.getId() + "/edit",
    operationsSpreadsheetId: "https://docs.google.com/spreadsheets/d/" + operationsCopy.getId() + "/edit",
  }));
  upsertAlmaManagementRecord_("development", record);
  return { success: true, record: record };
}

function convertControlOpticaDemoToPaidBase_(input) {
  const recordInput = Object.assign({}, input || {});
  const id = String(recordInput.id || "").trim();
  if (!/^[A-Za-z0-9._-]{1,100}$/.test(id)) throw new Error("El ID de la licencia no es válido.");
  const existing = getAlmaDevelopmentLicenseFromFirestore_(id);
  if (!existing) throw new Error("No se encontró la licencia demo que se desea convertir.");
  if (existing.plan !== "Demo gratuita") {
    if (existing.paymentStatus === "Pagado" &&
        String(existing.email || "").trim().toLowerCase() === String(recordInput.email || "").trim().toLowerCase() &&
        existing.opticaId === String(recordInput.opticaId || "").trim() &&
        existing.plan === recordInput.plan && recordInput.paymentStatus === "Pagado" &&
        existing.driveFolderId &&
        existing.clinicalSpreadsheetId && existing.operationsSpreadsheetId) {
      return { success: true, record: existing, alreadyProvisioned: true };
    }
    throw new Error("La licencia indicada no tiene una demo válida para convertir.");
  }
  if (String(recordInput.email || "").trim().toLowerCase() !== String(existing.email || "").trim().toLowerCase() ||
      String(recordInput.opticaId || "").trim() !== String(existing.opticaId || "").trim()) {
    throw new Error("El correo o el ID de la óptica no coincide con la licencia demo.");
  }
  if (!recordInput.plan || recordInput.plan === "Demo gratuita" ||
      recordInput.paymentStatus !== "Pagado" || recordInput.status !== "Activa") {
    throw new Error("Confirma el pago y selecciona un plan pagado activo antes de copiar la base.");
  }
  recordInput.email = String(recordInput.email || "").trim().toLowerCase();

  const config = getControlOpticaProvisioningConfig_();
  const parent = DriveApp.getFolderById(config.parentFolderId);
  requireControlOpticaStorageOwner_(parent, config.expectedAccount);
  requirePrivateControlOpticaFolder_(parent);
  const demoFolderId = extractGoogleDriveFolderId_(existing.driveFolderId);
  if (!demoFolderId) throw new Error("La carpeta privada de la demo no es válida.");
  const demoFolder = DriveApp.getFolderById(demoFolderId);
  requireControlOpticaStorageOwner_(demoFolder, config.expectedAccount);
  requirePrivateControlOpticaFolder_(demoFolder);
  const targetFolder = getOrCreateControlOpticaBaseFolder_(parent, "PAGADA", existing.opticaId, recordInput.customer || existing.customer, config.expectedAccount);
  const clinicalSourceId = extractGoogleSpreadsheetId_(existing.clinicalSpreadsheetId);
  const operationsSourceId = extractGoogleSpreadsheetId_(existing.operationsSpreadsheetId);
  if (!clinicalSourceId || !operationsSourceId) throw new Error("Los IDs de las hojas de demo no son válidos.");
  const clinicalSource = DriveApp.getFileById(clinicalSourceId);
  const operationsSource = DriveApp.getFileById(operationsSourceId);
  requireControlOpticaStorageOwner_(clinicalSource, config.expectedAccount);
  requireControlOpticaStorageOwner_(operationsSource, config.expectedAccount);
  requireControlOpticaFileInFolder_(clinicalSource, demoFolder);
  requireControlOpticaFileInFolder_(operationsSource, demoFolder);
  const clinicalCopy = copyControlOpticaSpreadsheet_(clinicalSource, targetFolder, existing.opticaId, "PAGADA", "Historias clínicas");
  const operationsCopy = copyControlOpticaSpreadsheet_(operationsSource, targetFolder, existing.opticaId, "PAGADA", "Operaciones");
  const record = normalizeAlmaManagementRecord_("development", Object.assign(recordInput, {
    id: existing.id,
    application: "IPE3 Control Óptico",
    paymentStatus: "Pagado",
    status: "Activa",
    driveFolderId: "https://drive.google.com/drive/folders/" + targetFolder.getId(),
    clinicalSpreadsheetId: "https://docs.google.com/spreadsheets/d/" + clinicalCopy.getId() + "/edit",
    operationsSpreadsheetId: "https://docs.google.com/spreadsheets/d/" + operationsCopy.getId() + "/edit",
    createdAt: existing.createdAt,
  }));
  if (record.plan === "Demo gratuita") throw new Error("Selecciona un plan pagado antes de convertir la demo.");
  upsertAlmaManagementRecord_("development", record);
  return { success: true, record: record };
}

function getOrCreateControlOpticaBaseFolder_(parent, kind, opticaId, customer, expectedAccount) {
  const marker = "NUKLEO360|CONTROL_OPTICO|" + kind + "|" + opticaId;
  const folderName = kind + " - " + opticaId + " - " +
    String(customer || "Optica").replace(/[^\w.-]+/g, "_").slice(0, 50);
  const matches = parent.getFoldersByName(folderName);
  if (matches.hasNext()) {
    const folder = matches.next();
    if (matches.hasNext() || folder.getDescription() !== marker) {
      throw new Error("Hay una carpeta con el mismo nombre que no pertenece a este flujo. No se modificó.");
    }
    requireControlOpticaStorageOwner_(folder, expectedAccount);
    requirePrivateControlOpticaFolder_(folder);
    return folder;
  }
  const folder = parent.createFolder(folderName);
  folder.setDescription(marker);
  requireControlOpticaStorageOwner_(folder, expectedAccount);
  requirePrivateControlOpticaFolder_(folder);
  return folder;
}

function copyControlOpticaSpreadsheet_(source, destination, opticaId, kind, label) {
  if (source.getMimeType() !== MimeType.GOOGLE_SHEETS) {
    throw new Error("La plantilla " + label + " no es una hoja de cálculo de Google.");
  }
  if (source.getSharingAccess() !== DriveApp.Access.PRIVATE) {
    throw new Error("La hoja fuente de " + label + " no está privada; se canceló la copia.");
  }
  const marker = "NUKLEO360|CONTROL_OPTICO|" + kind + "|" + opticaId + "|" + label;
  const name = label + " - " + kind + " - " + opticaId;
  const matches = destination.getFilesByName(name);
  let copy;
  if (matches.hasNext()) {
    copy = matches.next();
    if (matches.hasNext() ||
        (copy.getDescription() && copy.getDescription() !== marker)) {
      throw new Error("Hay un archivo con el mismo nombre que no pertenece a este flujo. No se modificó.");
    }
    if (!copy.getDescription()) copy.setDescription(marker);
  } else {
    copy = source.makeCopy(name, destination);
    copy.setDescription(marker);
  }
  requirePrivateControlOpticaFolder_(destination);
  if (copy.getSharingAccess() !== DriveApp.Access.PRIVATE) {
    throw new Error("La copia de " + label + " no quedó privada. Revisa los permisos de la carpeta operativa.");
  }
  return copy;
}

function requirePrivateControlOpticaFolder_(folder) {
  if (folder.getSharingAccess() !== DriveApp.Access.PRIVATE) {
    throw new Error("La carpeta operativa debe ser privada para guardar información de ópticas.");
  }
}

function requireControlOpticaStorageOwner_(item, expectedAccount) {
  const owner = item.getOwner();
  if (!owner || String(owner.getEmail() || "").trim().toLowerCase() !== expectedAccount) {
    throw new Error("La carpeta, plantilla o base no pertenece a la cuenta operativa configurada.");
  }
}

function requireControlOpticaFileInFolder_(file, folder) {
  if (file.getSharingAccess() !== DriveApp.Access.PRIVATE) {
    throw new Error("Una hoja de la demo tiene permisos externos; se canceló la copia.");
  }
  const parents = file.getParents();
  let found = false;
  while (parents.hasNext()) {
    if (parents.next().getId() === folder.getId()) found = true;
  }
  if (!found) throw new Error("Una hoja de la demo no está dentro de su carpeta registrada; se canceló la copia.");
}

function addControlOpticaCalendarDays_(dateString, days) {
  const date = new Date(dateString + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function matchesControlOpticoSecret_(supplied, expected) {
  if (supplied.length !== expected.length) return false;
  let difference = 0;
  for (let index = 0; index < expected.length; index += 1) {
    difference |= supplied.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return difference === 0;
}

function getControlOpticaAccessRequestsSheet_(createIfMissing) {
  const spreadsheet = getAlmaManagementSpreadsheet_();
  const legacyHeaders = ["email", "name", "status", "requested_at", "updated_at"];
  const headers = legacyHeaders.concat(["optica_name", "phone"]);
  let sheet = spreadsheet.getSheetByName("ALMA_Solicitudes_Opticas");
  if (!sheet && !createIfMissing) return null;
  if (!sheet) sheet = spreadsheet.insertSheet("ALMA_Solicitudes_Opticas");
  if (sheet.getLastRow() === 0 || !sheet.getLastColumn()) {
    sheet.appendRow(headers);
    return sheet;
  }
  const actual = sheet.getRange(1, 1, 1, legacyHeaders.length).getDisplayValues()[0];
  if (legacyHeaders.some(function (header, index) { return String(actual[index] || "").trim() !== header; })) {
    throw new Error("Los encabezados de ALMA_Solicitudes_Opticas no coinciden con el esquema requerido.");
  }
  const profileHeaders = sheet.getRange(1, legacyHeaders.length + 1, 1, headers.length - legacyHeaders.length)
    .getDisplayValues()[0];
  if (profileHeaders.some(function (header, index) {
    return header && String(header).trim() !== headers[legacyHeaders.length + index];
  })) throw new Error("Los encabezados del perfil de óptica no coinciden con el esquema requerido.");
  if (profileHeaders.some(function (header) { return !String(header || "").trim(); })) {
    sheet.getRange(1, legacyHeaders.length + 1, 1, headers.length - legacyHeaders.length)
      .setValues([headers.slice(legacyHeaders.length)]);
  }
  return sheet;
}

function saveControlOpticaAccessRequest_(email, name, profile) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || normalizedEmail.length > 254) {
    throw new Error("El correo de la solicitud de óptica no es válido.");
  }
  const normalizedName = (String(name || "").trim() || normalizedEmail.split("@")[0]).slice(0, 180);
  const normalizedOpticaName = String(profile && profile.opticaName || "").trim();
  const normalizedPhone = String(profile && profile.phone || "").trim();
  if (profile && (!normalizedOpticaName || normalizedOpticaName.length > 180 ||
      !/^[+()\-\d\s.]{7,60}$/.test(normalizedPhone))) {
    throw new Error("El nombre o teléfono de la óptica no es válido.");
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  let request = null;
  let created = false;
  try {
    const sheet = getControlOpticaAccessRequestsSheet_(true);
    const lastRow = sheet.getLastRow();
    const rows = lastRow < 2
      ? []
      : sheet.getRange(2, 1, lastRow - 1, 7).getDisplayValues();
    const emailMatches = rows.reduce(function (matches, row, index) {
      if (String(row[0] || "").trim().toLowerCase() === normalizedEmail) matches.push(index);
      return matches;
    }, []);
    if (emailMatches.length > 1) throw new Error("Hay solicitudes duplicadas para ese correo en ALMA_Solicitudes_Opticas.");
    const existingIndex = emailMatches.length ? emailMatches[0] : -1;
    const now = new Date().toISOString();
    if (existingIndex >= 0 && String(rows[existingIndex][2] || "") === "Pendiente") {
      request = {
        email: normalizedEmail,
        name: normalizedName,
        status: "Pendiente",
        requestedAt: String(rows[existingIndex][3] || now),
        opticaName: profile ? normalizedOpticaName : String(rows[existingIndex][5] || ""),
        phone: profile ? normalizedPhone : String(rows[existingIndex][6] || ""),
      };
      sheet.getRange(existingIndex + 2, 2).setValue(safeSheetText_(normalizedName, 180));
      sheet.getRange(existingIndex + 2, 5).setValue(now);
      if (profile) {
        sheet.getRange(existingIndex + 2, 6, 1, 2).setValues([[
          safeSheetText_(normalizedOpticaName, 180),
          safeSheetText_(normalizedPhone, 60),
        ]]);
      }
    } else {
      const requestedAt = existingIndex >= 0 ? String(rows[existingIndex][3] || now) : now;
      const values = [
        safeSheetText_(normalizedEmail, 254),
        safeSheetText_(normalizedName, 180),
        "Pendiente",
        requestedAt,
        now,
        normalizedOpticaName ? safeSheetText_(normalizedOpticaName, 180) : "",
        normalizedPhone ? safeSheetText_(normalizedPhone, 60) : "",
      ];
      if (existingIndex >= 0) sheet.getRange(existingIndex + 2, 1, 1, values.length).setValues([values]);
      else sheet.appendRow(values);
      request = {
        email: normalizedEmail,
        name: normalizedName,
        opticaName: normalizedOpticaName,
        phone: normalizedPhone,
        status: "Pendiente",
        requestedAt: requestedAt,
      };
      created = true;
    }
  } finally {
    lock.releaseLock();
  }

  let notificationErrors = [];
  if (created) {
    const delivery = deliverAlmaNotifications_(getAlmaManagementSuperadmins_(), {
      title: "Nueva solicitud de óptica",
      message: normalizedName + " solicita acceso a Control Óptico (" + normalizedEmail + ").",
      view: "development",
      recordId: normalizedEmail,
    }, normalizedEmail, false, false);
    notificationErrors = delivery.errors || [];
  }
  return {
    success: true,
    created: created,
    request: request,
    notificationErrors: notificationErrors,
  };
}

function listControlOpticaAccessRequests_() {
  const sheet = getControlOpticaAccessRequestsSheet_(false);
  if (!sheet || sheet.getLastRow() < 2) return { success: true, requests: [] };
  const requests = sheet.getRange(2, 1, sheet.getLastRow() - 1, 7).getDisplayValues()
    .filter(function (row) { return String(row[0] || "").trim(); })
    .map(function (row) {
      return {
        email: String(row[0] || ""),
        name: String(row[1] || ""),
        status: String(row[2] || ""),
        requestedAt: String(row[3] || ""),
        updatedAt: String(row[4] || ""),
        opticaName: String(row[5] || ""),
        phone: String(row[6] || ""),
      };
    })
    .sort(function (left, right) { return right.requestedAt.localeCompare(left.requestedAt); });
  return { success: true, requests: requests };
}

function handleAlmaManagementRequest_(data) {
  const identity = verifyRewardsIdentity_(data.idToken);
  const action = String(data.action || "");

  if (action === "accessStatus" || action === "requestAccess") {
    return handleAlmaAccessRequest_(identity, action);
  }
  requireAlmaManagementAccess_(identity);

  if (action === "quoteSettings") return getAlmaQuoteSettings_(identity);
  if (action === "googleContactsPreview") {
    requireAlmaManagementAdmin_(identity);
    return previewAlmaGoogleContactsSync_();
  }
  if (action === "bootstrap") {
    const role = getAlmaManagementRole_(identity);
    return { success: true, role: role, records: getAlmaRoleScopedRecords_(role, identity) };
  }
  if (["calendarList", "calendarUpsert", "calendarDelete"].indexOf(action) >= 0) {
    if (getAlmaManagementRole_(identity) === "usuario") throw new Error("Los usuarios clientes no tienen acceso al calendario operativo.");
    return handleAlmaCalendarRequest_(action, data, identity);
  }
  if (action === "listAccessRequests") {
    requireAlmaManagementAdmin_(identity);
    return listAlmaAccessRequests_();
  }
  if (action === "listAccessUsers") {
    requireAlmaSuperadmin_(identity);
    return listAlmaAccessUsers_();
  }
  if (action === "listOpticaRequests") {
    requireAlmaSuperadmin_(identity);
    return listControlOpticaAccessRequests_();
  }
  if (action === "revokeAccessForFirebaseDeletion") {
    requireAlmaSuperadmin_(identity);
    return revokeAlmaAccessForFirebaseDeletion_(identity, data.email);
  }
  if (action === "resolveAccessRequest") {
    requireAlmaManagementAdmin_(identity);
    return resolveAlmaAccessRequest_(identity, data);
  }
  if (action === "listNotifications") return listAlmaNotifications_(identity);
  if (action === "markNotificationsRead") return markAlmaNotificationsRead_(identity, data);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  let locked = true;
  try {
    if (action === "createOpticaDemoBase") {
      requireAlmaSuperadmin_(identity);
      const result = createControlOpticaDemoLicense_(data.record);
      logAlmaManagementAction_(identity, action, "development", result.record.id);
      return result;
    }
    if (action === "convertOpticaDemoToPaidBase") {
      requireAlmaSuperadmin_(identity);
      const result = convertControlOpticaDemoToPaidBase_(data.record);
      logAlmaManagementAction_(identity, action, "development", result.record.id);
      return result;
    }
    if (action === "googleContactsSync") {
      requireAlmaManagementAdmin_(identity);
      const result = syncAlmaGoogleContacts_(data.accountEmail);
      logAlmaManagementAction_(identity, action, "clients", String(result.imported + result.createdGoogle));
      return result;
    }
    if (action === "upsert") {
      const role = getAlmaManagementRole_(identity);
      if (data.module === "development") requireAlmaSuperadmin_(identity);
      if (role === "usuario" && data.module !== "quotes") throw new Error("Los usuarios solo pueden solicitar o actualizar cotizaciones propias.");
      if (role === "tecnico" && ["projects", "tasks", "equipment"].indexOf(data.module) < 0) throw new Error("El perfil técnico no puede modificar este módulo.");
      const record = normalizeAlmaManagementRecord_(data.module, data.record);
      const previous = getAlmaExistingRecordForNotification_(data.module, record.id || record.code);
      if (data.module === "development" && previous &&
          previous.plan === "Demo gratuita" && record.plan !== "Demo gratuita") {
        throw new Error("Para conservar la demo y copiar sus datos, usa la acción de convertir a licencia pagada.");
      }
      if (role === "usuario") {
        const existingQuote = readAlmaQuotes_(getAlmaManagementSpreadsheet_()).some(function (quote) {
          return quote.id === record.id || quote.code === record.code;
        });
        if (existingQuote) throw new Error("Los clientes pueden enviar solicitudes nuevas, pero no modificar cotizaciones existentes.");
        record.id = record.code;
        record.ownerEmail = identity.email;
        record.status = "Nueva";
        record.amount = "";
      }
      upsertAlmaManagementRecord_(data.module, record);
      logAlmaManagementAction_(identity, action, data.module, record.id);
      lock.releaseLock();
      locked = false;
      try {
        const delivery = dispatchAlmaRecordNotifications_(identity, data.module, previous ? "updated" : "created", previous, record);
        return { success: true, notificationErrors: delivery.errors };
      } catch (error) {
        console.error("ALMA: el registro se guardó, pero no se pudieron procesar todas las notificaciones.", error);
        return { success: true, notificationErrors: ["El registro se guardó, pero no se pudieron procesar las notificaciones: " + (error && error.message ? error.message : String(error))] };
      }
    }
    if (action === "delete") {
      const role = getAlmaManagementRole_(identity);
      if (data.module === "development") requireAlmaSuperadmin_(identity);
      if (role === "usuario") throw new Error("Los usuarios clientes no pueden eliminar cotizaciones.");
      if (role === "tecnico" && ["projects", "tasks", "equipment"].indexOf(data.module) < 0) throw new Error("El perfil técnico no puede eliminar este módulo.");
      const previous = getAlmaExistingRecordForNotification_(data.module, String(data.id || ""));
      deleteAlmaManagementRecord_(data.module, data.id);
      logAlmaManagementAction_(identity, action, data.module, data.id);
      lock.releaseLock();
      locked = false;
      try {
        const delivery = dispatchAlmaRecordNotifications_(identity, data.module, "deleted", previous, null);
        return { success: true, notificationErrors: delivery.errors };
      } catch (error) {
        console.error("ALMA: el registro se eliminó, pero no se pudieron procesar todas las notificaciones.", error);
        return { success: true, notificationErrors: ["El registro se eliminó, pero no se pudieron procesar las notificaciones: " + (error && error.message ? error.message : String(error))] };
      }
    }
    if (action === "importDirectories") {
      if (["usuario", "tecnico"].indexOf(getAlmaManagementRole_(identity)) >= 0) throw new Error("Este perfil no puede importar directorios.");
      const imported = importAlmaDirectories_(data);
      logAlmaManagementAction_(identity, action, "clients,projects", "");
      lock.releaseLock();
      locked = false;
      const delivery = notifyAlmaAdminOperation_(
        identity,
        "Directorios importados",
        "Se importaron " + imported.clients + " clientes y " + imported.projects + " proyectos a NUKLEO360.",
        "clients"
      );
      return {
        success: true,
        imported: imported,
        records: getAlmaRoleScopedRecords_(getAlmaManagementRole_(identity), identity),
        notificationErrors: delivery.errors,
      };
    }
    if (action === "restore") {
      const role = getAlmaManagementRole_(identity);
      if (["usuario", "tecnico"].indexOf(role) >= 0) throw new Error("Este perfil no puede restaurar respaldos.");
      const records = role === "superadmin"
        ? data.records
        : Object.assign({}, data.records, { development: getAlmaManagementRecords_().development || [] });
      restoreAlmaManagementRecords_(records);
      logAlmaManagementAction_(identity, action, "all", "");
      lock.releaseLock();
      locked = false;
      const delivery = notifyAlmaAdminOperation_(
        identity,
        "Respaldo restaurado",
        "Se restauró un respaldo de datos en NUKLEO360.",
        "dashboard"
      );
      return {
        success: true,
        records: getAlmaRoleScopedRecords_(getAlmaManagementRole_(identity), identity),
        notificationErrors: delivery.errors,
      };
    }
    throw new Error("Acción de gestión no válida.");
  } finally {
    if (locked) lock.releaseLock();
  }
}

function requireAlmaManagementAdmin_(identity) {
  if (!["superadmin", "admin"].includes(getAlmaManagementRole_(identity))) {
    throw new Error("Esta cuenta no está autorizada para administrar NUKLEO360.");
  }
}

function requireAlmaSuperadmin_(identity) {
  if (getAlmaManagementRole_(identity) !== "superadmin") {
    throw new Error("Solo el superadministrador puede cambiar roles y configuraciones.");
  }
}

function requireAlmaManagementAccess_(identity) {
  if (getAlmaManagementRole_(identity)) return;
  throw new Error("Esta cuenta no tiene acceso aprobado a NUKLEO360.");
}

function getAlmaManagementAdminEmails_() {
  const properties = PropertiesService.getScriptProperties();
  const configured = properties.getProperty("ALMA_ADMIN_EMAILS") ||
    properties.getProperty("REWARD_ADMIN_EMAILS");
  return configured ? configured.split(",")
    .map(function (email) { return email.trim().toLowerCase(); })
    .filter(Boolean) : [];
}

function isAlmaManagementAdmin_(identity) {
  return getAlmaManagementAdminEmails_().indexOf(identity.email) >= 0;
}

function getAlmaManagementApprovedEmails_() {
  const configured = PropertiesService.getScriptProperties().getProperty("ALMA_APPROVED_EMAILS");
  return configured ? configured.split(",")
    .map(function (email) { return email.trim().toLowerCase(); })
    .filter(Boolean) : [];
}

function isAlmaManagementApproved_(identity) {
  return getAlmaManagementApprovedEmails_().indexOf(identity.email) >= 0;
}

function getAlmaManagementSuperadmins_() {
  const configured = PropertiesService.getScriptProperties().getProperty("ALMA_SUPERADMIN_EMAILS");
  return configured ? configured.split(",").map(function (email) { return email.trim().toLowerCase(); }).filter(Boolean) : [];
}

function getAlmaManagementTechnicians_() {
  const configured = PropertiesService.getScriptProperties().getProperty("ALMA_TECHNICIAN_EMAILS");
  return configured ? configured.split(",").map(function (email) { return email.trim().toLowerCase(); }).filter(Boolean) : [];
}

function getAlmaQuoteSettings_(identity) {
  requireAlmaManagementAdmin_(identity);
  const properties = PropertiesService.getScriptProperties();
  const readSetting = function (key, maxLength) {
    return String(properties.getProperty(key) || "").trim().slice(0, maxLength);
  };
  return {
    success: true,
    quoteSettings: {
      bankName: readSetting("ALMA_QUOTE_BANK_NAME", 100),
      bankType: readSetting("ALMA_QUOTE_BANK_TYPE", 100),
      bankAccount: readSetting("ALMA_QUOTE_BANK_ACCOUNT", 80),
      bankHolder: readSetting("ALMA_QUOTE_BANK_HOLDER", 180),
      paymentNote: readSetting("ALMA_QUOTE_PAYMENT_NOTE", 250),
    },
  };
}

function getAlmaManagementRole_(identity) {
  if (getAlmaManagementSuperadmins_().indexOf(identity.email) >= 0) return "superadmin";
  if (isAlmaManagementAdmin_(identity)) return "admin";
  if (getAlmaManagementTechnicians_().indexOf(identity.email) >= 0) return "tecnico";
  if (isAlmaManagementApproved_(identity)) return "usuario";
  return "";
}

function setAlmaManagementRole_(email, role) {
  const properties = PropertiesService.getScriptProperties();
  const superadmins = getAlmaManagementSuperadmins_().filter(function (item) { return item !== email; });
  const admins = getAlmaManagementAdminEmails_().filter(function (item) { return item !== email; });
  const technicians = getAlmaManagementTechnicians_().filter(function (item) { return item !== email; });
  const approved = getAlmaManagementApprovedEmails_().filter(function (item) { return item !== email; });
  if (role === "superadmin") superadmins.push(email);
  if (role === "admin") admins.push(email);
  if (role === "tecnico") technicians.push(email);
  if (role === "usuario" || role === "tecnico") approved.push(email);
  if (superadmins.length) properties.setProperty("ALMA_SUPERADMIN_EMAILS", superadmins.join(","));
  else properties.deleteProperty("ALMA_SUPERADMIN_EMAILS");
  if (admins.length) properties.setProperty("ALMA_ADMIN_EMAILS", admins.join(","));
  else properties.deleteProperty("ALMA_ADMIN_EMAILS");
  if (technicians.length) properties.setProperty("ALMA_TECHNICIAN_EMAILS", technicians.join(","));
  else properties.deleteProperty("ALMA_TECHNICIAN_EMAILS");
  if (approved.length) properties.setProperty("ALMA_APPROVED_EMAILS", approved.join(","));
  else properties.deleteProperty("ALMA_APPROVED_EMAILS");
}

function revokeAlmaAccessForFirebaseDeletion_(identity, email) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) throw new Error("El correo que se eliminará no es válido.");
  if (normalizedEmail === String(identity.email || "").trim().toLowerCase()) {
    throw new Error("No puedes eliminar tu propia cuenta de superadministrador.");
  }
  const superadmins = getAlmaManagementSuperadmins_();
  const remainingSuperadmins = superadmins.filter(function (address) { return address !== normalizedEmail; });
  if (superadmins.indexOf(normalizedEmail) >= 0 && !remainingSuperadmins.length) {
    throw new Error("No se puede eliminar al último superadministrador.");
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    setAlmaManagementRole_(normalizedEmail, "");
    const sheet = getAlmaAccessRequestsSheet_(true);
    const request = findAlmaAccessRequest_(sheet, normalizedEmail);
    const now = new Date().toISOString();
    if (request) {
      sheet.getRange(request.rowNumber, 3, 1, 5).setValues([[
        "Sin acceso",
        request.requestedAt,
        now,
        identity.email,
        now,
      ]]);
    } else {
      sheet.appendRow([normalizedEmail, "", "Sin acceso", now, now, identity.email, now]);
    }
    logAlmaManagementAction_(identity, "revokeAccessForFirebaseDeletion", "users", normalizedEmail);
    return { success: true, email: normalizedEmail };
  } finally {
    lock.releaseLock();
  }
}

function getAlmaRoleScopedRecords_(role, identity) {
  const records = getAlmaManagementRecords_();
  if (role === "superadmin") return records;
  if (role === "admin") return Object.assign({}, records, { development: [] });
  if (role === "tecnico") return { projects: records.projects || [], tasks: records.tasks || [], equipment: records.equipment || [], quotes: [], clients: [], expenses: [], products: [], development: [] };
  if (role === "usuario") return {
    quotes: (records.quotes || []).filter(function (quote) {
      return String(quote.ownerEmail || "").trim().toLowerCase() === identity.email;
    }),
    projects: [],
    tasks: [],
    equipment: [],
    clients: [],
    expenses: [],
    products: [],
    development: [],
  };
  return {};
}

function ensureAlmaManagementApprovedEmail_(email) {
  const properties = PropertiesService.getScriptProperties();
  const approved = getAlmaManagementApprovedEmails_();
  if (approved.indexOf(email) < 0) {
    properties.setProperty("ALMA_APPROVED_EMAILS", approved.concat([email]).join(","));
  }
}

function removeAlmaManagementApprovedEmail_(email) {
  const properties = PropertiesService.getScriptProperties();
  const approved = getAlmaManagementApprovedEmails_().filter(function (item) {
    return item !== email;
  });
  if (approved.length) properties.setProperty("ALMA_APPROVED_EMAILS", approved.join(","));
  else properties.deleteProperty("ALMA_APPROVED_EMAILS");
}

function handleAlmaAccessRequest_(identity, action) {
  if (!getAlmaManagementAdminEmails_().length && !getAlmaManagementSuperadmins_().length) {
    throw new Error("Configura ALMA_SUPERADMIN_EMAILS o ALMA_ADMIN_EMAILS en Apps Script para habilitar el acceso.");
  }
  const existingRole = getAlmaManagementRole_(identity);
  if (existingRole) return { success: true, status: "approved", role: existingRole };

  if (action === "accessStatus") {
    const sheet = getAlmaAccessRequestsSheet_(false);
    const request = sheet ? findAlmaAccessRequest_(sheet, identity.email) : null;
    if (request && request.status === "Aprobada") ensureAlmaManagementApprovedEmail_(identity.email);
    if (request && request.status === "Rechazada") removeAlmaManagementApprovedEmail_(identity.email);
    const status = !request
      ? "notRequested"
      : request.status === "Aprobada" ? "approved"
      : request.status === "Pendiente" ? "pending" : "rejected";
    return { success: true, status: status, requestedAt: request ? request.requestedAt : "" };
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getAlmaAccessRequestsSheet_(true);
    const current = findAlmaAccessRequest_(sheet, identity.email);
    if (current && current.status === "Aprobada") {
      ensureAlmaManagementApprovedEmail_(identity.email);
      return { success: true, status: "approved", requestedAt: current.requestedAt };
    }
    if (current && current.status === "Rechazada") {
      removeAlmaManagementApprovedEmail_(identity.email);
    }
    if (current && current.status === "Pendiente") {
      sheet.getRange(current.rowNumber, 2).setValue(safeSheetText_(identity.name, 180));
      return { success: true, status: "pending", requestedAt: current.requestedAt };
    }

    const now = new Date().toISOString();
    const values = [
      safeSheetText_(identity.email, 254),
      safeSheetText_(identity.name, 180),
      "Pendiente",
      now,
      now,
      "",
      "",
    ];
    if (current) sheet.getRange(current.rowNumber, 1, 1, values.length).setValues([values]);
    else sheet.appendRow(values);
    return { success: true, status: "pending", requestedAt: now };
  } finally {
    lock.releaseLock();
  }
}

function getAlmaAccessRequestsSheet_(createIfMissing) {
  if (!createIfMissing && !PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID")) {
    return null;
  }
  const spreadsheet = getAlmaManagementSpreadsheet_();
  const headers = ["email", "name", "status", "requested_at", "updated_at", "decided_by", "decided_at"];
  let sheet = spreadsheet.getSheetByName("ALMA_Solicitudes");
  if (!sheet) {
    if (!createIfMissing) return null;
    sheet = spreadsheet.insertSheet("ALMA_Solicitudes");
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    return sheet;
  }
  if (sheet.getLastRow() === 0) {
    if (!createIfMissing) return null;
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    return sheet;
  }
  const existingHeaders = sheet.getRange(1, 1, 1, headers.length).getDisplayValues()[0];
  if (headers.join("|") !== existingHeaders.join("|")) {
    throw new Error("La hoja ALMA_Solicitudes tiene encabezados inesperados.");
  }
  return sheet;
}

function findAlmaAccessRequest_(sheet, email) {
  const rowCount = sheet.getLastRow() - 1;
  if (rowCount < 1) return null;
  const rows = sheet.getRange(2, 1, rowCount, 7).getDisplayValues();
  const normalizedEmail = email.toLowerCase();
  for (let index = 0; index < rows.length; index += 1) {
    if (String(rows[index][0]).trim().toLowerCase() !== normalizedEmail) continue;
    return {
      rowNumber: index + 2,
      email: rows[index][0],
      name: rows[index][1],
      status: rows[index][2],
      requestedAt: rows[index][3],
      updatedAt: rows[index][4],
      decidedBy: rows[index][5],
      decidedAt: rows[index][6],
    };
  }
  return null;
}

function listAlmaAccessRequests_() {
  const sheet = getAlmaAccessRequestsSheet_(false);
  if (!sheet) return { success: true, requests: [] };
  const rowCount = sheet.getLastRow() - 1;
  if (rowCount < 1) return { success: true, requests: [] };
  const requests = sheet.getRange(2, 1, rowCount, 7).getDisplayValues()
    .filter(function (row) { return row[0] && row[2] === "Pendiente"; })
    .map(function (row) {
      return { email: row[0], name: row[1], requestedAt: row[3] };
    })
    .sort(function (left, right) { return left.requestedAt.localeCompare(right.requestedAt); });
  return { success: true, requests: requests };
}

function listAlmaAccessUsers_() {
  const users = {};
  const sheet = getAlmaAccessRequestsSheet_(false);
  if (sheet && sheet.getLastRow() > 1) {
    const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 7).getDisplayValues();
    rows.forEach(function (row) {
      const email = String(row[0] || "").trim().toLowerCase();
      if (!email) return;
      const role = getAlmaManagementRole_({ email: email });
      users[email] = {
        email: email,
        name: row[1],
        role: role,
        status: role ? "Aprobada" : row[2] === "Pendiente" ? "Pendiente" : row[2] === "Rechazada" ? "Rechazada" : "Sin acceso",
        requestedAt: row[3],
      };
    });
  }

  const configuredEmails = [
    getAlmaManagementSuperadmins_(),
    getAlmaManagementAdminEmails_(),
    getAlmaManagementTechnicians_(),
    getAlmaManagementApprovedEmails_(),
  ].flat();
  configuredEmails.forEach(function (value) {
    const email = String(value || "").trim().toLowerCase();
    if (!email) return;
    const role = getAlmaManagementRole_({ email: email });
    const user = users[email] || { email: email, name: "", requestedAt: "" };
    user.role = role;
    user.status = role ? "Aprobada" : user.status || "Sin acceso";
    users[email] = user;
  });

  return {
    success: true,
    users: Object.keys(users).map(function (email) { return users[email]; })
      .sort(function (left, right) { return left.email.localeCompare(right.email); }),
  };
}

function resolveAlmaAccessRequest_(identity, data) {
  const email = String(data.email || "").trim().toLowerCase();
  const decision = String(data.decision || "");
  const role = String(data.role || "usuario");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("El correo de la solicitud no es válido.");
  if (decision !== "approve" && decision !== "reject") throw new Error("La decisión de acceso no es válida.");
  if (["usuario", "tecnico", "admin", "superadmin"].indexOf(role) < 0) throw new Error("El rol seleccionado no es válido.");
  if (role === "superadmin" || role === "admin") requireAlmaSuperadmin_(identity);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  let result;
  try {
    const sheet = getAlmaAccessRequestsSheet_(false);
    if (!sheet) throw new Error("La solicitud ya fue atendida o no existe.");
    const request = findAlmaAccessRequest_(sheet, email);
    if (!request || request.status !== "Pendiente") {
      throw new Error("La solicitud ya fue atendida o no existe.");
    }

    if (decision === "approve") {
      ensureAlmaManagementApprovedEmail_(email);
      setAlmaManagementRole_(email, role);
    } else {
      removeAlmaManagementApprovedEmail_(email);
      setAlmaManagementRole_(email, "");
    }

    const now = new Date().toISOString();
    sheet.getRange(request.rowNumber, 3, 1, 5).setValues([[
      decision === "approve" ? "Aprobada" : "Rechazada",
      request.requestedAt,
      now,
      safeSheetText_(identity.email, 254),
      now,
    ]]);
    logAlmaManagementAction_(identity, "resolveAccessRequest", "accessRequests", email);
    result = { success: true, status: decision === "approve" ? "approved" : "rejected" };
  } finally {
    lock.releaseLock();
  }
  const inAppDetails = {
    title: decision === "approve" ? "Acceso aprobado" : "Solicitud de acceso rechazada",
    message: decision === "approve"
      ? "Tu acceso a NUKLEO360 fue aprobado con el rol " + role + "."
      : "Tu solicitud de acceso a NUKLEO360 fue rechazada. Contacta al administrador si necesitas una revisión.",
    view: "dashboard",
    recordId: "",
  };
  const inAppDelivery = deliverAlmaNotifications_([email], inAppDetails, identity.email, false, true);
  result.inAppNotificationSent = inAppDelivery.inAppCount > 0;
  if (inAppDelivery.errors.length) result.inAppNotificationError = inAppDelivery.errors.join(" ");
  try {
    sendAlmaAccessDecisionEmail_(email, decision, role);
    result.notificationSent = true;
  } catch (error) {
    result.notificationSent = false;
    result.notificationError = error && error.message ? error.message : String(error);
    console.error("ALMA: no se pudo enviar el correo de decisión de acceso.", error);
  }
  return result;
}

function getAlmaManagementRecords_() {
  const spreadsheet = getAlmaManagementSpreadsheet_();
  const records = {};
  Object.keys(ALMA_MANAGEMENT_SHEETS).forEach(function (module) {
    records[module] = module === "development"
      ? listAlmaDevelopmentLicensesFromFirestore_()
      : readAlmaModuleSheet_(spreadsheet, module);
  });
  records.quotes = readAlmaQuotes_(spreadsheet);
  return records;
}

function getAlmaManagementSpreadsheet_() {
  const properties = PropertiesService.getScriptProperties();
  let spreadsheetId = properties.getProperty("SPREADSHEET_ID");
  if (!spreadsheetId) {
    getQuoteSheet_();
    spreadsheetId = properties.getProperty("SPREADSHEET_ID");
  }
  if (!spreadsheetId) throw new Error("No se pudo abrir la hoja compartida de IPE3.");
  return SpreadsheetApp.openById(spreadsheetId);
}

function getAlmaModuleSheet_(spreadsheet, module) {
  const sheetName = ALMA_MANAGEMENT_SHEETS[module];
  if (!sheetName) throw new Error("Módulo de gestión no válido.");
  let sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(sheetName);
    sheet.appendRow(["id", "record_json", "created_at", "updated_at"]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function readAlmaModuleSheet_(spreadsheet, module) {
  const sheet = getAlmaModuleSheet_(spreadsheet, module);
  if (sheet.getLastRow() < 2) return [];
  return sheet.getRange(2, 1, sheet.getLastRow() - 1, 4).getValues().map(function (row, index) {
    try {
      const record = JSON.parse(String(row[1] || ""));
      if (!record || record.id !== String(row[0])) throw new Error("El ID no coincide con la fila.");
      return record;
    } catch (error) {
      throw new Error("Registro inválido en " + sheet.getName() + ", fila " + (index + 2) + ".");
    }
  });
}

function getAlmaQuoteAmountColumn_(sheet) {
  const width = Math.max(sheet.getLastColumn(), 1);
  const headers = sheet.getRange(1, 1, 1, width).getDisplayValues()[0];
  const existing = headers.indexOf("Valor estimado (USD)");
  if (existing >= 0) return existing + 1;
  const column = Math.max(width + 1, 17);
  if (column > sheet.getMaxColumns()) sheet.insertColumnsAfter(sheet.getMaxColumns(), column - sheet.getMaxColumns());
  sheet.getRange(1, column).setValue("Valor estimado (USD)");
  return column;
}

function readAlmaQuotes_(spreadsheet) {
  const sheet = getQuoteSheet_();
  const amountColumn = getAlmaQuoteAmountColumn_(sheet);
  if (sheet.getLastRow() < 2) return [];
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, Math.max(sheet.getLastColumn(), amountColumn)).getValues();
  return rows.filter(function (row) { return String(row[0] || "").trim(); }).map(function (row) {
    const rawDate = row[1];
    const date = rawDate instanceof Date && !isNaN(rawDate.getTime())
      ? Utilities.formatDate(rawDate, Session.getScriptTimeZone(), "yyyy-MM-dd")
      : String(rawDate || "").slice(0, 10);
    return {
      id: String(row[0]),
      code: String(row[0]),
      client: String(row[2] || ""),
      ownerEmail: String(row[4] || "").trim().toLowerCase(),
      service: String(row[6] || ""),
      amount: row[amountColumn - 1] === "" ? "" : Number(row[amountColumn - 1]),
      date: date,
      status: String(row[13] || "Nueva"),
      notes: String(row[12] || ""),
      createdAt: rawDate instanceof Date ? rawDate.toISOString() : "",
      updatedAt: rawDate instanceof Date ? rawDate.toISOString() : "",
    };
  });
}

function normalizeAlmaManagementRecord_(module, input) {
  const schema = ALMA_MANAGEMENT_FIELDS[module];
  if (!schema || !input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Módulo o registro inválido.");
  }
  if (JSON.stringify(input).length > 12000) throw new Error("El registro excede el tamaño permitido.");

  const allowed = Object.assign({ id: 100, createdAt: 40, updatedAt: 40 }, schema.text);
  if (schema.numbers) Object.keys(schema.numbers).forEach(function (key) { allowed[key] = 32; });
  const unknown = Object.keys(input).filter(function (key) {
    return !Object.prototype.hasOwnProperty.call(allowed, key);
  });
  if (unknown.length) throw new Error("El registro contiene campos no permitidos.");

  const record = {};
  Object.keys(allowed).forEach(function (key) {
    if (input[key] == null || input[key] === "") {
      record[key] = "";
      return;
    }
    if (schema.numbers && schema.numbers[key]) {
      const number = Number(input[key]);
      if (!Number.isFinite(number) || number < schema.numbers[key].min) {
        if (schema.numbers[key].optional && input[key] === "") {
          record[key] = "";
          return;
        }
        throw new Error("El campo numérico " + key + " no es válido.");
      }
      record[key] = number;
      return;
    }
    const value = String(input[key]).trim();
    if (value.length > allowed[key]) throw new Error("El campo " + key + " excede el largo permitido.");
    if (["startDate", "endDate", "dueDate", "date", "lastMaintenance", "registrationDate"].indexOf(key) >= 0 && value &&
        !isValidAlmaManagementDate_(value)) {
      throw new Error("La fecha " + key + " no es válida.");
    }
    record[key] = value;
  });

  if (module === "development") {
    if (!record.billingPeriod && record.annualPrice !== "") record.billingPeriod = "Anual";
    if (record.price === "" && record.billingPeriod === "Anual" && record.annualPrice !== "") {
      record.price = record.annualPrice;
    }
    if (record.price === "" && record.billingPeriod === "Prueba") record.price = 0;
    if (record.billingPeriod === "Anual" && record.annualPrice === "" && record.price !== "") {
      record.annualPrice = record.price;
    }
    if (record.billingPeriod === "Mensual") record.annualPrice = "";
  }

  record.id = record.id || Utilities.getUuid();
  if (!/^[A-Za-z0-9._-]{1,100}$/.test(record.id)) throw new Error("El ID del registro no es válido.");
  schema.required.forEach(function (key) {
    if (!record[key]) throw new Error("Completa el campo obligatorio " + key + ".");
  });
  if (module === "quotes" && !/^[A-Za-z0-9._-]{1,100}$/.test(record.code)) {
    throw new Error("El código de cotización solo puede incluir letras, números, punto, guion y guion bajo.");
  }
  Object.keys(schema.enums || {}).forEach(function (key) {
    if (record[key] && schema.enums[key].indexOf(record[key]) < 0) {
      throw new Error("El valor de " + key + " no está permitido.");
    }
  });
  if (module === "development") {
    if (record.application !== "IPE3 Control Óptico") {
      throw new Error("La aplicación de este módulo está fijada en IPE3 Control Óptico.");
    }
    const ranges = {
      "Básico / Emprendedor": { min: 240, max: 300 },
      "Profesional / Estándar": { min: 380, max: 480 },
      "Multi-Sucursal / Clínica": { min: 650 },
    };
    const isTrial = record.paymentStatus === "Prueba";
    if (isTrial) {
      const trialDays = (Date.parse(record.endDate + "T00:00:00Z") - Date.parse(record.startDate + "T00:00:00Z")) / 86400000 + 1;
      if (record.plan !== "Demo gratuita" || record.billingPeriod !== "Prueba" ||
          record.price !== 0 || record.status !== "Activa" || trialDays !== 10) {
        throw new Error("La demo debe estar activa y durar exactamente 10 días calendario con precio cero.");
      }
    } else {
      const range = ranges[record.plan];
      if (!range || !["Mensual", "Anual"].includes(record.billingPeriod) ||
          !Number.isFinite(record.price) || record.price <= 0 ||
          (record.billingPeriod === "Anual" &&
            (record.price < range.min || (range.max != null && record.price > range.max)))) {
        throw new Error("El periodo o precio no corresponde al plan seleccionado.");
      }
    }
    if (record.endDate && (!record.startDate || record.endDate <= record.startDate)) {
      throw new Error("La fecha de vencimiento debe ser posterior al inicio de vigencia.");
    }
    if (record.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email)) {
      throw new Error("Escribe un correo electrónico válido para el cliente.");
    }
    if (String(record.application || "").trim().toLowerCase() === "ipe3 control óptico") {
      ["email", "opticaId", "driveFolderId", "clinicalSpreadsheetId", "operationsSpreadsheetId"].forEach(function (key) {
        if (!record[key]) throw new Error("Completa el campo obligatorio " + key + " para Control Óptico.");
      });
      if (!/^[A-Za-z0-9._-]{1,100}$/.test(record.opticaId)) {
        throw new Error("El ID de la óptica no es válido.");
      }
      if (!extractGoogleDriveFolderId_(record.driveFolderId)) {
        throw new Error("La carpeta Drive clínica no es válida.");
      }
      if (!extractGoogleSpreadsheetId_(record.clinicalSpreadsheetId) ||
          !extractGoogleSpreadsheetId_(record.operationsSpreadsheetId)) {
        throw new Error("Las hojas clínicas y operativas deben ser enlaces o IDs válidos de Google Sheets.");
      }
    }
    if (record.status === "Activa" && (!record.startDate || !record.endDate)) {
      throw new Error("Una licencia activa necesita fechas de inicio y vencimiento.");
    }
  }
  if (module === "quotes") record.code = record.code || record.id;
  record.createdAt = record.createdAt || new Date().toISOString();
  record.updatedAt = new Date().toISOString();
  return record;
}

function upsertAlmaManagementRecord_(module, record) {
  batchUpsertAlmaManagementRecords_(module, [record]);
}

function batchUpsertAlmaManagementRecords_(module, records) {
  if (module === "quotes") {
    batchUpsertAlmaQuotes_(records);
    return;
  }
  if (module === "development") {
    batchUpsertAlmaDevelopmentLicensesInFirestore_(records);
    return;
  }
  const spreadsheet = getAlmaManagementSpreadsheet_();
  const sheet = getAlmaModuleSheet_(spreadsheet, module);
  const lastRow = sheet.getLastRow();
  const rows = lastRow < 2 ? [] : sheet.getRange(2, 1, lastRow - 1, 4).getValues();
  const rowById = new Map(rows.map(function (row, index) { return [String(row[0]), index]; }));
  records.forEach(function (record) {
    const found = rowById.get(record.id);
    if (found !== undefined) {
      const existing = JSON.parse(String(rows[found][1] || "{}"));
      record.createdAt = existing.createdAt || record.createdAt;
      rows[found] = almaManagementRow_(record);
    } else {
      rowById.set(record.id, rows.length);
      rows.push(almaManagementRow_(record));
    }
  });
  if (rows.length) {
    sheet.getRange(2, 1, rows.length, 4).setValues(rows);
  }
}

function almaManagementRow_(record) {
  return [
    safeSheetText_(record.id, 100),
    safeSheetText_(JSON.stringify(record), 20000),
    record.createdAt,
    record.updatedAt,
  ];
}

function batchUpsertAlmaQuotes_(records) {
  const sheet = getQuoteSheet_();
  const amountColumn = getAlmaQuoteAmountColumn_(sheet);
  const lastRow = sheet.getLastRow();
  const width = Math.max(sheet.getLastColumn(), amountColumn);
  const rows = lastRow < 2 ? [] : sheet.getRange(2, 1, lastRow - 1, width).getValues();
  const rowById = new Map(rows.map(function (row, index) { return [String(row[0]), index]; }));
  records.forEach(function (record) {
    const found = rowById.get(record.id);
    const duplicateCode = rowById.get(record.code || record.id);
    if (duplicateCode !== undefined && duplicateCode !== found) {
      throw new Error("Ya existe una cotización con ese código.");
    }
    const row = found === undefined ? Array(width).fill("") : rows[found];
    const date = record.date ? new Date(record.date + "T12:00:00") : new Date();
    if (isNaN(date.getTime())) throw new Error("La fecha de la cotización no es válida.");
    if (found !== undefined && String(row[0]) !== String(record.code || record.id)) {
      rowById.delete(String(row[0]));
    }
    row[0] = safeSheetText_(record.code || record.id, 100);
    row[1] = date;
    row[2] = safeSheetText_(record.client, 180);
    if (record.ownerEmail || found === undefined) {
      row[4] = safeSheetText_(record.ownerEmail || "", 254);
    }
    row[6] = safeSheetText_(record.service, 120);
    row[12] = safeSheetText_(record.notes, 4000);
    row[13] = safeSheetText_(record.status, 40);
    row[amountColumn - 1] = record.amount === "" ? "" : record.amount;
    if (found === undefined) {
      rowById.set(String(record.code || record.id), rows.length);
      rows.push(row);
    } else {
      rows[found] = row;
      rowById.set(String(record.code || record.id), found);
    }
  });
  if (rows.length) sheet.getRange(2, 1, rows.length, width).setValues(rows);
}

function deleteAlmaManagementRecord_(module, id) {
  if (module === "quotes") throw new Error("Las cotizaciones recibidas deben conservarse como historial; cambia su estado en lugar de eliminarlas.");
  if (module === "development") {
    deleteAlmaDevelopmentLicenseFromFirestore_(id);
    return;
  }
  const sheet = getAlmaModuleSheet_(getAlmaManagementSpreadsheet_(), module);
  const safeId = String(id || "");
  if (!/^[A-Za-z0-9._-]{1,100}$/.test(safeId)) throw new Error("El ID del registro no es válido.");
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) throw new Error("No se encontró el registro.");
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues().flat();
  const found = ids.indexOf(safeId);
  if (found < 0) throw new Error("No se encontró el registro.");
  sheet.deleteRow(found + 2);
}

function importAlmaDirectories_(data) {
  const lists = {
    clients: Array.isArray(data.clients) ? data.clients : [],
    projects: Array.isArray(data.projects) ? data.projects : [],
  };
  if (lists.clients.length > 2000 || lists.projects.length > 2000) {
    throw new Error("El catálogo contiene demasiadas carpetas para importar.");
  }
  const counts = { clients: 0, projects: 0 };
  Object.keys(lists).forEach(function (module) {
    const existing = readAlmaModuleSheet_(getAlmaManagementSpreadsheet_(), module);
    const names = new Set(existing.map(function (record) {
      return normalizeAlmaDirectoryName_(record.name || record.organization);
    }));
    const sourcePaths = new Set(existing.map(function (record) {
      return normalizeAlmaDirectoryName_(record.sourcePath);
    }).filter(Boolean));
    const newRecords = [];
    lists[module].forEach(function (rawName) {
      if (typeof rawName !== "string") throw new Error("El catálogo contiene un nombre de carpeta no válido.");
      const name = rawName.trim();
      if (!name || name.length > 180 || /[\\/\u0000-\u001f]/.test(name)) {
        throw new Error("El catálogo contiene un nombre de carpeta no válido.");
      }
      const normalized = normalizeAlmaDirectoryName_(name);
      const sourcePath = (module === "clients" ? "ADMINISTRATIVO/CLIENTES/" : "PROYECTOS/") + name;
      if (names.has(normalized) || sourcePaths.has(normalizeAlmaDirectoryName_(sourcePath))) return;
      const record = normalizeAlmaManagementRecord_(module, {
        id: "folder-" + Utilities.getUuid(),
        name: name,
        status: "Por revisar",
        notes: "Nombre importado de la carpeta local. Completar y verificar los datos.",
        sourcePath: sourcePath,
      });
      newRecords.push(record);
      names.add(normalized);
      sourcePaths.add(normalizeAlmaDirectoryName_(sourcePath));
      counts[module] += 1;
    });
    if (newRecords.length) batchUpsertAlmaManagementRecords_(module, newRecords);
  });
  return counts;
}

function normalizeAlmaDirectoryName_(value) {
  return String(value || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function isValidAlmaManagementDate_(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return !isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function restoreAlmaManagementRecords_(records) {
  if (!records || typeof records !== "object" || Array.isArray(records)) {
    throw new Error("El archivo de respaldo no contiene registros válidos.");
  }
  const modules = Object.keys(ALMA_MANAGEMENT_FIELDS);
  if (modules.some(function (module) {
    return module === "development" ? records[module] != null && !Array.isArray(records[module]) : !Array.isArray(records[module]);
  })) {
    throw new Error("El respaldo no contiene todos los módulos de NUKLEO360.");
  }
  const total = modules.reduce(function (sum, module) { return sum + (records[module] || []).length; }, 0);
  if (total > 1000) throw new Error("El respaldo supera el límite de 1.000 registros.");
  modules.forEach(function (module) {
    const normalized = (records[module] || []).map(function (input) {
      return normalizeAlmaManagementRecord_(module, input);
    });
    if (normalized.length) batchUpsertAlmaManagementRecords_(module, normalized);
  });
}

function logAlmaManagementAction_(identity, action, module, recordId) {
  const spreadsheet = getAlmaManagementSpreadsheet_();
  let sheet = spreadsheet.getSheetByName("ALMA_Auditoria");
  if (!sheet) {
    sheet = spreadsheet.insertSheet("ALMA_Auditoria");
    sheet.appendRow(["timestamp", "uid", "email", "action", "module", "record_id"]);
    sheet.setFrozenRows(1);
  }
  sheet.appendRow([
    new Date(),
    safeSheetText_(identity.uid, 128),
    safeSheetText_(identity.email, 254),
    safeSheetText_(action, 40),
    safeSheetText_(module, 80),
    safeSheetText_(recordId, 100),
  ]);
}
