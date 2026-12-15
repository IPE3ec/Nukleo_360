"use strict";

const crypto = require("node:crypto");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { FieldValue, getFirestore } = require("firebase-admin/firestore");
const { getMessaging } = require("firebase-admin/messaging");
const { defineSecret, defineString } = require("firebase-functions/params");
const { HttpsError, onCall, onRequest } = require("firebase-functions/v2/https");

initializeApp();

const almaApiUrl = defineString("ALMA_API_URL");
const almaPushSecret = defineSecret("ALMA_PUSH_SECRET");
const db = getFirestore();
const pushTokens = db.collection("almaPushTokens");
const appUrl = "https://ipe3ec.github.io/IPE3-Engineering/";
const allowedViews = new Set([
  "dashboard",
  "clients",
  "quotes",
  "projects",
  "tasks",
  "expenses",
  "equipment",
  "products",
  "calendar",
  "documents",
  "users",
]);

function tokenDocumentId(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function validateFcmToken(value) {
  const token = typeof value === "string" ? value.trim() : "";
  if (!token || token.length > 4096 || /\s/.test(token)) {
    throw new HttpsError("invalid-argument", "El token de notificaciones no es válido.");
  }
  return token;
}

async function verifyCaller(request, idToken) {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Inicia sesión para continuar.");
  }
  if (typeof idToken !== "string" || !idToken) {
    throw new HttpsError("unauthenticated", "No se pudo verificar la identidad de Firebase.");
  }

  let decoded;
  try {
    decoded = await getAuth().verifyIdToken(idToken);
  } catch (error) {
    throw new HttpsError("unauthenticated", "La sesión de Firebase no es válida o expiró.");
  }
  if (decoded.uid !== request.auth.uid || !decoded.email || decoded.email_verified !== true) {
    throw new HttpsError("permission-denied", "Se requiere una cuenta con correo verificado.");
  }
  return decoded;
}

async function callAppsScriptApi(payload) {
  const url = almaApiUrl.value();
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(url)) {
    throw new HttpsError("failed-precondition", "Configura ALMA_API_URL con la URL /exec activa de Apps Script.");
  }

  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    throw new HttpsError("unavailable", "No se pudo contactar con Apps Script.");
  }

  let result;
  try {
    result = await response.json();
  } catch (error) {
    throw new HttpsError("unavailable", "Apps Script no devolvió una respuesta JSON válida.");
  }
  if (!result || typeof result !== "object" || !response.ok || !result.success) {
    throw new HttpsError("permission-denied", result?.message || "Apps Script rechazó la operación.");
  }
  return result;
}

async function callAppsScript(action, values) {
  return callAppsScriptApi({ type: "management", action, ...values });
}

exports.almaApi = onCall({ region: "us-central1" }, async (request) => {
  const data = request.data;
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new HttpsError("invalid-argument", "La solicitud no tiene un formato válido.");
  }

  const { type, action, idToken, ...values } = data;
  if (!["management", "rewards"].includes(type)) {
    throw new HttpsError("invalid-argument", "El tipo de solicitud no es válido.");
  }
  if (typeof action !== "string" || !action.trim() || action.length > 100) {
    throw new HttpsError("invalid-argument", "La acción no es válida.");
  }
  await verifyCaller(request, idToken);
  return callAppsScriptApi({ type, action, ...values, idToken });
});

async function removeUserPushTokens(uid) {
  const snapshot = await pushTokens.where("uid", "==", uid).get();
  for (let offset = 0; offset < snapshot.docs.length; offset += 450) {
    const batch = db.batch();
    snapshot.docs.slice(offset, offset + 450).forEach((document) => batch.delete(document.ref));
    await batch.commit();
  }
}

exports.registerAlmaPushToken = onCall({ region: "us-central1" }, async (request) => {
  const identity = await verifyCaller(request, request.data?.idToken);
  const token = validateFcmToken(request.data?.token);
  const access = await callAppsScript("accessStatus", { idToken: request.data.idToken });
  if (access.status !== "approved" || !access.role) {
    throw new HttpsError("permission-denied", "Solo las cuentas aprobadas por IPE3 pueden registrar avisos push.");
  }

  await pushTokens.doc(tokenDocumentId(token)).set({
    uid: identity.uid,
    email: identity.email.toLowerCase(),
    token,
    updatedAt: FieldValue.serverTimestamp(),
  });
  return { success: true };
});

exports.unregisterAlmaPushToken = onCall({ region: "us-central1" }, async (request) => {
  await verifyCaller(request, request.data?.idToken);
  const token = validateFcmToken(request.data?.token);
  await pushTokens.doc(tokenDocumentId(token)).delete();
  return { success: true };
});

exports.deleteAlmaFirebaseUser = onCall({ region: "us-central1" }, async (request) => {
  const identity = await verifyCaller(request, request.data?.idToken);
  const email = typeof request.data?.email === "string" ? request.data.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpsError("invalid-argument", "El correo que se eliminará no es válido.");
  }
  if (identity.email.toLowerCase() === email) {
    throw new HttpsError("permission-denied", "No puedes eliminar tu propia cuenta.");
  }

  let target;
  try {
    target = await getAuth().getUserByEmail(email);
  } catch (error) {
    if (error.code === "auth/user-not-found") {
      throw new HttpsError("not-found", "No existe una cuenta Firebase Authentication con ese correo.");
    }
    throw new HttpsError("internal", "No se pudo consultar la cuenta de Firebase.");
  }
  if (target.uid === identity.uid) {
    throw new HttpsError("permission-denied", "No puedes eliminar tu propia cuenta.");
  }

  await callAppsScript("revokeAccessForFirebaseDeletion", {
    email,
    idToken: request.data.idToken,
  });
  try {
    await removeUserPushTokens(target.uid);
  } catch (error) {
    throw new HttpsError(
      "failed-precondition",
      "El acceso de NUKLEO360 fue revocado, pero no se pudieron retirar los tokens push. Reintenta la eliminación."
    );
  }
  try {
    await getAuth().deleteUser(target.uid);
  } catch (error) {
    if (error.code !== "auth/user-not-found") {
      throw new HttpsError(
        "failed-precondition",
        "El acceso de NUKLEO360 fue revocado, pero Firebase no pudo borrar la cuenta. Reintenta la eliminación."
      );
    }
  }
  return { success: true, email };
});

function matchesPushSecret(provided) {
  const expectedValue = almaPushSecret.value();
  if (!expectedValue || typeof provided !== "string") return false;
  const expected = Buffer.from(expectedValue);
  const actual = Buffer.from(provided);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

async function findPushTokens(emails) {
  const documents = [];
  for (let offset = 0; offset < emails.length; offset += 30) {
    const chunk = emails.slice(offset, offset + 30);
    if (!chunk.length) continue;
    const result = await pushTokens.where("email", "in", chunk).get();
    documents.push(...result.docs);
  }
  return documents;
}

async function deliverPush(requestBody) {
  if (!Array.isArray(requestBody.recipients) || requestBody.recipients.length > 200) {
    throw new Error("La lista de destinatarios no es válida o supera el límite.");
  }
  const recipients = [...new Set(requestBody.recipients
    .filter((email) => typeof email === "string")
    .map((email) => email.trim().toLowerCase())
    .filter((email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))];
  if (!recipients.length) return { success: true, sent: 0, failed: 0 };

  const tokenDocuments = await findPushTokens(recipients);
  const activeTokens = tokenDocuments
    .map((document) => ({ ref: document.ref, token: document.get("token") }))
    .filter((entry) => typeof entry.token === "string" && entry.token);
  if (!activeTokens.length) return { success: true, sent: 0, failed: 0 };

  const requestedView = String(requestBody.view || "");
  const view = allowedViews.has(requestedView) ? requestedView : "dashboard";
  const notificationTitle = String(requestBody.title || "Actualización de NUKLEO360").slice(0, 120);
  const notificationBody = String(requestBody.message || "Tienes una actualización en NUKLEO360.").slice(0, 500);
  const link = new URL(appUrl);
  link.searchParams.set("almaView", view);
  const data = {
    view,
    recordId: String(requestBody.recordId || "").slice(0, 100),
    url: link.toString(),
  };
  let sent = 0;
  let failed = 0;
  const staleTokenReferences = [];

  for (let offset = 0; offset < activeTokens.length; offset += 500) {
    const group = activeTokens.slice(offset, offset + 500);
    const result = await getMessaging().sendEachForMulticast({
      tokens: group.map((entry) => entry.token),
      data,
      webpush: {
        notification: {
          title: notificationTitle,
          body: notificationBody,
          icon: `${appUrl}assets/alma-192.png`,
          badge: `${appUrl}assets/alma-192.png`,
        },
        fcmOptions: { link: link.toString() },
      },
    });
    result.responses.forEach((sendResult, index) => {
      if (sendResult.success) {
        sent += 1;
        return;
      }
      failed += 1;
      if ([
        "messaging/registration-token-not-registered",
        "messaging/invalid-registration-token",
      ].includes(sendResult.error?.code)) {
        staleTokenReferences.push(group[index].ref);
      }
    });
  }
  for (let offset = 0; offset < staleTokenReferences.length; offset += 450) {
    const batch = db.batch();
    staleTokenReferences.slice(offset, offset + 450).forEach((reference) => batch.delete(reference));
    await batch.commit();
  }
  return { success: failed === 0, sent, failed };
}

exports.sendAlmaPush = onRequest(
  { region: "us-central1", secrets: [almaPushSecret] },
  async (request, response) => {
    if (request.method !== "POST") {
      response.set("Allow", "POST").status(405).json({ success: false, message: "Método no permitido." });
      return;
    }
    if (!matchesPushSecret(request.get("X-ALMA-PUSH-SECRET") || "")) {
      response.status(401).json({ success: false, message: "No autorizado." });
      return;
    }
    if (request.body?.action === "health") {
      response.status(200).json({ success: true });
      return;
    }
    if (request.body?.action !== "send") {
      response.status(400).json({ success: false, message: "Acción no válida." });
      return;
    }
    try {
      const result = await deliverPush(request.body);
      response.status(result.success ? 200 : 502).json({
        ...result,
        message: result.success ? "" : "Uno o más avisos push no se pudieron entregar.",
      });
    } catch (error) {
      console.error("ALMA: falló la entrega de avisos push.", error);
      response.status(500).json({ success: false, message: error.message || "Falló la entrega push." });
    }
  }
);
