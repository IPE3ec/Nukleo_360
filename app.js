const DEVELOPMENT_PLANS = [
  {
    label: "Demo gratuita",
    price: "$0 / 10 días",
    min: 0,
    max: 0,
    ideal: "Prueba privada de Control Óptico para una óptica.",
    includes: ["Acceso por 10 días", "Datos aislados en recursos privados de la óptica"],
  },
  {
    label: "Básico / Emprendedor",
    price: "$240–$300 USD / año",
    min: 240,
    max: 300,
    ideal: "Ópticas independientes pequeñas o consultorios recién abiertos (1 sucursal, 1 o 2 usuarios).",
    includes: ["Panel operativo", "Gestión de pedidos", "Registro de pacientes y recetas", "Control básico de tienda"],
  },
  {
    label: "Profesional / Estándar",
    recommended: true,
    price: "$380–$480 USD / año",
    min: 380,
    max: 480,
    ideal: "Ópticas establecidas con flujo constante de clientes.",
    includes: ["Todo lo del plan Básico", "Módulo completo de Finanzas", "Dashboard con métricas avanzadas", "Roles Administrador, Finanzas y Operativo", "Notificaciones y soporte prioritario por WhatsApp"],
  },
  {
    label: "Multi-Sucursal / Clínica",
    price: "$650–$850+ USD / año",
    min: 650,
    max: null,
    ideal: "Ópticas con varias sucursales o que incluyen laboratorio propio.",
    includes: ["Múltiples puntos de venta", "Usuarios ilimitados", "Reportes consolidados", "Personalización adicional"],
  },
];

const MODULES = {
  clients: {
    label: "Clientes",
    singular: "cliente",
    description: "Organiza los contactos e instituciones con las que trabaja IPE3.",
    icon: "◉",
    fields: [
      { key: "name", label: "Cliente / organización", required: true },
      { key: "registrationDate", label: "Fecha de registro (proforma más antigua)", type: "date" },
      { key: "organization", label: "Nombre del contacto (opcional)" },
      { key: "businessType", label: "Giro de negocio", type: "text", maxLength: 100, options: ["Residencial", "Comercial", "Industrial", "Salud", "Educación", "Construcción", "Sector público", "Telecomunicaciones", "Transporte", "Agroindustria", "Otro"] },
      { key: "phone", label: "Teléfono", type: "tel" },
      { key: "email", label: "Correo electrónico", type: "email" },
      { key: "status", label: "Estado", type: "select", options: ["Por revisar", "Activo", "Prospecto", "Inactivo"], required: true },
      { key: "notes", label: "Notas", type: "textarea", full: true }
    ],
    columns: [
      { key: "name", label: "Cliente / organización", primary: true, sub: "organization" },
      { key: "businessType", label: "Giro de negocio" },
      { key: "registrationDate", label: "Fecha de registro" },
      { key: "completedWorkCount", label: "Trabajos realizados" },
      { key: "phone", label: "Teléfono" },
      { key: "email", label: "Correo" },
      { key: "pdfs", label: "PDFs" },
      { key: "status", label: "Estado", badge: true }
    ]
  },
  quotes: {
    label: "Cotizaciones",
    singular: "cotización",
    description: "Consulta y administra cotizaciones recibidas desde el sitio de IPE3.",
    icon: "▤",
    fields: [
      { key: "code", label: "Código", required: true },
      { key: "client", label: "Cliente", required: true },
      { key: "service", label: "Servicio", type: "select", options: ["Proyectos eléctricos", "Domótica y automatización", "Seguridad electrónica", "Mantenimiento médico", "Otro"], required: true },
      { key: "amount", label: "Valor estimado (USD)", type: "number", min: "0", step: "0.01" },
      { key: "date", label: "Fecha", type: "date", required: true },
      { key: "status", label: "Estado", type: "select", options: ["Nueva", "Contactada", "Enviada", "Aceptada", "Rechazada", "Completada"], required: true },
      { key: "notes", label: "Notas", type: "textarea", full: true }
    ],
    columns: [
      { key: "code", label: "Código", primary: true, sub: "client" },
      { key: "service", label: "Servicio" },
      { key: "amount", label: "Valor", currency: true },
      { key: "date", label: "Fecha" },
      { key: "status", label: "Estado", badge: true }
    ]
  },
  projects: {
    label: "Proyectos",
    singular: "proyecto",
    description: "Controla el avance, responsables y fechas de los trabajos de ingeniería.",
    icon: "▦",
    fields: [
      { key: "name", label: "Nombre del proyecto", required: true },
      { key: "client", label: "Cliente" },
      { key: "manager", label: "Correo del técnico responsable", hint: "Usa el correo aprobado del técnico para que solo esa persona reciba avisos." },
      { key: "startDate", label: "Fecha de inicio", type: "date" },
      { key: "dueDate", label: "Fecha de entrega", type: "date" },
      { key: "status", label: "Estado", type: "select", options: ["Por revisar", "Planificado", "En curso", "En revisión", "Completado", "Pausado"], required: true },
      { key: "notes", label: "Notas", type: "textarea", full: true }
    ],
    columns: [
      { key: "name", label: "Proyecto", primary: true, sub: "client" },
      { key: "manager", label: "Técnico responsable" },
      { key: "startDate", label: "Inicio" },
      { key: "dueDate", label: "Entrega" },
      { key: "status", label: "Estado", badge: true }
    ]
  },
  tasks: {
    label: "Actividades",
    singular: "actividad",
    description: "Da seguimiento a tareas y compromisos del equipo.",
    icon: "✓",
    fields: [
      { key: "title", label: "Actividad", required: true },
      { key: "project", label: "Proyecto relacionado" },
      { key: "assignee", label: "Correo del técnico responsable", hint: "Usa el correo aprobado del técnico para que solo esa persona reciba avisos." },
      { key: "dueDate", label: "Fecha límite", type: "date" },
      { key: "priority", label: "Prioridad", type: "select", options: ["Baja", "Media", "Alta"], required: true },
      { key: "status", label: "Estado", type: "select", options: ["Pendiente", "En curso", "Completado"], required: true },
      { key: "notes", label: "Notas", type: "textarea", full: true }
    ],
    columns: [
      { key: "title", label: "Actividad", primary: true, sub: "project" },
      { key: "assignee", label: "Técnico responsable" },
      { key: "dueDate", label: "Fecha límite" },
      { key: "priority", label: "Prioridad" },
      { key: "status", label: "Estado", badge: true }
    ]
  },
  expenses: {
    label: "Gastos",
    singular: "gasto",
    description: "Lleva un registro sencillo de gastos operativos. No sustituye la contabilidad oficial.",
    icon: "$",
    fields: [
      { key: "description", label: "Descripción", required: true },
      { key: "category", label: "Categoría", type: "select", options: ["Materiales", "Transporte", "Herramientas", "Servicios", "Otro"], required: true },
      { key: "amount", label: "Valor (USD)", type: "number", min: "0.01", step: "0.01", required: true },
      { key: "date", label: "Fecha", type: "date", required: true },
      { key: "project", label: "Proyecto relacionado" },
      { key: "status", label: "Estado", type: "select", options: ["Pendiente", "Pagado"], required: true },
      { key: "notes", label: "Notas", type: "textarea", full: true }
    ],
    columns: [
      { key: "description", label: "Descripción", primary: true, sub: "category" },
      { key: "project", label: "Proyecto" },
      { key: "amount", label: "Valor", currency: true },
      { key: "date", label: "Fecha" },
      { key: "status", label: "Estado", badge: true }
    ]
  },
  equipment: {
    label: "Equipos",
    singular: "equipo",
    description: "Mantén un inventario básico de equipos, herramientas y activos de trabajo.",
    icon: "⌘",
    fields: [
      { key: "name", label: "Equipo o herramienta", required: true },
      { key: "serial", label: "Código o número de serie" },
      { key: "location", label: "Ubicación" },
      { key: "assignedTo", label: "Correo del técnico asignado", hint: "Usa el correo aprobado del técnico para que solo esa persona reciba avisos." },
      { key: "lastMaintenance", label: "Último mantenimiento", type: "date" },
      { key: "status", label: "Estado", type: "select", options: ["Disponible", "En uso", "En mantenimiento", "Fuera de servicio"], required: true },
      { key: "notes", label: "Notas", type: "textarea", full: true }
    ],
    columns: [
      { key: "name", label: "Equipo", primary: true, sub: "serial" },
      { key: "location", label: "Ubicación" },
      { key: "assignedTo", label: "Técnico asignado" },
      { key: "lastMaintenance", label: "Mantenimiento" },
      { key: "status", label: "Estado", badge: true }
    ]
  },
  products: {
    label: "Productos",
    singular: "producto",
    description: "Consulta el catálogo y los precios de venta con un 30% sobre el costo distribuidor, antes de IVA.",
    icon: "▣",
    fields: [
      { key: "name", label: "Producto", required: true },
      { key: "code", label: "Código / modelo" },
      { key: "category", label: "Categoría", required: true },
      { key: "distributorPrice", label: "Precio distribuidor (USD)", type: "number", min: "0.01", step: "0.01", required: true },
      { key: "sourcePath", label: "Archivo de origen" },
      { key: "notes", label: "Notas", type: "textarea", full: true }
    ],
    columns: [
      { key: "name", label: "Producto", primary: true, sub: "code" },
      { key: "category", label: "Categoría" },
      { key: "distributorPrice", label: "Distribuidor", currency: true },
      { key: "salePrice", label: "Venta antes de IVA", currency: true }
    ]
  },
  development: {
    label: "Desarrollo",
    singular: "licencia",
    description: "Administra las demos y licencias mensuales o anuales de las aplicaciones desarrolladas.",
    icon: "⌘",
    fields: [
      { key: "application", label: "Aplicación", required: true, default: "IPE3 Control Óptico", readOnly: true, hint: "Aplicación fija de esta sección." },
      { key: "customer", label: "Cliente / óptica", required: true },
      { key: "opticaId", label: "ID de la óptica en Control Óptico", required: true, hint: "Identificador usado en sus enlaces, por ejemplo optica_ID_DE_EJEMPLO." },
      { key: "driveFolderId", label: "Carpeta Drive clínica (URL o ID)", required: true, hint: "Carpeta privada de esta óptica; el Apps Script desplegado debe tener permiso de edición." },
      { key: "clinicalSpreadsheetId", label: "Hoja de historias clínicas (URL o ID)", required: true },
      { key: "operationsSpreadsheetId", label: "Hoja de operaciones (URL o ID)", required: true },
      { key: "contactName", label: "Persona de contacto" },
      { key: "email", label: "Correo de acceso / licencia", type: "email", required: true, hint: "Debe coincidir con el correo verificado usado para iniciar sesión en Control Óptico." },
      { key: "phone", label: "Teléfono", type: "tel" },
      { key: "plan", label: "Plan", type: "select", options: DEVELOPMENT_PLANS.map((plan) => plan.label), required: true },
      { key: "billingPeriod", label: "Periodo", type: "select", options: ["Mensual", "Anual", "Prueba"], required: true, default: "Anual" },
      { key: "price", label: "Precio acordado (USD)", type: "number", min: "0", step: "0.01", legacyKey: "annualPrice" },
      { key: "startDate", label: "Inicio de vigencia", type: "date" },
      { key: "endDate", label: "Fin de vigencia", type: "date" },
      { key: "status", label: "Estado de licencia", type: "select", options: ["Prospecto", "Pendiente de pago", "Activa", "Vencida", "Cancelada"], required: true, default: "Prospecto" },
      { key: "paymentStatus", label: "Estado de pago", type: "select", options: ["Pendiente", "Pagado", "Prueba"], required: true, default: "Pendiente" },
      { key: "notes", label: "Notas", type: "textarea", full: true }
    ],
    columns: [
      { key: "customer", label: "Cliente / óptica", primary: true, sub: "application" },
      { key: "plan", label: "Plan" },
      { key: "billingPeriod", label: "Periodo" },
      { key: "price", label: "Precio", currency: true, legacyKey: "annualPrice" },
      { key: "startDate", label: "Inicio" },
      { key: "endDate", label: "Vence" },
      { key: "status", label: "Licencia", badge: true },
      { key: "paymentStatus", label: "Pago", badge: true }
    ]
  }
};

const EMPTY_DATA = () => Object.fromEntries(Object.keys(MODULES).map((key) => [key, []]));
const NAV_LABELS = {
  dashboard: "Resumen",
  users: "Usuarios",
  calendar: "Calendario",
  documents: "Documentos",
  "read-first": "Léeme primero",
  servers: "Servidores",
  "sql-server": "SQL Server",
  "quote-builder": "Cotizador",
  ...Object.fromEntries(Object.entries(MODULES).map(([key, value]) => [key, value.label]))
};
const ROLE_VIEWS = {
  superadmin: ["dashboard", "users", "calendar", "documents", "clients", "quotes", "quote-builder", "projects", "tasks", "expenses", "equipment", "products", "development", "servers", "sql-server"],
  admin: ["dashboard", "calendar", "documents", "clients", "quotes", "quote-builder", "projects", "tasks", "expenses", "equipment", "products"],
  tecnico: ["dashboard", "calendar", "projects", "tasks", "equipment"],
  usuario: ["dashboard", "quotes"],
};
Object.values(ROLE_VIEWS).forEach((views) => views.push("read-first"));
const ROLE_LABELS = {
  superadmin: "Superadministrador",
  admin: "Administrador",
  tecnico: "Técnico",
  usuario: "Cliente",
};
const QUOTE_EXCEL_URL = "https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js";
const QUOTE_EXCEL_INTEGRITY = "sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT";
const QUOTE_MAX_EXCEL_BYTES = 10 * 1024 * 1024;
const QUOTE_MAX_ITEMS = 150;
const QUOTE_BUILDER_VERSION = "1.1.0";
const QUOTE_SLOGANS = [
  "Ingeniería que conecta confianza, tecnología y futuro.",
  "Cuidamos la tecnología que cuida a las personas.",
  "Precisión técnica, confianza para tu operación.",
  "Soluciones inteligentes para un mundo conectado.",
  "Innovación que hace funcionar lo esencial.",
  "Tecnología confiable, resultados que perduran.",
  "Ingeniería al servicio de tu tranquilidad.",
  "Conectamos ideas con soluciones seguras.",
  "Mantenimiento experto para equipos que importan.",
  "Automatización pensada para las personas.",
  "Protegemos tus espacios con tecnología inteligente.",
  "Energía, seguridad e innovación en buenas manos.",
  "Tu operación, siempre en buenas manos.",
  "Ciencia y experiencia para cuidar cada detalle.",
  "Excelencia técnica en cada proyecto.",
  "Tecnología que acompaña tu crecimiento.",
  "Soluciones precisas para desafíos reales.",
  "Confiabilidad que impulsa cada conexión.",
  "Ingeniería responsable, servicio cercano.",
  "Un mejor futuro empieza con tecnología confiable.",
];
const QUOTE_META_ALIASES = {
  clientAttention: ["atencion", "cliente", "nombre del cliente", "razon social", "institucion"],
  clientRuc: ["ruc", "identificacion tributaria"],
  clientLocation: ["ubicacion", "direccion", "direccion del cliente", "ciudad"],
  project: ["proyecto", "nombre del proyecto"],
  service: ["servicio", "tipo de servicio", "servicio cotizado"],
  date: ["fecha", "fecha de cotizacion"],
  validityDays: ["validez", "validez dias", "dias de validez"],
  preparedBy: ["elaborado por", "responsable", "asesor", "tecnico responsable"],
  preparedTitle: ["especialidad", "cargo", "profesion"],
  bankName: ["banco", "banco de transferencia"],
  bankType: ["tipo de cuenta", "cuenta bancaria"],
  bankAccount: ["numero de cuenta", "n de cuenta", "cuenta"],
  bankHolder: ["titular", "beneficiario"],
  paymentNote: ["pago rapido app", "nota de pago", "instrucciones de pago"],
  taxRate: ["iva", "iva porcentaje", "impuestos"],
  advancePercent: ["anticipo", "porcentaje de anticipo"],
};
const REWARDS_REDEMPTION_COST = 50;
const REWARDS_REDEMPTION_DESCRIPTION = "Mantenimiento preventivo básico de 1 equipo en Quito, mano de obra incluida; repuestos y traslados fuera de Quito no incluidos.";
const content = document.querySelector("#content");
const modalOverlay = document.querySelector("#modal-overlay");
const recordForm = document.querySelector("#record-form");
const formFields = document.querySelector("#form-fields");
const toast = document.querySelector("#toast");
const sidebar = document.querySelector("#sidebar");
const notificationOverlay = document.querySelector("#notification-overlay");
let activeView = "dashboard";
let readFirstDocument = "";
let readFirstManual = "";
let readFirstDocumentLoading = false;
let readFirstDocumentError = "";
let currentRole = "";
let dashboardPreviewRole = "";
let quoteDraft = null;
let quoteExcelLibraryPromise = null;
let quoteSloganIndex = -1;
let quoteBankSettings = null;
let quoteSettingsLoading = false;
let quoteSettingsLoaded = false;
let quoteSettingsError = "";
let quoteSettingsRequestUid = "";
let quoteSettingsRequestSequence = 0;
let clientRewards = null;
let clientRewardsLoading = false;
let clientRewardsError = "";
let rewardsConsentSubmitting = false;
let rewardsRedemptionSubmitting = false;
let serverStatus = null;
let serverStatusLoading = false;
let serverStatusError = "";
let registryStatus = null;
let registryStatusLoading = false;
let serverCommand = "";
let serverCommandPending = "";
let serverImportPending = null;
let sqlServerLoading = false;
let sqlServerError = "";
let sqlServerStatus = null;
let sqlImportPending = null;
let sqlSelectedFileName = "";
let sqlSelectedFile = null;
let sqlImportBeforeCount = 0;
let sqlLookupPending = null;
let sqlLookupResults = null;
let sqlLookupError = "";
let serverCommandHistory = [];
let serverPollingTimer = null;
let rewardsRequestSequence = 0;
let editingRecordId = null;
let toastTimer;
let data = EMPTY_DATA();
let companyCatalog = null;
let companyCatalogError = "";
let localProductCatalog = null;
let localProductCatalogError = "";
let localProductCatalogLoading = false;
let productCatalogTab = "local";
let localProductQuery = "";
let localProductLimit = 50;
let productReviewSelectedId = "";
let documentQuery = "";
let documentSection = "";
let documentLimit = 100;
let clientStatusFilter = "";
let clientBusinessTypeFilter = "";
let clientDateFromFilter = "";
let clientDateToFilter = "";
let calendarEvents = [];
let calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let calendarLoading = false;
let calendarError = "";
let calendarRequestSequence = 0;
let editingCalendarEventId = "";
let productReviewState = null;
let productReviewQuery = "";
let currentUser = null;
let firebaseAuth = null;
let firebaseFunctionsSdk = null;
let firebaseFunctions = null;
let almaApiBridgeFrame = null;
let almaApiBridgeWindow = null;
let almaApiBridgeReady = null;
let almaApiBridgeReadyResolve = null;
let almaApiBridgeReadyReject = null;
const pendingAlmaApiRequests = new Map();
const NUCLEO_SERVER_ACTIONS = new Set([
  "accessStatus",
  "requestAccess",
  "bootstrap",
  "listAccessRequests",
  "resolveAccessRequest",
  "listAccessUsers",
  "upsert",
  "delete",
  "importProducts",
  "restore",
]);
let firebaseMessagingSdk = null;
let firebaseMessaging = null;
let firebaseMessagingSupported = false;
let firebaseCloudFeatureError = "";
let pushActivatedForCurrentPage = false;
let notifications = [];
let notificationUnreadCount = 0;
let notificationPollTimer = null;
let notificationSessionUid = "";
let notificationRequestSequence = 0;
let notificationLoading = false;
let notificationError = "";
let notificationInitialLoadComplete = false;
let notificationRefreshQueued = false;
let notificationSoundEnabled = false;
let notificationAudioContext = null;
let notificationAnnouncementPending = false;
let pushRegistrationError = "";
let firebaseModules = null;
let legacyMigrationPrompted = false;
let accessRequests = [];
let accessRequestsLoading = false;
let accessRequestsError = "";
let accessRequestsRequestSequence = 0;
let accessUsers = [];
let accessUsersLoading = false;
let accessUsersError = "";
let accessUsersQuery = "";
let accessUsersStatusFilter = "";
let opticaAccessRequests = [];
let opticaAccessRequestsLoading = false;
let opticaAccessRequestsError = "";
let opticaAccessRequestsSequence = 0;

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function notify(message, isError = false) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.toggle("is-error", isError);
  toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
}

function readNotificationSoundPreference() {
  try {
    return window.localStorage.getItem("alma-notification-sound") === "enabled";
  } catch (error) {
    console.error("NUKLEO 360: no se pudo leer la preferencia de sonido.", error);
    return false;
  }
}

function saveNotificationSoundPreference(enabled) {
  try {
    window.localStorage.setItem("alma-notification-sound", enabled ? "enabled" : "disabled");
  } catch (error) {
    console.error("NUKLEO 360: no se pudo guardar la preferencia de sonido.", error);
  }
}

function getNotificationAudioContext() {
  if (notificationAudioContext) return notificationAudioContext;
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) return null;
  notificationAudioContext = new AudioContextConstructor();
  return notificationAudioContext;
}

function playNotificationSound() {
  if (!notificationSoundEnabled || notificationAudioContext?.state !== "running") return;
  const context = notificationAudioContext;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const start = context.currentTime;
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(880, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.16, start + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.32);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + 0.34);
}

function announcePendingNotificationCount() {
  if (!notificationSoundEnabled || !notificationAnnouncementPending ||
      typeof window.speechSynthesis === "undefined" ||
      typeof window.SpeechSynthesisUtterance !== "function") return;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;

  const message = notificationUnreadCount === 0
    ? "No tienes notificaciones pendientes."
    : notificationUnreadCount === 1
      ? "Tienes 1 notificación pendiente."
      : `Tienes ${notificationUnreadCount} notificaciones pendientes.`;
  const utterance = new window.SpeechSynthesisUtterance(message);
  utterance.lang = "es-EC";
  utterance.onstart = () => {
    notificationAnnouncementPending = false;
  };
  utterance.onerror = (event) => {
    notificationAnnouncementPending = true;
    if (event.error !== "not-allowed" && event.error !== "canceled") {
      console.error("NUKLEO 360: no se pudo leer en voz alta el contador de notificaciones.", event.error);
    }
  };
  window.speechSynthesis.speak(utterance);
  notificationAnnouncementPending = false;
}

async function toggleNotificationSound() {
  if (notificationSoundEnabled) {
    notificationSoundEnabled = false;
    saveNotificationSoundPreference(false);
    renderNotificationCenter();
    return;
  }
  const context = getNotificationAudioContext();
  if (!context) throw new Error("Este navegador no permite reproducir el aviso sonoro.");
  await context.resume();
  if (context.state !== "running") throw new Error("El navegador no habilitó el sonido. Revisa el modo silencioso del teléfono.");
  notificationSoundEnabled = true;
  saveNotificationSoundPreference(true);
  playNotificationSound();
  announcePendingNotificationCount();
  renderNotificationCenter();
}

function unlockSavedNotificationSound() {
  if (!notificationSoundEnabled) return;
  const context = getNotificationAudioContext();
  if (context && context.state !== "running") {
    context.resume().catch((error) => console.error("NUKLEO 360: no se pudo habilitar el audio tras la interacción.", error));
  }
  announcePendingNotificationCount();
}

function setAuthStatus(message, isError = false) {
  const status = document.querySelector("#auth-status");
  status.textContent = message || "";
  status.classList.toggle("is-error", isError);
}

function readNucleoTheme() {
  try {
    return window.localStorage.getItem("nucleo-pwa-theme") === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function applyNucleoTheme(theme) {
  const light = theme === "light";
  document.body.dataset.nucleoTheme = light ? "light" : "dark";
  document.querySelectorAll(".theme-toggle").forEach((button) => {
    button.setAttribute("aria-pressed", String(light));
    button.setAttribute("title", light ? "Cambiar a modo oscuro" : "Cambiar a modo claro");
    button.innerHTML = light
      ? '<span aria-hidden="true">◐</span><strong>Oscuro</strong>'
      : '<span aria-hidden="true">☀</span><strong>Claro</strong>';
  });
  try {
    window.localStorage.setItem("nucleo-pwa-theme", light ? "light" : "dark");
  } catch {
    // The selected theme remains active for this page even if storage is unavailable.
  }
}

function toggleNucleoTheme() {
  applyNucleoTheme(readNucleoTheme() === "light" ? "dark" : "light");
}

function clearExplicitSignOut() {
  try {
    window.localStorage.removeItem("nucleo-explicit-signout");
  } catch {
    // The authentication state remains valid even if storage is unavailable.
  }
}

function hideStartupScreen(delay = 0) {
  const screen = document.querySelector("#startup-screen");
  if (!screen) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const startedAt = Number(screen.dataset.sequenceStartedAt);
  const elapsed = Number.isFinite(startedAt) ? window.performance.now() - startedAt : 0;
  const sequenceDelay = reducedMotion ? 0 : Math.max(0, 4500 - elapsed);
  const hideDelay = Math.max(delay, sequenceDelay);
  window.setTimeout(() => screen.classList.add("is-leaving"), hideDelay);
  window.setTimeout(() => {
    screen.hidden = true;
  }, hideDelay + 600);
}

function showStartupScreen() {
  const screen = document.querySelector("#startup-screen");
  if (!screen) return;
  assembleStartupPixels();
  screen.hidden = false;
  screen.classList.remove("is-leaving");
  screen.classList.remove("is-animating");
  window.requestAnimationFrame(() => screen.classList.add("is-animating"));
}

function assembleStartupPixels() {
  const field = document.querySelector("#startup-assembly-pixels");
  if (!field) return;
  field.replaceChildren();

  const screen = document.querySelector("#startup-screen");
  if (screen) screen.dataset.sequenceStartedAt = String(window.performance.now());
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const logoStartDelay = 920;
  const letterDelay = reducedMotion ? 0 : 110;
  document.querySelectorAll("#startup-screen .startup-letter").forEach((letter, index) => {
    letter.style.setProperty("--letter-delay", `${index * letterDelay}ms`);
  });

  const directions = [[0, -1], [1, -1], [1, 0], [0, 1], [-1, 1], [-1, 0]];
  const pixelRadius = 10.4;
  const usedPositions = new Set();
  let order = 0;

  const axialToPoint = (q, r) => [
    128 + pixelRadius * 1.5 * q,
    128 + pixelRadius * Math.sqrt(3) * (r + q / 2),
  ];
  const addHexPixel = (q, r, type, size) => {
    const positionKey = `${q.toFixed(2)},${r.toFixed(2)}`;
    if (usedPositions.has(positionKey)) return;
    usedPositions.add(positionKey);

    const [x, y] = axialToPoint(q, r);
    const points = Array.from({ length: 6 }, (_, index) => {
      const angle = (index * 60 * Math.PI) / 180;
      return `${(x + size * Math.cos(angle)).toFixed(2)},${(y + size * Math.sin(angle)).toFixed(2)}`;
    }).join(" ");
    const pixel = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
    pixel.setAttribute("class", `assembly-pixel ${type}`);
    pixel.setAttribute("points", points);

    pixel.style.setProperty("--pixel-from-x", `${(x - 128) * 0.035}px`);
    pixel.style.setProperty("--pixel-from-y", `${(y - 128) * 0.035}px`);
    pixel.style.setProperty("--pixel-delay", `${reducedMotion ? 0 : logoStartDelay + order * 3}ms`);
    field.append(pixel);
    order++;
  };

  const ringCells = (radius) => {
    const cells = [];
    for (let q = -radius; q <= radius; q++) {
      for (let r = -radius; r <= radius; r++) {
        if (Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) === radius) cells.push([q, r]);
      }
    }
    cells.sort(([q1, r1], [q2, r2]) => {
      const [x1, y1] = axialToPoint(q1, r1);
      const [x2, y2] = axialToPoint(q2, r2);
      return Math.atan2(y1 - 128, x1 - 128) - Math.atan2(y2 - 128, x2 - 128);
    });
    return cells;
  };
  for (const [q, r] of ringCells(4)) addHexPixel(q, r, "pixel-ring-outer", 9.1);
  for (const [q, r] of ringCells(2)) addHexPixel(q, r, "pixel-ring-inner", 9.1);
  directions.forEach(([q, r], index) => {
    addHexPixel(q * 3, r * 3, "pixel-spoke-inner", 5.5);
    addHexPixel(q * 5, r * 5, "pixel-spoke-outer", 7.1);
    addHexPixel(q * 6, r * 6, index === 0 || index === 3 ? "pixel-node-navy" : "pixel-node-teal", 9.8);
  });
  const logoPixelCount = order;
  const nucleusEffect = document.querySelector("#startup-nucleus-effect");
  if (nucleusEffect) {
    nucleusEffect.style.setProperty("--nucleus-start-delay", `${reducedMotion ? 0 : logoStartDelay + logoPixelCount * 3}ms`);
  }

  const digitPatterns = [
    ["01110", "00010", "00010", "01110", "00010", "00010", "01110"],
    ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
    ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  ];
  const digitSvg = document.querySelector("#startup-pixel-digits");
  digitSvg.replaceChildren();
  const digitStartDelay = logoStartDelay + logoPixelCount * 3 + 650;
  digitPatterns.forEach((pattern, digitIndex) => {
    let pixelOrder = 0;
    pattern.forEach((row, rowIndex) => {
      [...row].forEach((enabled, columnIndex) => {
        if (enabled !== "1") return;
        const pixel = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
        pixel.setAttribute("class", "startup-digit-pixel");
        const centerX = digitIndex * 34 + columnIndex * 6 + 3;
        const centerY = rowIndex * 6 + 3;
        const points = Array.from({ length: 6 }, (_, index) => {
          const angle = (index * 60 * Math.PI) / 180;
          return `${(centerX + 2.8 * Math.cos(angle)).toFixed(2)},${(centerY + 2.8 * Math.sin(angle)).toFixed(2)}`;
        }).join(" ");
        pixel.setAttribute("points", points);
        pixel.style.setProperty("--pixel-from-x", `${(columnIndex - 2) * 5}px`);
        pixel.style.setProperty("--pixel-from-y", "-48px");
        pixel.style.setProperty("--digit-delay", `${reducedMotion ? 0 : digitStartDelay + digitIndex * 230 + pixelOrder * 10}ms`);
        digitSvg.append(pixel);
        pixelOrder++;
      });
    });
  });
  const largestDigit = Math.max(...digitPatterns.map((pattern) => pattern.join("").replaceAll("0", "").length));
  const taglineDelay = reducedMotion ? 0 : digitStartDelay + 2 * 230 + (largestDigit - 1) * 10 + 500;
  document.querySelector("#startup-tagline").style.setProperty("--tagline-delay", `${taglineDelay}ms`);
}

function showSystemLoading(title = "Procesando...", detail = "NUKLEO 360 está sincronizando información") {
  const overlay = document.querySelector("#system-loading");
  if (!overlay) return;
  document.querySelector("#system-loading-title").textContent = title;
  document.querySelector("#system-loading-detail").textContent = detail;
  overlay.hidden = false;
}

function hideSystemLoading() {
  const overlay = document.querySelector("#system-loading");
  if (overlay) overlay.hidden = true;
}

function closeMobileNavigation() {
  if (!sidebar) return;
  sidebar.classList.remove("is-open");
  sidebar.style.transform = "";
  const menuButton = document.querySelector("#menu-button");
  if (menuButton) menuButton.setAttribute("aria-expanded", "false");
  const backdrop = document.querySelector("#mobile-sidebar-backdrop");
  if (backdrop) backdrop.hidden = true;
  document.body.classList.remove("mobile-menu-open");
}

async function activateView(view) {
  if (!canAccessView(view)) {
    notify("Esta sección no está disponible para tu perfil.", true);
    return;
  }
  closeMobileNavigation();
  dashboardPreviewRole = "";
  applyRoleTheme();
  activeView = view;
  showSystemLoading("Cargando sección...", "NUKLEO 360 está preparando la información");
  try {
    render();
    if (view === "quote-builder") await loadQuoteBankSettings();
    else if (view === "users") await loadAccessUsers();
    else if (view === "development") await loadOpticaAccessRequests();
    else if (view === "products") await loadLocalProductCatalog();
    else if (view === "calendar") await loadCalendarEvents();
    else if (view === "servers") { await loadServerStatus(); await loadRegistryStatus(); }
    else if (view === "sql-server") { await loadSqlServerStatus(); }
    else await Promise.resolve();
  } finally {
    closeMobileNavigation();
    hideSystemLoading();
  }
}

function playLoginSound() {
  const context = getNotificationAudioContext();
  if (!context) return;
  context.resume().then(() => {
    if (context.state !== "running") return;
    const start = context.currentTime;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.58);
    [659.25, 830.61].forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, start + index * 0.10);
      oscillator.connect(gain);
      oscillator.start(start + index * 0.10);
      oscillator.stop(start + 0.62);
    });
    gain.connect(context.destination);
  }).catch(() => {});
}

function animateAuthTitle() {
  const title = document.querySelector("#auth-title");
  if (!title) return;
  const prefix = "Bienvenido a ";
  const name = "NUKLEO 360";
  title.setAttribute("aria-label", `${prefix}${name}`);
  title.innerHTML = `<span>${prefix}</span><span class="auth-title-name" aria-hidden="true">${Array.from(name).map((character, index) => {
    if (character === " ") return '<span class="auth-title-space">&nbsp;</span>';
    return `<span class="auth-title-letter" style="animation-delay:${90 + index * 72}ms">${character}</span>`;
  }).join("")}</span>`;
}

function startAuthServiceAnimation() {
  const title = document.querySelector("#auth-service-title");
  if (!title || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const services = [
    ["Todo tu equipo,", "en un solo lugar."],
    ["Proyectos,", "planificados con precisión."],
    ["Clientes,", "seguimiento en tiempo real."],
    ["Cotizaciones,", "listas para decidir."],
    ["Seguridad,", "monitoreada desde una sola plataforma."],
  ];
  let index = 0;
  window.setInterval(() => {
    index = (index + 1) % services.length;
    title.classList.add("is-changing");
    window.setTimeout(() => {
      title.innerHTML = `${services[index][0]}<br><span>${services[index][1]}</span>`;
      title.classList.remove("is-changing");
    }, 280);
  }, 3200);
}

function formatAuthError(error) {
  const messages = {
    "auth/account-exists-with-different-credential": "Ya existe una cuenta con ese correo. Prueba el método con el que la registraste originalmente.",
    "auth/email-already-in-use": "Ese correo ya tiene una cuenta. Inicia sesión en vez de crear otra.",
    "auth/invalid-credential": "No pudimos verificar el correo y la contraseña. Si usas Google, elige «Continuar con Google»; si olvidaste tu clave, solicita un enlace de recuperación.",
    "auth/invalid-email": "Escribe un correo electrónico válido.",
    "auth/network-request-failed": "No se pudo conectar con Firebase. Revisa tu conexión a Internet e inténtalo otra vez.",
    "auth/operation-not-allowed": "Este método está desactivado en Firebase Authentication. Habilita Google o Correo/contraseña en los proveedores de acceso.",
    "auth/popup-blocked": "El navegador bloqueó la ventana de Google. Vuelve a intentarlo y permite las ventanas emergentes.",
    "auth/popup-closed-by-user": "Se cerró la ventana de Google antes de terminar el acceso.",
    "auth/too-many-requests": "Hubo demasiados intentos. Espera un momento antes de volver a probar.",
    "auth/unauthorized-domain": "Firebase no autoriza este sitio. Añade ipe3ec.github.io en Authentication > Settings > Authorized domains.",
    "auth/user-not-found": "No existe una cuenta con ese correo. Si quieres registrarte con Google, usa «Continuar con Google».",
    "auth/weak-password": "La contraseña es demasiado corta; usa al menos 6 caracteres.",
    "auth/wrong-password": "La contraseña no coincide. Usa «Mostrar» para revisarla o solicita un enlace con «¿Olvidaste tu contraseña?»."
  };
  return messages[error?.code] || error?.message || "No se pudo completar el acceso. Inténtalo otra vez.";
}

function shouldUseGoogleRedirect() {
  return Boolean(navigator.userAgentData?.mobile) || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

function isAuthConfigurationReady() {
  const config = window.ALMA_CONFIG || {};
  const firebase = config.firebase || {};
  const requiredKeys = ["apiKey", "authDomain", "projectId", "appId"];
  return Boolean(
    requiredKeys.every((key) => typeof firebase[key] === "string" && firebase[key].trim() && !firebase[key].startsWith("REEMPLAZAR"))
  );
}

function normalizeRemoteData(records) {
  const requiredModules = Object.keys(MODULES).filter((key) => !["products", "development"].includes(key));
  if (!records || requiredModules.some((key) => !Array.isArray(records[key])) ||
      (records.products != null && !Array.isArray(records.products)) ||
      (records.development != null && !Array.isArray(records.development))) {
    throw new Error("Apps Script devolvió datos incompletos para los módulos de NUKLEO 360.");
  }
  return Object.fromEntries(Object.keys(MODULES).map((key) => [key, records[key] || []]));
}

async function offerLegacyBrowserMigration() {
  if (legacyMigrationPrompted) return;
  legacyMigrationPrompted = true;
  let raw;
  try {
    raw = localStorage.getItem("ipe3.alma.records.v1");
  } catch (error) {
    notify("No se pudo revisar el almacenamiento de la versión anterior.", true);
    return;
  }
  if (!raw) return;

  let previous;
  try {
    previous = JSON.parse(raw);
  } catch (error) {
    notify("Los datos locales de la versión anterior no tienen un formato válido.", true);
    return;
  }
  const requiredModules = Object.keys(MODULES).filter((key) => !["products", "development"].includes(key));
  if (!previous || requiredModules.some((key) => !Array.isArray(previous[key])) ||
      (previous.products != null && !Array.isArray(previous.products)) ||
      (previous.development != null && !Array.isArray(previous.development))) {
    notify("Los datos locales de la versión anterior están incompletos; no se modificaron.", true);
    return;
  }
  previous.products = previous.products || [];
  previous.development = previous.development || [];
  const count = Object.keys(MODULES).reduce((total, key) => total + previous[key].length, 0);
  if (!count) return;
  if (count > 1000) {
    notify("Hay más de 1.000 registros locales. Exporta un respaldo y divídelo antes de importarlo.", true);
    return;
  }
  if (!window.confirm(`Se encontraron ${count} registros locales de la versión anterior. ¿Deseas copiarlos al espacio compartido de IPE3?`)) return;

  const records = Object.fromEntries(Object.keys(MODULES).map((key) => [
    key,
    key === "quotes"
      ? previous[key].map((record) => ({ ...record, id: String(record.code || record.id) }))
      : previous[key]
  ]));
  const result = await managementRequest("restore", { records });
  data = normalizeRemoteData(result.records);
  const notificationWarning = Array.isArray(result.notificationErrors) && result.notificationErrors.length
    ? `Los registros se copiaron, pero no se pudo avisar a los otros administradores: ${result.notificationErrors.join(" ")}`
    : "";
  try {
    localStorage.removeItem("ipe3.alma.records.v1");
    notify(notificationWarning || "Los registros locales se copiaron a Google Sheets.", Boolean(notificationWarning));
  } catch (error) {
    notify("Los registros se copiaron, pero no se pudo borrar la copia local antigua.", true);
  }
}

function isAlmaApiBridgeSource(source) {
  if (!almaApiBridgeFrame) return false;
  if (source === almaApiBridgeWindow) return true;

  const pendingWindows = [almaApiBridgeFrame.contentWindow];
  const visitedWindows = new Set();
  while (pendingWindows.length && visitedWindows.size < 32) {
    const candidate = pendingWindows.shift();
    if (candidate === source) return true;
    if (visitedWindows.has(candidate)) continue;
    visitedWindows.add(candidate);
    for (let index = 0; index < candidate.frames.length &&
        visitedWindows.size + pendingWindows.length < 32; index += 1) {
      pendingWindows.push(candidate.frames[index]);
    }
  }
  return false;
}

function handleAlmaApiBridgeMessage(event) {
  const trustedOrigin = event.origin === "https://script.google.com" ||
    /^https:\/\/(?:[a-z0-9-]+-)?script\.googleusercontent\.com$/.test(event.origin);
  if (!isAlmaApiBridgeSource(event.source) || !trustedOrigin) return;

  const message = event.data;
  if (message?.type === "alma-bridge-ready" && almaApiBridgeReadyResolve) {
    almaApiBridgeWindow = event.source;
    almaApiBridgeReadyResolve(almaApiBridgeWindow);
    almaApiBridgeReadyResolve = null;
    almaApiBridgeReadyReject = null;
    return;
  }
  if (message?.type !== "alma-api-response" || typeof message.requestId !== "string") return;

  const pending = pendingAlmaApiRequests.get(message.requestId);
  if (!pending) return;
  clearTimeout(pending.timeout);
  pendingAlmaApiRequests.delete(message.requestId);
  if (typeof message.error === "string" && message.error) {
    pending.reject(new Error(message.error));
  } else {
    pending.resolve(message.result);
  }
}

function getAlmaApiBridge() {
  if (almaApiBridgeReady) return almaApiBridgeReady;

  const apiUrl = new URL(window.ALMA_CONFIG.apiUrl);
  if (apiUrl.origin !== "https://script.google.com" ||
      !/^\/macros\/s\/[^/]+\/exec$/.test(apiUrl.pathname)) {
    throw new Error("La URL de Apps Script no tiene el formato /exec esperado.");
  }
  apiUrl.searchParams.set("bridge", "1");

  const frame = document.createElement("iframe");
  frame.title = "NUKLEO 360 API";
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  frame.style.cssText = "position:fixed;left:-10000px;top:0;width:1px;height:1px;border:0";
  almaApiBridgeFrame = frame;
  window.addEventListener("message", handleAlmaApiBridgeMessage);

  almaApiBridgeReady = new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error("Apps Script no inició el puente de comunicación."));
    }, 15000);
    almaApiBridgeReadyResolve = (bridge) => {
      clearTimeout(timeout);
      resolve(bridge);
    };
    almaApiBridgeReadyReject = (error) => {
      clearTimeout(timeout);
      reject(error);
    };
    frame.addEventListener("error", () => {
      almaApiBridgeReadyReject(new Error("No se pudo cargar el puente de Apps Script."));
    }, { once: true });
  }).catch((error) => {
    window.removeEventListener("message", handleAlmaApiBridgeMessage);
    frame.remove();
    almaApiBridgeFrame = null;
    almaApiBridgeWindow = null;
    almaApiBridgeReady = null;
    almaApiBridgeReadyResolve = null;
    almaApiBridgeReadyReject = null;
    throw error;
  });

  frame.src = apiUrl.toString();
  document.body.append(frame);
  return almaApiBridgeReady;
}

async function callAlmaApi(type, action, values, timeoutMs = 60000) {
  const bridge = await getAlmaApiBridge();
  const requestId = newId();
  const payload = {
    type,
    action,
    ...values,
    idToken: await currentUser.getIdToken(),
  };
  const result = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      pendingAlmaApiRequests.delete(requestId);
      reject(new Error("Apps Script tardó demasiado en responder. Inténtalo nuevamente."));
    }, timeoutMs);
    pendingAlmaApiRequests.set(requestId, { resolve, reject, timeout });
    bridge.postMessage({ type: "alma-api-request", requestId, payload }, "*");
  });
  if (!result || typeof result !== "object") {
    throw new Error("Apps Script devolvió una respuesta no válida.");
  }
  if (!result.success) {
    const message = result.message || "No se pudo completar la solicitud.";
    if (type === "management" && /acción de gestión no válida/i.test(message)) {
      throw new Error("Apps Script aún no tiene el flujo de solicitudes. Copia la versión actual de Code.gs y vuelve a implementar la aplicación web.");
    }
    throw new Error(message);
  }
  return result;
}

async function managementRequest(action, values = {}) {
  if (!currentUser) throw new Error("Inicia sesión para continuar.");
  if (window.ALMA_CONFIG.nukleoApiUrl && NUCLEO_SERVER_ACTIONS.has(action)) {
    const apiRoot = new URL(window.ALMA_CONFIG.nukleoApiUrl, window.location.origin);
    if (apiRoot.protocol !== "https:") {
      throw new Error("La API de NUKLEO 360 debe usar HTTPS.");
    }
    if (!apiRoot.pathname.endsWith("/")) apiRoot.pathname += "/";
    const response = await fetch(new URL("management", apiRoot), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${await currentUser.getIdToken()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ action, ...values }),
    });
    const responseText = await response.text();
    let result;
    try {
      result = JSON.parse(responseText);
    } catch {
      throw new Error(`La API de NUKLEO 360 devolvió una respuesta inválida (HTTP ${response.status}).`);
    }
    if (!response.ok || !result?.success) {
      throw new Error(result?.detail || result?.message || "No se pudo completar la solicitud.");
    }
    return result;
  }
  const timeoutMs = ["googleContactsPreview", "googleContactsSync"].includes(action) ? 300000 : 60000;
  return callAlmaApi("management", action, values, timeoutMs);
}

async function rewardsRequest(action, values = {}) {
  if (!currentUser) throw new Error("Inicia sesión para consultar tus puntos.");
  return callAlmaApi("rewards", action, values);
}

function applyQuoteBankSettingsToDraft(settings) {
  if (!quoteDraft || !settings) return;
  ["bankName", "bankType", "bankAccount", "bankHolder", "paymentNote"].forEach((field) => {
    if (!String(quoteDraft[field] || "").trim() && settings[field]) quoteDraft[field] = String(settings[field]);
  });
}

async function loadQuoteBankSettings() {
  if (!["admin", "superadmin"].includes(currentRole) || !currentUser) return;
  const userUid = currentUser.uid;
  if (quoteSettingsLoaded && quoteSettingsRequestUid === userUid) {
    applyQuoteBankSettingsToDraft(quoteBankSettings);
    return;
  }
  if (quoteSettingsLoading) return;
  const requestSequence = ++quoteSettingsRequestSequence;
  quoteSettingsLoading = true;
  quoteSettingsError = "";
  if (activeView === "quote-builder") render();

  try {
    const result = await managementRequest("quoteSettings");
    if (requestSequence !== quoteSettingsRequestSequence || currentUser?.uid !== userUid) return;
    if (!result.quoteSettings || typeof result.quoteSettings !== "object") {
      throw new Error("Apps Script devolvió una configuración bancaria inválida.");
    }
    quoteBankSettings = result.quoteSettings;
    quoteSettingsRequestUid = userUid;
    quoteSettingsLoaded = true;
    applyQuoteBankSettingsToDraft(quoteBankSettings);
  } catch (error) {
    if (requestSequence === quoteSettingsRequestSequence && currentUser?.uid === userUid) {
      quoteSettingsError = error.message;
    }
  } finally {
    if (requestSequence === quoteSettingsRequestSequence) {
      quoteSettingsLoading = false;
      if (activeView === "quote-builder") render();
    }
  }
}

function openQuoteLocationSearch() {
  const location = String(quoteDraft?.clientLocation || "").trim();
  const query = location || quoteDraft?.clientAttention || "IPE3 Ecuador";
  window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`, "_blank", "noopener,noreferrer");
}

async function loadClientRewards() {
  if (currentRole !== "usuario" || !currentUser) return;
  const userUid = currentUser.uid;
  const requestSequence = ++rewardsRequestSequence;
  clientRewardsLoading = true;
  clientRewardsError = "";
  render();
  try {
    const result = await rewardsRequest("dashboard");
    if (requestSequence !== rewardsRequestSequence || currentUser?.uid !== userUid || currentRole !== "usuario") return;
    clientRewards = result;
  } catch (error) {
    if (requestSequence === rewardsRequestSequence && currentUser?.uid === userUid) {
      clientRewardsError = error.message;
    }
  } finally {
    if (requestSequence === rewardsRequestSequence && currentUser?.uid === userUid) {
      clientRewardsLoading = false;
      render();
    }
  }
}

async function acceptClientRewardsTerms() {
  if (currentRole !== "usuario" || rewardsConsentSubmitting) return;
  if (!content.querySelector("#rewards-consent-checkbox")?.checked) {
    notify("Marca la casilla de consentimiento para continuar.", true);
    return;
  }
  rewardsConsentSubmitting = true;
  render();
  try {
    await rewardsRequest("acceptTerms", { accepted: true });
    notify("Consentimiento registrado. Ya puedes consultar tus puntos.");
    await loadClientRewards();
  } catch (error) {
    clientRewardsError = error.message;
    notify(`No se pudo activar el programa de puntos: ${error.message}`, true);
  } finally {
    rewardsConsentSubmitting = false;
    render();
  }
}

async function requestClientRewardRedemption() {
  if (currentRole !== "usuario" || rewardsRedemptionSubmitting) return;
  if (!window.confirm(`¿Solicitas canjear ${REWARDS_REDEMPTION_COST} puntos por ${REWARDS_REDEMPTION_DESCRIPTION}? IPE3 confirmará la disponibilidad.`)) return;
  rewardsRedemptionSubmitting = true;
  render();
  try {
    const result = await rewardsRequest("requestRedemption");
    notify(result.message || "Solicitud de canje enviada.");
    await loadClientRewards();
  } catch (error) {
    notify(`No se pudo solicitar el canje: ${error.message}`, true);
  } finally {
    rewardsRedemptionSubmitting = false;
    render();
  }
}

function renderNotificationCenter() {
  syncNotificationAppBadge();
  const badge = document.querySelector("#notification-count");
  const trigger = document.querySelector("#notification-button");
  const pendingCount = document.querySelector("#notification-pending-count");
  const markAllButton = document.querySelector("#mark-all-notifications");
  const list = document.querySelector("#notification-list");
  const soundButton = document.querySelector("#toggle-notification-sound");
  const soundStatus = document.querySelector("#notification-sound-status");
  if (!badge || !trigger || !markAllButton || !list) return;

  badge.hidden = notificationUnreadCount < 1;
  badge.textContent = notificationUnreadCount > 99 ? "99+" : String(notificationUnreadCount);
  if (pendingCount) pendingCount.textContent = notificationUnreadCount ? `${notificationUnreadCount} sin leer` : "";
  trigger.setAttribute("aria-label", notificationUnreadCount
    ? `Notificaciones, ${notificationUnreadCount} sin leer`
    : "Notificaciones");
  markAllButton.disabled = notificationUnreadCount === 0 || notificationLoading;
  if (soundButton) {
    soundButton.hidden = !currentUser;
    soundButton.textContent = notificationSoundEnabled ? "Desactivar sonido y voz" : "Activar sonido y voz";
    soundButton.setAttribute("aria-pressed", String(notificationSoundEnabled));
  }
  if (soundStatus) {
    soundStatus.textContent = notificationSoundEnabled
      ? "Sonido y lectura del contador activados para la app abierta. En segundo plano, los avisos dependen del permiso y los ajustes del teléfono."
      : "Activa sonido y voz una vez en este dispositivo. Los avisos en segundo plano dependen del permiso y los ajustes del teléfono.";
  }
  renderPushNotificationControls();

  const errorHtml = notificationError
    ? `<p class="notification-empty" role="status">${escapeHtml(notificationError)}</p>`
    : "";
  const rowsHtml = notifications.length
    ? notifications.map((item) => {
      const timestamp = new Date(item.createdAt);
      const time = Number.isNaN(timestamp.getTime())
        ? ""
        : timestamp.toLocaleString("es-EC", { dateStyle: "medium", timeStyle: "short" });
      const view = ROLE_VIEWS[currentRole]?.includes(item.view) ? item.view : "";
      return `<article class="notification-item${item.read ? "" : " is-unread"}">
        <div class="notification-item-heading"><strong>${escapeHtml(item.title)}</strong><time>${escapeHtml(time)}</time></div>
        <p>${escapeHtml(item.message)}</p>
        ${view ? `<button class="text-button" data-action="open-notification" data-id="${escapeHtml(item.id)}" data-view="${escapeHtml(view)}" type="button">Abrir ${escapeHtml(NAV_LABELS[view] || "sección")}</button>` : ""}
      </article>`;
    }).join("")
    : `<div class="notification-empty">${notificationError ? "No se pudieron mostrar las notificaciones." : "No tienes notificaciones todavía."}</div>`;
  list.innerHTML = `${errorHtml}${rowsHtml}`;
}

function syncNotificationAppBadge() {
  if (typeof navigator.setAppBadge !== "function") return;
  const count = Math.max(0, Math.floor(notificationUnreadCount));
  try {
    const update = count > 0
      ? navigator.setAppBadge(count)
      : typeof navigator.clearAppBadge === "function"
        ? navigator.clearAppBadge()
        : navigator.setAppBadge(0);
    Promise.resolve(update).catch((error) => {
      console.error("NUKLEO 360: no se pudo actualizar el distintivo de notificaciones de la PWA.", error);
    });
  } catch (error) {
    console.error("NUKLEO 360: no se pudo actualizar el distintivo de notificaciones de la PWA.", error);
  }
}

function renderPushNotificationControls() {
  const button = document.querySelector("#enable-push-notifications");
  const status = document.querySelector("#push-notification-status");
  if (!button || !status) return;
  const config = window.ALMA_CONFIG?.firebase || {};
  button.hidden = true;
  status.textContent = "";

  if (!currentUser) return;
  if (!config.messagingSenderId || !config.vapidKey) {
    status.textContent = "Los avisos del sistema requieren configurar la clave pública VAPID de Firebase en config.js.";
    return;
  }
  if (!firebaseMessagingSupported || !firebaseMessaging) {
    status.textContent = "Este navegador no es compatible con los avisos push de Firebase.";
    return;
  }
  if (typeof Notification === "undefined") {
    status.textContent = "Este navegador no permite notificaciones del sistema.";
    return;
  }
  if (Notification.permission === "denied") {
    status.textContent = "Las notificaciones están bloqueadas en el navegador. Habilítalas en la configuración del sitio.";
    return;
  }
  if (pushActivatedForCurrentPage) {
    status.textContent = "Los avisos del sistema están activados en este dispositivo.";
    return;
  }

  button.hidden = false;
  button.textContent = Notification.permission === "granted" ? "Activar notificaciones push" : "Permitir notificaciones push";
  status.textContent = pushRegistrationError ||
    "Actívalas en cada dispositivo para recibir avisos cuando NUKLEO 360 esté en segundo plano.";
}

function showNotificationOverlay() {
  notificationOverlay.hidden = false;
  document.querySelector("#notification-button").setAttribute("aria-expanded", "true");
  document.querySelector("#close-notifications").focus({ preventScroll: true });
}

async function activateAlmaPushNotifications() {
  const button = document.querySelector("#enable-push-notifications");
  button.disabled = true;
  try {
    if (!firebaseMessaging || !firebaseMessagingSdk || !firebaseFunctionsSdk || !firebaseFunctions) {
      throw new Error(firebaseCloudFeatureError || "Firebase Messaging o Functions no está disponible. Revisa la configuración y el despliegue.");
    }
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      renderPushNotificationControls();
      if (permission === "denied") throw new Error("No se concedió permiso para las notificaciones. Habilítalas en la configuración del navegador.");
      return;
    }

    await registerAlmaPushToken();
    notify("Avisos del sistema activados en este dispositivo.");
  } catch (error) {
    pushRegistrationError = error.message || "No se pudieron activar las notificaciones push.";
    renderPushNotificationControls();
    throw error;
  } finally {
    button.disabled = false;
  }
}

async function registerAlmaPushToken() {
  if (!currentUser || !firebaseMessaging || !firebaseMessagingSdk || !firebaseFunctionsSdk || !firebaseFunctions) {
    throw new Error(firebaseCloudFeatureError || "Firebase Messaging o Functions no está disponible. Revisa la configuración y el despliegue.");
  }
  const serviceWorkerRegistration = await navigator.serviceWorker.ready;
  const token = await firebaseMessagingSdk.getToken(firebaseMessaging, {
    vapidKey: window.ALMA_CONFIG.firebase.vapidKey,
    serviceWorkerRegistration
  });
  if (!token) throw new Error("Firebase no devolvió un token para este dispositivo.");
  const registerToken = firebaseFunctionsSdk.httpsCallable(firebaseFunctions, "registerAlmaPushToken");
  await registerToken({ token, idToken: await currentUser.getIdToken() });
  pushActivatedForCurrentPage = true;
  pushRegistrationError = "";
  renderPushNotificationControls();
}

async function registerPushAfterLogin() {
  if (!currentUser || typeof Notification === "undefined" || Notification.permission !== "granted" ||
      pushActivatedForCurrentPage || !firebaseMessaging) return;
  try {
    await registerAlmaPushToken();
  } catch (error) {
    pushRegistrationError = error.message || "No se pudo registrar este dispositivo para avisos push.";
    renderPushNotificationControls();
    console.error("NUKLEO 360: no se pudo registrar el dispositivo para avisos push.", error);
  }
}

async function unregisterAlmaPushNotifications() {
  if (!firebaseMessaging || !firebaseMessagingSdk || !firebaseFunctionsSdk || !firebaseFunctions ||
      typeof Notification === "undefined" || Notification.permission !== "granted") return;
  const config = window.ALMA_CONFIG?.firebase || {};
  if (!config.vapidKey) return;

  const serviceWorkerRegistration = await navigator.serviceWorker.ready;
  const token = await firebaseMessagingSdk.getToken(firebaseMessaging, {
    vapidKey: config.vapidKey,
    serviceWorkerRegistration
  });
  if (!token) return;

  const unregisterToken = firebaseFunctionsSdk.httpsCallable(firebaseFunctions, "unregisterAlmaPushToken");
  await unregisterToken({ token, idToken: await currentUser.getIdToken() });
  await firebaseMessagingSdk.deleteToken(firebaseMessaging);
  pushActivatedForCurrentPage = false;
}

async function signOutCurrentUser() {
  if (!firebaseModules || !firebaseAuth) return;
  try {
    window.localStorage.setItem("nucleo-explicit-signout", "true");
  } catch {
    // Firebase sign-out still must run even if storage is unavailable.
  }
  try {
    await unregisterAlmaPushNotifications();
  } catch (error) {
    console.warn("NUKLEO 360: no se pudo retirar el registro push al salir.", error);
  }
  await firebaseModules.signOut(firebaseAuth);
}

async function loadNotifications(showError = false) {
  if (!currentUser || !notificationSessionUid) return;
  if (notificationLoading) {
    notificationRefreshQueued = true;
    return;
  }
  const uid = currentUser.uid;
  const sequence = ++notificationRequestSequence;
  notificationLoading = true;
  notificationError = "";
  renderNotificationCenter();
  try {
    const result = await managementRequest("listNotifications");
    if (sequence !== notificationRequestSequence || currentUser?.uid !== uid || notificationSessionUid !== uid) return;
    if (!Array.isArray(result.notifications) || !Number.isFinite(Number(result.unreadCount))) {
      throw new Error("Apps Script devolvió una lista de notificaciones con formato no válido.");
    }
    const previousIds = new Set(notifications.map((item) => item.id));
    const firstLoad = !notificationInitialLoadComplete;
    notifications = result.notifications;
    notificationUnreadCount = Number(result.unreadCount);
    notificationInitialLoadComplete = true;
    const hasNewUnread = notifications.some((item) => !item.read && !previousIds.has(item.id));
    if (firstLoad || hasNewUnread) {
      notificationAnnouncementPending = true;
      announcePendingNotificationCount();
    }
    if ((firstLoad && notificationUnreadCount > 0) || hasNewUnread) {
      showNotificationOverlay();
      playNotificationSound();
      if ("vibrate" in navigator) navigator.vibrate([180, 90, 180]);
    }
  } catch (error) {
    if (sequence !== notificationRequestSequence || currentUser?.uid !== uid || notificationSessionUid !== uid) return;
    notificationError = error.message || "No se pudieron cargar las notificaciones.";
    if (showError) notify(notificationError, true);
  } finally {
    if (sequence === notificationRequestSequence) {
      notificationLoading = false;
      renderNotificationCenter();
      if (notificationRefreshQueued) {
        notificationRefreshQueued = false;
        void loadNotifications(showError);
      }
    }
  }
}

function stopNotificationPolling() {
  if (notificationPollTimer) clearInterval(notificationPollTimer);
  notificationPollTimer = null;
  notificationSessionUid = "";
  notificationRequestSequence += 1;
  notificationLoading = false;
  notificationInitialLoadComplete = false;
  notificationRefreshQueued = false;
  notificationAnnouncementPending = false;
  notificationError = "";
  notifications = [];
  notificationUnreadCount = 0;
  if (notificationOverlay) notificationOverlay.hidden = true;
  document.querySelector("#notification-button")?.setAttribute("aria-expanded", "false");
  renderNotificationCenter();
}

function startNotificationPolling() {
  if (!currentUser) return;
  if (notificationSessionUid === currentUser.uid && notificationPollTimer) return;
  stopNotificationPolling();
  notificationSessionUid = currentUser.uid;
  void loadNotifications();
  notificationPollTimer = setInterval(() => {
    if (!document.hidden) void loadNotifications();
  }, 30000);
}

async function openNotification(item) {
  notificationOverlay.hidden = true;
  document.querySelector("#notification-button").setAttribute("aria-expanded", "false");
  try {
    await managementRequest("markNotificationsRead", { ids: [item.dataset.id] });
    const notification = notifications.find((entry) => entry.id === item.dataset.id);
    if (notification && !notification.read) {
      notification.read = true;
      notificationUnreadCount = Math.max(0, notificationUnreadCount - 1);
      renderNotificationCenter();
    }
    const view = item.dataset.view;
    if (!ROLE_VIEWS[currentRole]?.includes(view)) return;
    const result = await managementRequest("bootstrap");
    data = normalizeRemoteData(result.records);
    activeView = view;
    render();
    if (activeView === "users") void loadAccessUsers();
    if (activeView === "development") void loadOpticaAccessRequests();
    if (activeView === "products") void loadLocalProductCatalog();
    if (activeView === "calendar") void loadCalendarEvents();
    if (activeView === "clients") void loadClientesFromSqlServer();
  } catch (error) {
    notify(`No se pudo abrir la notificación: ${error.message}`, true);
  }
}

async function markAllNotificationsRead() {
  if (!notificationUnreadCount) return;
  try {
    await managementRequest("markNotificationsRead", { all: true });
    notifications.forEach((item) => { item.read = true; });
    notificationUnreadCount = 0;
    renderNotificationCenter();
  } catch (error) {
    notify(`No se pudieron marcar las notificaciones como leídas: ${error.message}`, true);
  }
}

async function loadAccessRequests() {
  if (!currentUser || !["superadmin", "admin"].includes(currentRole)) return;
  const userUid = currentUser.uid;
  const requestSequence = ++accessRequestsRequestSequence;
  accessRequestsLoading = true;
  accessRequestsError = "";
  if (activeView === "dashboard") render();
  try {
    const result = await managementRequest("listAccessRequests");
    if (requestSequence === accessRequestsRequestSequence && currentUser?.uid === userUid) {
      accessRequests = Array.isArray(result.requests) ? result.requests : [];
    }
  } catch (error) {
    if (requestSequence === accessRequestsRequestSequence && currentUser?.uid === userUid) {
      accessRequestsError = error.message || "No se pudieron cargar las solicitudes.";
    }
  } finally {
    if (requestSequence === accessRequestsRequestSequence && currentUser?.uid === userUid) {
      accessRequestsLoading = false;
      if (activeView === "dashboard") render();
    }
  }

}

async function loadOpticaAccessRequests() {
  if (!currentUser || currentRole !== "superadmin") return;
  const userUid = currentUser.uid;
  const requestSequence = ++opticaAccessRequestsSequence;
  opticaAccessRequestsLoading = true;
  opticaAccessRequestsError = "";
  if (activeView === "development") render();
  try {
    const result = await managementRequest("listOpticaRequests");
    if (requestSequence === opticaAccessRequestsSequence && currentUser?.uid === userUid) {
      if (!Array.isArray(result.requests)) throw new Error("La lista de solicitudes de óptica tiene un formato inesperado.");
      opticaAccessRequests = result.requests;
    }
  } catch (error) {
    if (requestSequence === opticaAccessRequestsSequence && currentUser?.uid === userUid) {
      opticaAccessRequestsError = error.message || "No se pudieron cargar las solicitudes de óptica.";
    }
  } finally {
    if (requestSequence === opticaAccessRequestsSequence && currentUser?.uid === userUid) {
      opticaAccessRequestsLoading = false;
      if (activeView === "development") render();
    }
  }
}

async function loadAccessUsers() {
  if (currentRole !== "superadmin") return;
  accessUsersLoading = true;
  accessUsersError = "";
  if (activeView === "users") render();
  try {
    const result = await managementRequest("listAccessUsers");
    if (!Array.isArray(result.users)) throw new Error("La lista de usuarios tiene un formato inesperado.");
    accessUsers = result.users;
  } catch (error) {
    accessUsersError = error.message || "No se pudo cargar la lista de usuarios.";
  } finally {
    accessUsersLoading = false;
    if (activeView === "users") render();
  }
}

async function deleteFirebaseAuthUser(button) {
  const email = String(button.dataset.email || "").trim().toLowerCase();
  if (!email || currentRole !== "superadmin" || !firebaseFunctionsSdk || !firebaseFunctions) {
    notify(firebaseCloudFeatureError || "Firebase Functions no está disponible. Despliega las funciones antes de borrar cuentas.", true);
    return;
  }
  if (email === String(currentUser?.email || "").trim().toLowerCase()) {
    notify("No puedes eliminar tu propia cuenta de superadministrador.", true);
    return;
  }
  if (!window.confirm(`¿Eliminar permanentemente la cuenta Firebase de ${email} y revocar su acceso a NUKLEO 360? Esta acción no borra cotizaciones ni registros comerciales.`)) return;

  button.disabled = true;
  try {
    const deleteUser = firebaseFunctionsSdk.httpsCallable(firebaseFunctions, "deleteAlmaFirebaseUser");
    const result = await deleteUser({ email, idToken: await currentUser.getIdToken() });
    if (!result.data?.success) throw new Error("Firebase no confirmó la eliminación de la cuenta.");
    notify(`Cuenta Firebase eliminada y acceso revocado: ${email}.`);
    await loadAccessUsers();
  } catch (error) {
    notify(`No se pudo completar la eliminación de ${email}: ${error.message}`, true);
  } finally {
    button.disabled = false;
  }
}

async function resolveAccessRequest(button) {
  const email = button.dataset.email;
  const decision = button.dataset.decision;
  if (!email || !["approve", "reject"].includes(decision)) return;
  const role = button.closest(".access-request-row")?.querySelector(".access-request-role")?.value || "usuario";
  const actionLabel = decision === "approve" ? "aprobar" : "rechazar";
  if (!window.confirm(`¿${actionLabel} el acceso de ${email}? ${decision === "approve" ? `Se asignará el rol ${role}.` : ""}`)) return;

  button.disabled = true;
  try {
    const result = await managementRequest("resolveAccessRequest", { email, decision, role });
    const decisionMessage = decision === "approve" ? "Solicitud aprobada." : "Solicitud rechazada.";
    const deliveryWarnings = [];
    if (!result.notificationSent) deliveryWarnings.push(`no se pudo enviar el correo: ${result.notificationError || "verifica la autorización en Apps Script"}`);
    if (!result.inAppNotificationSent) deliveryWarnings.push(result.inAppNotificationError || "no se pudo guardar la notificación dentro de NUKLEO 360");
    notify(
      deliveryWarnings.length
        ? `${decisionMessage} ${deliveryWarnings.join("; ")}.`
        : `${decisionMessage} Enviamos una notificación a ${email}.`,
      deliveryWarnings.length > 0
    );
    await loadAccessRequests();
  } catch (error) {
    notify(`No se pudo resolver la solicitud: ${error.message}`, true);
    button.disabled = false;
  }
}

function showAuthGate(message, isError = false, allowSignOut = false, allowResendVerification = false, allowCheckAccess = false, allowRetryAccess = false) {
  document.querySelector("#app-shell").hidden = true;
  document.querySelector("#auth-gate").hidden = false;
  document.querySelector("#gate-sign-out").hidden = !allowSignOut;
  document.querySelector("#resend-verification").hidden = !allowResendVerification;
  document.querySelector("#check-access").hidden = !allowCheckAccess;
  document.querySelector("#retry-access").hidden = !allowRetryAccess;
  const card = document.querySelector(".auth-card");
  if (!card.classList.contains("is-entering")) card.classList.add("is-entering");
  const isLoading = /^(Cargando acceso|Verificando autorización)/i.test(String(message || ""));
  card.classList.toggle("is-loading", isLoading);
  if (isLoading) showStartupScreen();
  setAuthStatus(message, isError);
}

function secureProfilePhotoUrl(value) {
  try {
    const url = new URL(String(value || ""));
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function renderProfileHeader(user) {
  const displayName = user?.displayName?.trim() || user?.email?.split("@")[0] || "Mi perfil";
  const photoUrl = secureProfilePhotoUrl(user?.photoURL);
  const initials = displayName.split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toLocaleUpperCase("es");
  document.querySelector("#profile-name").textContent = displayName;
  document.querySelector("#profile-email").textContent = user?.email || "";
  document.querySelector("#profile-avatar").innerHTML = photoUrl
    ? `<img src="${escapeHtml(photoUrl)}" alt="">`
    : `<span>${escapeHtml(initials || "A")}</span>`;
}

function openProfileDialog() {
  if (!currentUser) return;
  document.querySelector("#profile-display-name").value = currentUser.displayName || currentUser.email?.split("@")[0] || "";
  document.querySelector("#profile-photo-url").value = secureProfilePhotoUrl(currentUser.photoURL);
  document.querySelector("#profile-email-note").textContent = `Correo de acceso: ${currentUser.email || "No disponible"}`;
  document.querySelector("#profile-overlay").hidden = false;
  document.body.style.overflow = "hidden";
  document.querySelector("#profile-display-name").focus();
}

function closeProfileDialog() {
  document.querySelector("#profile-overlay").hidden = true;
  document.body.style.overflow = "";
  document.querySelector("#profile-form").reset();
}

async function saveProfile(event) {
  event.preventDefault();
  if (!currentUser || !firebaseModules?.updateProfile) return;
  const form = new FormData(event.currentTarget);
  const displayName = String(form.get("displayName") || "").trim();
  const photoValue = String(form.get("photoURL") || "").trim();
  const photoURL = secureProfilePhotoUrl(photoValue);
  if (!displayName) {
    notify("Escribe un nombre para mostrar.", true);
    return;
  }
  if (photoValue && !photoURL) {
    notify("La foto debe ser un enlace HTTPS válido.", true);
    return;
  }
  const submitButton = event.currentTarget.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  try {
    await firebaseModules.updateProfile(currentUser, { displayName, photoURL: photoURL || null });
    await currentUser.reload();
    currentUser = firebaseAuth.currentUser;
    renderProfileHeader(currentUser);
    closeProfileDialog();
    notify("Perfil actualizado.");
  } catch (error) {
    notify(`No se pudo actualizar el perfil: ${error.message}`, true);
  } finally {
    submitButton.disabled = false;
  }
}

async function handleAuthenticatedUser(user) {
  if (currentUser?.uid !== user?.uid) {
    stopNotificationPolling();
    dashboardPreviewRole = "";
    pushActivatedForCurrentPage = false;
    pushRegistrationError = "";
    accessRequestsRequestSequence += 1;
    accessRequests = [];
    accessRequestsLoading = false;
    accessRequestsError = "";
    opticaAccessRequestsSequence += 1;
    opticaAccessRequests = [];
    opticaAccessRequestsLoading = false;
    opticaAccessRequestsError = "";
    quoteSettingsRequestSequence += 1;
    quoteSettingsLoading = false;
    quoteSettingsLoaded = false;
    quoteSettingsError = "";
    quoteSettingsRequestUid = "";
    quoteBankSettings = null;
    rewardsRequestSequence += 1;
    clientRewards = null;
    clientRewardsLoading = false;
    clientRewardsError = "";
    rewardsConsentSubmitting = false;
    rewardsRedemptionSubmitting = false;
    currentRole = "";
    activeView = "dashboard";
    applyRoleTheme();
    accessUsers = [];
    accessUsersError = "";
    accessUsersLoading = false;
  }
  currentUser = user;
  if (!user) {
    stopNotificationPolling();
    data = EMPTY_DATA();
    accessRequests = [];
    accessRequestsError = "";
    opticaAccessRequestsSequence += 1;
    opticaAccessRequests = [];
    opticaAccessRequestsLoading = false;
    opticaAccessRequestsError = "";
    applyRoleNavigation();
    renderProfileHeader(null);
    showAuthGate("Ingresa con una cuenta autorizada por IPE3.");
    hideStartupScreen(2200);
    return;
  }
  if (!user.emailVerified) {
    showAuthGate("Verifica el correo de esta cuenta y luego vuelve a iniciar sesión.", true, true, true);
    hideStartupScreen(2200);
    return;
  }

  showAuthGate("Verificando autorización...", false, true);
  try {
    let access = await managementRequest("accessStatus");
    if (!currentUser || currentUser.uid !== user.uid) return;
    if (access.role) {
      currentRole = access.role;
      applyRoleTheme();
    }
    if (access.status === "notRequested") {
      access = await managementRequest("requestAccess");
    }
    if (!currentUser || currentUser.uid !== user.uid) return;
    if (access.status !== "approved") {
      stopNotificationPolling();
      const isPending = access.status === "pending";
      const message = isPending
        ? `Tu solicitud para ${user.email} está pendiente de aprobación. Puedes revisar el estado más tarde.`
        : access.status === "rejected"
          ? "Tu solicitud anterior fue rechazada. Puedes solicitar una nueva revisión."
          : "No se pudo determinar el estado de tu acceso. Inténtalo nuevamente.";
      showAuthGate(message, access.status !== "pending" && access.status !== "rejected", true, false, true, access.status === "rejected");
      hideStartupScreen(2200);
      return;
    }

    const result = await managementRequest("bootstrap");
    if (!currentUser || currentUser.uid !== user.uid) return;
    currentRole = result.role || currentRole;
    clearExplicitSignOut();
    accessRequestsLoading = ["superadmin", "admin"].includes(currentRole);
    data = normalizeRemoteData(result.records);
    applyRoleNavigation();
    const requestedView = new URLSearchParams(location.search).get("almaView");
    activeView = ROLE_VIEWS[currentRole]?.includes(requestedView) ? requestedView : "dashboard";
    if (["superadmin", "admin"].includes(currentRole)) {
      try {
        await offerLegacyBrowserMigration();
      } catch (error) {
        notify(`No se migraron los datos locales anteriores: ${error.message}`, true);
      }
    }
    if (!currentUser || currentUser.uid !== user.uid) return;
    renderProfileHeader(user);
    playLoginSound();
    document.querySelector("#app-shell").hidden = false;
    document.querySelector("#auth-gate").hidden = true;
    render();
    if (activeView === "quote-builder") void loadQuoteBankSettings();
    if (currentRole === "usuario") void loadClientRewards();
    if (activeView === "users") void loadAccessUsers();
    if (activeView === "development") void loadOpticaAccessRequests();
    if (activeView === "products") void loadLocalProductCatalog();
    if (activeView === "calendar") void loadCalendarEvents();
    if (requestedView) history.replaceState(null, "", location.pathname);
    startNotificationPolling();
    void registerPushAfterLogin();
    if (["superadmin", "admin"].includes(currentRole)) void loadAccessRequests();
    if (["superadmin", "admin"].includes(currentRole)) {
      void loadLocalProductCatalog();
      await loadCompanyCatalog();
    }
    hideStartupScreen(2200);
  } catch (error) {
    showAuthGate(error.message || "No se pudo conectar con Apps Script.", true, true);
    hideStartupScreen(2200);
  }
}

async function refreshAccessStatus(requestAgain = false) {
  if (!currentUser) return;
  const checkButton = document.querySelector("#check-access");
  const retryButton = document.querySelector("#retry-access");
  checkButton.disabled = true;
  retryButton.disabled = true;
  setAuthStatus(requestAgain ? "Enviando una nueva solicitud..." : "Revisando el estado de tu solicitud...");
  try {
    if (requestAgain) await managementRequest("requestAccess");
    await handleAuthenticatedUser(currentUser);
  } catch (error) {
    showAuthGate(error.message || "No se pudo revisar el acceso.", true, true, false, true, requestAgain);
  } finally {
    checkButton.disabled = false;
    retryButton.disabled = false;
  }
}

async function initializeFirebaseAuth() {
  if (!isAuthConfigurationReady()) {
    document.querySelectorAll("#login-form input, #login-button, #signup-button, #google-login, #reset-password").forEach((control) => {
      control.disabled = true;
    });
    setAuthStatus("Faltan datos públicos de Firebase en config.js.", true);
    hideStartupScreen(2200);
    return;
  }

  setAuthStatus("Cargando acceso...");
  try {
    const [appSdk, authSdk] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js")
    ]);
    const app = appSdk.initializeApp(window.ALMA_CONFIG.firebase, "alma-management");
    firebaseAuth = authSdk.getAuth(app);
    firebaseAuth.languageCode = "es";
    firebaseModules = authSdk;
    await authSdk.setPersistence(firebaseAuth, authSdk.browserLocalPersistence);
    try {
      firebaseFunctionsSdk = await import("https://www.gstatic.com/firebasejs/11.10.0/firebase-functions.js");
      firebaseFunctions = firebaseFunctionsSdk.getFunctions(app, "us-central1");
    } catch (error) {
      firebaseCloudFeatureError = `No se pudo cargar Firebase Functions: ${formatAuthError(error)}`;
    }

    const firebaseConfig = window.ALMA_CONFIG.firebase || {};
    if (firebaseConfig.messagingSenderId && firebaseConfig.vapidKey) {
      try {
        firebaseMessagingSdk = await import("https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging.js");
        firebaseMessagingSupported = await firebaseMessagingSdk.isSupported();
        if (firebaseMessagingSupported) {
          firebaseMessaging = firebaseMessagingSdk.getMessaging(app);
          firebaseMessagingSdk.onMessage(firebaseMessaging, () => {
            void loadNotifications(true);
          });
        }
      } catch (error) {
        firebaseCloudFeatureError = `No se pudo preparar Firebase Messaging: ${formatAuthError(error)}`;
      }
    }

    document.querySelector("#auth-config-note").hidden = true;
    document.querySelectorAll("#login-form input, #login-button, #signup-button, #google-login, #reset-password").forEach((control) => {
      control.disabled = false;
    });
    authSdk.onAuthStateChanged(firebaseAuth, (user) => {
      handleAuthenticatedUser(user).catch((error) => showAuthGate(error.message, true, true));
    });
    try {
      await authSdk.getRedirectResult(firebaseAuth);
    } catch (error) {
      setAuthStatus(formatAuthError(error), true);
    }
  } catch (error) {
    showAuthGate(`No se pudo iniciar Firebase: ${formatAuthError(error)}`, true);
    hideStartupScreen(2200);
  }
}

function dateLabel(value) {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("es-EC", { dateStyle: "medium" }).format(date);
}

function currency(value) {
  if (value === "" || value == null) return "—";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" }).format(amount);
}

function countAll() {
  return Object.keys(MODULES).reduce((total, key) => total + data[key].length, 0);
}

function amountTotal(records) {
  return records.reduce((total, record) => {
    const amount = Number(record.amount);
    return total + (Number.isFinite(amount) ? amount : 0);
  }, 0);
}

function ecuadorToday() {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "America/Guayaquil",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function renderStatusBars(records, statuses, field = "status") {
  return statuses.map((status) => {
    const count = records.filter((record) => record[field] === status).length;
    if (!count) return "";
    const width = records.length ? Math.round((count / records.length) * 100) : 0;
    return `<div class="dashboard-bar-row"><span>${escapeHtml(status)}</span><span class="dashboard-bar-track"><span style="width:${width}%"></span></span><strong>${count}</strong></div>`;
  }).join("");
}

function renderDashboardStatCard({ key, label, value, hint, icon, pending = false }) {
  const isPending = pending && Number(value) > 0;
  return `<article class="stat-card${isPending ? " is-pending" : ""}" data-kpi="${escapeHtml(key)}">
    <div class="stat-top"><span>${escapeHtml(label)}</span><span class="stat-icon">${escapeHtml(icon)}</span></div>
    <strong class="stat-value">${escapeHtml(value)}</strong>
    <span class="stat-hint">${escapeHtml(hint)}</span>
  </article>`;
}

function renderDashboardMetrics(metrics) {
  const visibleMetrics = metrics.filter(({ value }) => Number.isFinite(value) && value !== 0);
  if (!visibleMetrics.length) return "";
  return `<div class="dashboard-metrics">${visibleMetrics.map(({ label, value, display = value }) =>
    `<span><small>${escapeHtml(label)}</small><strong>${escapeHtml(display)}</strong></span>`
  ).join("")}</div>`;
}

function renderAccessRequestsPanel() {
  if (!accessRequestsLoading && !accessRequestsError && !accessRequests.length) return "";
  const accessRequestCount = accessRequestsLoading ? "…" : accessRequests.length;
  const body = accessRequestsLoading
    ? '<p class="dashboard-empty" role="status">Cargando solicitudes…</p>'
    : accessRequestsError
      ? `<p class="access-request-error" role="alert">${escapeHtml(accessRequestsError)}</p>`
      : accessRequests.length
        ? `<div class="access-request-list">${accessRequests.map((request) => `
            <article class="access-request-row">
              <span class="access-request-copy"><strong>${escapeHtml(request.name || "Sin nombre")}</strong><small>${escapeHtml(request.email)} · ${escapeHtml(dateLabel(String(request.requestedAt || "").slice(0, 10)))}</small></span>
              <span class="access-request-actions">
                <select class="access-request-role" aria-label="Rol para ${escapeHtml(request.email)}">
                  <option value="usuario">Usuario cliente</option>
                  <option value="tecnico">Técnico</option>
                  ${["superadmin"].includes(currentRole) ? '<option value="admin">Administrador</option><option value="superadmin">Superadministrador</option>' : ""}
                </select>
                <button class="button button-primary access-request-approve" data-action="resolve-access-request" data-decision="approve" data-email="${escapeHtml(request.email)}" type="button">Aprobar</button>
                <button class="text-button danger" data-action="resolve-access-request" data-decision="reject" data-email="${escapeHtml(request.email)}" type="button">Rechazar</button>
              </span>
            </article>`).join("")}</div>`
        : "";
  return `
    <section class="panel access-requests-panel${accessRequests.length ? " is-pending" : ""}">
      <div class="panel-heading">
        <div><h2>Solicitudes pendientes <span class="access-request-count">${accessRequestsError ? "—" : accessRequestCount}</span></h2><p>${currentRole === "superadmin" ? "Revisa primero estas solicitudes y asigna el perfil que corresponda." : "Revisa estas solicitudes pendientes y asigna perfiles de cliente o técnico."}</p></div>
        <button class="text-button" data-action="refresh-access-requests" type="button">Actualizar</button>
      </div>
      <div class="access-request-body">${body}</div>
    </section>`;
}

function renderAccessUsers() {
  const query = accessUsersQuery.trim().toLocaleLowerCase("es");
  const users = accessUsers.filter((user) => {
    const roleLabel = ROLE_LABELS[user.role] || user.role || "Sin acceso";
    const matchesQuery = !query || [user.email, user.name, roleLabel, user.status]
      .some((value) => String(value || "").toLocaleLowerCase("es").includes(query));
    return matchesQuery && (!accessUsersStatusFilter || user.status === accessUsersStatusFilter);
  });
  const body = accessUsersLoading
    ? '<tr><td class="table-empty" colspan="6" role="status">Cargando usuarios…</td></tr>'
    : accessUsersError
      ? `<tr><td class="table-empty access-request-error" colspan="6" role="alert">${escapeHtml(accessUsersError)}</td></tr>`
      : users.length
        ? users.map((user) => `<tr>
            <td class="primary-cell">${escapeHtml(user.email)}</td>
            <td>${escapeHtml(user.name || "—")}</td>
            <td>${escapeHtml(ROLE_LABELS[user.role] || user.role || "Sin acceso")}</td>
            <td><span class="status-badge" data-status="${escapeHtml(user.status)}">${escapeHtml(user.status)}</span></td>
            <td>${escapeHtml(user.requestedAt ? dateLabel(String(user.requestedAt).slice(0, 10)) : "—")}</td>
            <td>${String(user.email || "").toLowerCase() === String(currentUser?.email || "").toLowerCase() ? "Cuenta actual" : `<button class="text-button danger" data-action="delete-auth-user" data-email="${escapeHtml(user.email)}" type="button">Eliminar cuenta</button>`}</td>
          </tr>`).join("")
        : `<tr><td class="table-empty" colspan="6">${query || accessUsersStatusFilter ? "No hay usuarios que coincidan con el filtro." : "Aún no hay solicitudes ni usuarios autorizados."}</td></tr>`;
  const approvedCount = accessUsers.filter((user) => user.status === "Aprobada").length;
  const rejectedCount = accessUsers.filter((user) => user.status === "Rechazada").length;
  const pendingCount = accessUsers.filter((user) => user.status === "Pendiente").length;

  return `
    <div class="page-heading">
      <div><p class="eyebrow">SOLO SUPERADMINISTRADOR</p><h1>Usuarios y accesos</h1><p>Consulta y administra cuentas; eliminar una cuenta revoca el acceso y la borra de Firebase Authentication.</p></div>
      <button class="button button-quiet" data-action="refresh-access-users" type="button">Actualizar lista</button>
    </div>
    <section class="stats-grid access-users-kpis" aria-label="Estados de acceso">
      <article class="stat-card"><div class="stat-top"><span>Aprobados</span><span class="stat-icon">✓</span></div><strong class="stat-value">${approvedCount}</strong><span class="stat-hint">con acceso activo</span></article>
      <article class="stat-card"><div class="stat-top"><span>Pendientes</span><span class="stat-icon">◷</span></div><strong class="stat-value">${pendingCount}</strong><span class="stat-hint">por revisar</span></article>
      <article class="stat-card"><div class="stat-top"><span>Rechazados</span><span class="stat-icon">×</span></div><strong class="stat-value">${rejectedCount}</strong><span class="stat-hint">sin acceso activo</span></article>
    </section>
    <div class="table-toolbar access-users-toolbar">
      <input class="search-input" id="access-user-search" type="search" placeholder="Buscar por correo, nombre o perfil..." aria-label="Buscar usuarios" value="${escapeHtml(accessUsersQuery)}">
      <label class="client-filter"><span>Estado</span><select class="search-input" id="access-user-status-filter" aria-label="Filtrar usuarios por estado">
        <option value="">Todos</option>
        ${["Aprobada", "Pendiente", "Rechazada", "Sin acceso"].map((status) => `<option value="${status}" ${accessUsersStatusFilter === status ? "selected" : ""}>${status}</option>`).join("")}
      </select></label>
      <span class="record-count">${users.length} de ${accessUsers.length} usuarios</span>
    </div>
    <div class="table-wrap">
      <table class="records-table access-users-table">
        <thead><tr><th scope="col">Correo electrónico</th><th scope="col">Nombre</th><th scope="col">Perfil</th><th scope="col">Estado</th><th scope="col">Fecha de solicitud</th><th scope="col">Acción</th></tr></thead>
        <tbody>${body}</tbody>
      </table>
    </div>`;
}

function renderDashboard(query = "", isRolePreview = false) {
  if (!isRolePreview && currentRole === "superadmin" && dashboardPreviewRole) return renderDashboardRolePreview();
  if (currentRole === "usuario") return renderClientDashboard();
  if (currentRole === "tecnico") return renderTechnicianDashboard();

  const today = ecuadorToday();
  const nextWeek = new Date(Date.parse(`${today}T00:00:00Z`) + 7 * 86400000).toISOString().slice(0, 10);
  const month = today.slice(0, 7);
  const productPlan = localProductCatalog
    ? planProductCatalogImport(localProductCatalog.products, localProductCatalog.duplicatePriceConflicts || [])
    : null;
  const openProjects = data.projects.filter((record) => !["Completado", "Pausado"].includes(record.status));
  const openTasks = data.tasks.filter((record) => record.status !== "Completado");
  const overdueTasks = openTasks.filter((record) => record.dueDate && record.dueDate < today);
  const upcomingTasks = openTasks.filter((record) => record.dueDate && record.dueDate >= today && record.dueDate <= nextWeek);
  const overdueProjects = openProjects.filter((record) => record.dueDate && record.dueDate < today);
  const currentMonthExpenses = data.expenses.filter((record) => String(record.date || "").startsWith(month));
  const acceptedQuotes = data.quotes.filter((record) => ["Aceptada", "Completada"].includes(record.status));
  const quoteAmount = amountTotal(data.quotes);
  const acceptedQuoteAmount = amountTotal(acceptedQuotes);
  const monthExpenseAmount = amountTotal(currentMonthExpenses);
  const pendingExpenseCount = currentMonthExpenses.filter((record) => record.status === "Pendiente").length;
  const taskHint = [
    overdueTasks.length ? `${overdueTasks.length} atrasadas` : "",
    upcomingTasks.length ? `${upcomingTasks.length} próximas` : "",
  ].filter(Boolean).join(" · ") || "En seguimiento";
  const dashboardStats = [
    { key: "clients", label: "Clientes", value: data.clients.length, hint: "registrados", icon: "◉" },
    { key: "quotes", label: "Cotizaciones", value: data.quotes.length, hint: quoteAmount ? `${currency(quoteAmount)} cotizados` : "registradas", icon: "▤" },
    { key: "projects", label: "Proyectos activos", value: openProjects.length, hint: overdueProjects.length ? `${overdueProjects.length} atrasados` : "En seguimiento", icon: "▦" },
    { key: "tasks", label: "Actividades pendientes", value: openTasks.length, hint: taskHint, icon: "✓", pending: true },
    { key: "products", label: "Productos en Sheets", value: data.products.length, hint: "aprobados y sincronizados", icon: "▣" },
    {
      key: "ocr",
      label: "OCR por revisar",
      value: productPlan ? productPlan.reviewCount : localProductCatalogLoading ? "…" : 0,
      hint: productPlan
        ? productPlan.planned.length ? `${productPlan.planned.length} listos para importar` : "Requieren revisión"
        : "Cargando catálogo local",
      icon: "⌕",
      pending: true,
    },
  ].filter((stat) => stat.value === "…" || Number(stat.value) > 0);
  const activity = Object.entries(MODULES).flatMap(([key, module]) =>
    data[key].map((record) => ({ key, label: module.label, title: record.name || record.title || record.description || record.code || "Registro", date: record.updatedAt || record.createdAt }))
  ).sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 6);
  return `
    <div class="page-heading">
      <div><p class="eyebrow">PANEL DE ADMINISTRADOR</p><h1>Resumen operativo</h1><p>Indicadores de cotizaciones, proyectos, actividades, gastos e inventario.</p></div>
      <button class="button button-primary" data-action="new" type="button"><span aria-hidden="true">+</span> Crear registro</button>
    </div>
    ${["superadmin", "admin"].includes(currentRole) ? renderAccessRequestsPanel() : ""}
    ${dashboardStats.length ? `<section class="stats-grid dashboard-kpis" data-count="${dashboardStats.length}" aria-label="Indicadores generales">${dashboardStats.map(renderDashboardStatCard).join("")}</section>` : ""}
    <div class="dashboard-panels">
      ${data.quotes.length ? `
      <section class="panel">
        <div class="panel-heading"><h2>Cotizaciones y ventas</h2><button class="text-button" data-view="quotes" type="button">Ver cotizaciones</button></div>
        <div class="dashboard-panel-body">
          ${renderDashboardMetrics([
            { label: "Monto cotizado", value: quoteAmount, display: currency(quoteAmount) },
            { label: "Aceptado / completado", value: acceptedQuoteAmount, display: currency(acceptedQuoteAmount) },
          ])}
          <div class="dashboard-bars">${renderStatusBars(data.quotes, ["Nueva", "Contactada", "Enviada", "Aceptada", "Rechazada", "Completada"])}</div>
        </div>
      </section>` : ""}
      ${data.projects.length ? `
      <section class="panel">
        <div class="panel-heading"><h2>Proyectos</h2><button class="text-button" data-view="projects" type="button">Ver proyectos</button></div>
        <div class="dashboard-panel-body">
          ${renderDashboardMetrics([
            { label: "Activos", value: openProjects.length },
            { label: "Con entrega vencida", value: overdueProjects.length },
          ])}
          <div class="dashboard-bars">${renderStatusBars(data.projects, ["Por revisar", "Planificado", "En curso", "En revisión", "Completado", "Pausado"])}</div>
        </div>
      </section>` : ""}
      ${overdueTasks.length || upcomingTasks.length ? `
      <section class="panel is-pending">
        <div class="panel-heading"><h2>Actividades</h2><button class="text-button" data-view="tasks" type="button">Ver actividades</button></div>
        <div class="dashboard-panel-body">
          ${renderDashboardMetrics([
            { label: "Atrasadas", value: overdueTasks.length },
            { label: "Próximos 7 días", value: upcomingTasks.length },
          ])}
          <div class="dashboard-list">
            ${overdueTasks.slice(0, 4).map((record) => `<button class="dashboard-list-row" data-view="tasks" type="button"><span>${escapeHtml(record.title || "Actividad")}</span><small>Vencida · ${dateLabel(record.dueDate)}</small></button>`).join("") || `<p class="dashboard-empty">No hay actividades atrasadas.</p>`}
          </div>
        </div>
      </section>` : ""}
      ${currentMonthExpenses.length ? `
      <section class="panel${pendingExpenseCount ? " is-pending" : ""}">
        <div class="panel-heading"><h2>Gastos del mes</h2><button class="text-button" data-view="expenses" type="button">Ver gastos</button></div>
        <div class="dashboard-panel-body">
          ${renderDashboardMetrics([
            { label: "Total registrado", value: monthExpenseAmount, display: currency(monthExpenseAmount) },
            { label: "Pendientes de pago", value: pendingExpenseCount },
          ])}
          <p class="dashboard-footnote">Período: ${escapeHtml(month)}</p>
        </div>
      </section>` : ""}
      ${data.equipment.length || data.products.length || localProductCatalog?.products.length || localProductCatalogLoading ? `
      <section class="panel">
        <div class="panel-heading"><h2>Equipos y productos</h2><button class="text-button" data-view="equipment" type="button">Ver equipos</button></div>
        <div class="dashboard-panel-body">
          <div class="dashboard-bars">${renderStatusBars(data.equipment, ["Disponible", "En uso", "En mantenimiento", "Fuera de servicio"])}</div>
          ${data.products.length ? `<button class="dashboard-catalog-link" data-view="products" type="button"><span><strong>Productos sincronizados</strong><small>Confirmados en Google Sheets</small></span><strong>${data.products.length}</strong></button>` : ""}
          ${localProductCatalog?.products.length ? `<button class="dashboard-catalog-link" data-view="products" type="button"><span><strong>Catálogo OCR local</strong><small>${productPlan ? `${productPlan.planned.length} listos · ${productPlan.reviewCount} por revisar` : "Se carga desde esta computadora"}</small></span><strong>${localProductCatalog.products.length}</strong></button>` : localProductCatalogLoading ? `<button class="dashboard-catalog-link" data-view="products" type="button"><span><strong>Catálogo OCR local</strong><small>Cargando catálogo local</small></span><strong>…</strong></button>` : ""}
        </div>
      </section>` : ""}
      ${activity.length ? `
      <section class="panel">
        <div class="panel-heading"><h2>Actividad reciente</h2><span>${countAll()} registros</span></div>
        <div class="activity-list">
          ${activity.map((item) => `<button class="activity-row" data-view="${escapeHtml(item.key)}" type="button"><span class="activity-main"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.label)}</small></span><span class="activity-meta">${dateLabel(item.date?.slice(0, 10))}</span></button>`).join("")}
        </div>
      </section>` : ""}
    </div>`;
}

function renderDashboardPreviewControls() {
  const roles = [
    { key: "admin", label: "Administrador" },
    { key: "usuario", label: "Cliente" },
    { key: "tecnico", label: "Técnico" },
  ];
  return `
    <section class="panel dashboard-preview-launcher" aria-labelledby="dashboard-preview-title">
      <div>
        <p class="eyebrow">CONTROL DE CALIDAD</p>
        <h2 id="dashboard-preview-title">Previsualizar paneles</h2>
        <p>Revisa la apariencia de cada perfil sin salir de tu cuenta de superadministrador.</p>
      </div>
      <div class="dashboard-preview-actions">
        ${roles.map((role) => `<button class="button button-quiet" data-action="preview-dashboard-role" data-role="${role.key}" type="button">${role.label}</button>`).join("")}
      </div>
    </section>`;
}

function createDashboardPreviewData() {
  const today = ecuadorToday();
  const nextDay = new Date(Date.parse(`${today}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);
  return {
    clients: [{ id: "preview-client-1", name: "Cliente de demostración", status: "Activo" }],
    quotes: [
      { id: "preview-quote-1", code: "COT-DEMO-001", client: "Cliente de demostración", ownerEmail: "cliente.demo@example.com", service: "Mantenimiento preventivo", amount: 240, date: today, status: "Enviada" },
      { id: "preview-quote-2", code: "COT-DEMO-002", client: "Cliente de demostración", ownerEmail: "cliente.demo@example.com", service: "Inspección de equipos", amount: 180, date: today, status: "Aceptada" },
    ],
    projects: [{ id: "preview-project-1", name: "Proyecto de demostración", client: "Cliente de demostración", manager: "tecnico.demo@example.com", startDate: today, dueDate: nextDay, status: "En curso" }],
    tasks: [{ id: "preview-task-1", title: "Revisar equipo de demostración", project: "Proyecto de demostración", assignee: "tecnico.demo@example.com", dueDate: today, priority: "Alta", status: "Pendiente" }],
    expenses: [{ id: "preview-expense-1", description: "Gasto de demostración", category: "Materiales", amount: 35, date: today, status: "Pendiente" }],
    equipment: [{ id: "preview-equipment-1", name: "Equipo de demostración", serial: "DEMO-001", location: "Quito", assignedTo: "tecnico.demo@example.com", status: "En mantenimiento" }],
    products: [],
  };
}

function renderDashboardRolePreview() {
  const previewRole = dashboardPreviewRole;
  const actualAccessRequestsPanel = renderAccessRequestsPanel();
  const originalRole = currentRole;
  const originalData = data;
  const originalUser = currentUser;
  const originalAccessRequests = accessRequests;
  const originalAccessRequestsLoading = accessRequestsLoading;
  const originalAccessRequestsError = accessRequestsError;
  const originalClientRewards = clientRewards;
  const originalClientRewardsLoading = clientRewardsLoading;
  const originalClientRewardsError = clientRewardsError;
  let preview;
  try {
    currentRole = previewRole;
    data = createDashboardPreviewData();
    currentUser = currentUser ? { ...currentUser, displayName: "Cliente de demostración" } : null;
    accessRequests = [{ name: "Usuario de demostración", email: "solicitud.demo@example.com", requestedAt: ecuadorToday() }];
    accessRequestsLoading = false;
    accessRequestsError = "";
    clientRewards = {
      consentRequired: false,
      rewards: {
        availablePoints: 32,
        totalEarned: 47,
        pendingPoints: 0,
        history: [{ type: "ACUMULACION", date: ecuadorToday(), points: 15, detail: "Servicio de demostración", status: "APROBADO" }],
      },
    };
    clientRewardsLoading = false;
    clientRewardsError = "";
    preview = renderDashboard("", true);
  } finally {
    currentRole = originalRole;
    data = originalData;
    currentUser = originalUser;
    accessRequests = originalAccessRequests;
    accessRequestsLoading = originalAccessRequestsLoading;
    accessRequestsError = originalAccessRequestsError;
    clientRewards = originalClientRewards;
    clientRewardsLoading = originalClientRewardsLoading;
    clientRewardsError = originalClientRewardsError;
  }

  const roles = [
    { key: "admin", label: "Administrador" },
    { key: "usuario", label: "Cliente" },
    { key: "tecnico", label: "Técnico" },
  ];
  const roleLabel = ROLE_LABELS[previewRole];
  return `
    ${actualAccessRequestsPanel ? `<section class="dashboard-preview-real-requests" aria-label="Solicitudes reales de acceso">
      <p class="eyebrow">SOLICITUDES REALES · SUPERADMINISTRACIÓN</p>
      ${actualAccessRequestsPanel}
    </section>` : ""}
    <section class="dashboard-role-preview" aria-label="Vista previa del panel ${escapeHtml(roleLabel)}">
      <div class="dashboard-role-preview-heading">
        <div><p class="eyebrow">CONTROL DE CALIDAD · VISTA PREVIA</p><h2>Panel de ${escapeHtml(roleLabel)}</h2></div>
        <button class="button button-quiet" data-action="exit-dashboard-preview" type="button">Volver a mi panel</button>
      </div>
      <div class="dashboard-role-preview-notice" role="status">Solo lectura · Datos de demostración · No consulta ni modifica información real.</div>
      <div class="dashboard-preview-actions" role="group" aria-label="Seleccionar panel para previsualizar">
        ${roles.map((role) => `<button class="button button-quiet" data-action="preview-dashboard-role" data-role="${role.key}" type="button" aria-pressed="${role.key === previewRole}">${role.label}</button>`).join("")}
      </div>
      <div class="dashboard-role-preview-content" inert>${preview}</div>
    </section>`;
}

function renderClientRewardsPanel() {
  if (clientRewardsLoading) {
    return `<section class="panel client-rewards-panel" aria-live="polite">
      <div class="client-rewards-heading"><div><p class="eyebrow">PROGRAMA IPE3</p><h2>Mis puntos</h2></div><span class="rewards-star" aria-hidden="true">✦</span></div>
      <p class="client-rewards-message">Consultando tu saldo de recompensas…</p>
    </section>`;
  }
  if (clientRewardsError) {
    return `<section class="panel client-rewards-panel" aria-live="polite">
      <div class="client-rewards-heading"><div><p class="eyebrow">PROGRAMA IPE3</p><h2>Mis puntos</h2></div><span class="rewards-star" aria-hidden="true">✦</span></div>
      <p class="client-rewards-message is-error">${escapeHtml(clientRewardsError)}</p>
      <button class="button button-quiet" type="button" data-action="refresh-client-rewards">Reintentar</button>
    </section>`;
  }
  if (!clientRewards) {
    return `<section class="panel client-rewards-panel">
      <div class="client-rewards-heading"><div><p class="eyebrow">PROGRAMA IPE3</p><h2>Mis puntos</h2></div><span class="rewards-star" aria-hidden="true">✦</span></div>
      <p class="client-rewards-message">Aún no se pudo consultar el saldo.</p>
      <button class="button button-quiet" type="button" data-action="refresh-client-rewards">Consultar puntos</button>
    </section>`;
  }
  if (clientRewards.consentRequired) {
    return `<section class="panel client-rewards-panel rewards-consent-panel">
      <div class="client-rewards-heading"><div><p class="eyebrow">PROGRAMA IPE3</p><h2>Activa tus puntos</h2></div><span class="rewards-star" aria-hidden="true">✦</span></div>
      <p>Para consultar y acumular recompensas, IPE3 registrará tu correo, nombre, contratos o trabajos pagados y movimientos de puntos para administrar tu saldo y solicitudes de canje.</p>
      <label class="rewards-consent-check"><input id="rewards-consent-checkbox" type="checkbox"> He leído y acepto este uso de datos para el programa de recompensas.</label>
      <button class="button button-primary" type="button" data-action="accept-client-rewards-terms" ${rewardsConsentSubmitting ? "disabled" : ""}>${rewardsConsentSubmitting ? "Activando…" : "Aceptar y ver mis puntos"}</button>
    </section>`;
  }

  const summary = clientRewards.rewards || {};
  const availablePoints = Math.max(0, Number(summary.availablePoints) || 0);
  const progress = Math.min(100, availablePoints / REWARDS_REDEMPTION_COST * 100);
  const remainingPoints = Math.max(0, REWARDS_REDEMPTION_COST - availablePoints);
  const history = Array.isArray(summary.history) ? summary.history.slice(0, 5) : [];
  return `<section class="panel client-rewards-panel">
    <div class="client-rewards-heading">
      <div><p class="eyebrow">PROGRAMA IPE3</p><h2>Mis puntos</h2><p>Recompensas por tus trabajos pagados</p></div>
      <span class="rewards-star" aria-hidden="true">✦</span>
    </div>
    <div class="client-rewards-balance">
      <div><span>PUNTOS DISPONIBLES</span><strong>${escapeHtml(availablePoints)} <small>pts</small></strong></div>
      <div class="client-rewards-earned"><span>Acumulados</span><strong>${escapeHtml(Number(summary.totalEarned) || 0)} pts</strong></div>
    </div>
    <div class="client-rewards-progress-label"><span>${availablePoints >= REWARDS_REDEMPTION_COST ? "Ya puedes solicitar tu recompensa" : `Te faltan ${remainingPoints} puntos para solicitarla`}</span><strong>${escapeHtml(Math.round(progress))}%</strong></div>
    <div class="client-rewards-progress" role="progressbar" aria-label="Progreso para solicitar mantenimiento" aria-valuemin="0" aria-valuemax="${REWARDS_REDEMPTION_COST}" aria-valuenow="${escapeHtml(Math.min(availablePoints, REWARDS_REDEMPTION_COST))}">
      <span style="width:${progress}%"></span>
    </div>
    <p class="client-rewards-rule">Ganas 1 punto por cada USD 10 pagados y confirmados por IPE3. Con ${REWARDS_REDEMPTION_COST} puntos puedes solicitar: ${escapeHtml(REWARDS_REDEMPTION_DESCRIPTION)}</p>
    ${Number(summary.pendingPoints) > 0 ? `<p class="client-rewards-pending">${escapeHtml(summary.pendingPoints)} puntos están reservados en una solicitud pendiente.</p>` : ""}
    <button class="button button-primary" type="button" data-action="request-client-reward-redemption" ${availablePoints < REWARDS_REDEMPTION_COST || rewardsRedemptionSubmitting ? "disabled" : ""}>${rewardsRedemptionSubmitting ? "Enviando solicitud…" : `Solicitar mantenimiento · ${REWARDS_REDEMPTION_COST} puntos`}</button>
    <div class="client-rewards-history">
      <h3>Movimientos recientes</h3>
      ${history.length ? `<ul>${history.map((item) => {
        const rejectedRedemption = item.type === "CANJE" && item.status === "RECHAZADO";
        const title = item.type === "ACUMULACION" ? "Puntos acumulados" : rejectedRedemption ? "Canje rechazado" : item.type === "CANJE" ? "Solicitud de canje" : item.type || "Movimiento";
        const status = item.status === "PENDIENTE" ? "Pendiente" : item.status === "APROBADO" ? "Confirmado" : item.status === "RECHAZADO" ? "Rechazado" : item.status;
        const points = rejectedRedemption ? "0" : `${item.type === "CANJE" ? "−" : "+"}${escapeHtml(item.points || 0)}`;
        return `<li>
          <span><strong>${escapeHtml(title)}</strong><small>${escapeHtml(item.date || "")}${status ? ` · ${escapeHtml(status)}` : ""}${item.detail ? ` · ${escapeHtml(item.detail)}` : ""}</small></span>
          <span class="rewards-history-points${item.type === "CANJE" && !rejectedRedemption ? " is-redemption" : ""}">${points}</span>
        </li>`;
      }).join("")}</ul>` : '<p class="client-rewards-message">Tus movimientos aparecerán aquí cuando se registren.</p>'}
    </div>
    <button class="text-button client-rewards-refresh" type="button" data-action="refresh-client-rewards">Actualizar saldo</button>
  </section>`;
}

function renderClientDashboard() {
  const quotes = data.quotes;
  const pendingQuotes = quotes.filter((quote) => ["Nueva", "Contactada", "Enviada"].includes(quote.status));
  const completedQuotes = quotes.filter((quote) => ["Aceptada", "Completada"].includes(quote.status));
  const recentQuotes = [...quotes].sort((a, b) => String(b.date || "").localeCompare(String(a.date || ""))).slice(0, 5);
  return `
    <div class="page-heading">
      <div><p class="eyebrow">PORTAL DEL CLIENTE</p><h1>Hola${currentUser?.displayName ? `, ${escapeHtml(currentUser.displayName.split(" ")[0])}` : ""}</h1><p>Consulta el seguimiento de tus solicitudes y envía una nueva cotización a IPE3 Engineering.</p></div>
      <button class="button button-primary" data-view="quotes" type="button">Solicitar cotización</button>
    </div>
    <section class="stats-grid dashboard-kpis client-dashboard-kpis" aria-label="Resumen de mis solicitudes">
      <article class="stat-card"><div class="stat-top"><span>Mis solicitudes</span><span class="stat-icon">▤</span></div><strong class="stat-value">${quotes.length}</strong><span class="stat-hint">asociadas a tu correo</span></article>
      <article class="stat-card"><div class="stat-top"><span>En seguimiento</span><span class="stat-icon">◷</span></div><strong class="stat-value">${pendingQuotes.length}</strong><span class="stat-hint">recibidas o en revisión</span></article>
      <article class="stat-card"><div class="stat-top"><span>Aceptadas / completadas</span><span class="stat-icon">✓</span></div><strong class="stat-value">${completedQuotes.length}</strong><span class="stat-hint">solicitudes atendidas</span></article>
    </section>
    ${renderClientRewardsPanel()}
    <section class="panel client-portal-panel">
      <div class="panel-heading"><div><h2>Mis cotizaciones</h2><p>El equipo de IPE3 actualizará aquí el estado de cada solicitud.</p></div><button class="text-button" data-view="quotes" type="button">Ver todas</button></div>
      <div class="activity-list">
        ${recentQuotes.length ? recentQuotes.map((quote) => `<div class="activity-row client-quote-row"><span class="activity-main"><strong>${escapeHtml(quote.service || "Solicitud de cotización")}</strong><small>${escapeHtml(quote.code || "Sin código")} · ${escapeHtml(quote.client || "Cliente")}</small></span><span class="activity-meta"><span class="status-badge" data-status="${escapeHtml(quote.status)}">${escapeHtml(quote.status || "Nueva")}</span><small>${escapeHtml(dateLabel(quote.date))}</small></span></div>`).join("") : '<div class="empty-state"><strong>Aún no tienes solicitudes</strong>Usa “Solicitar cotización” para comenzar. Tus solicitudes se vinculan al correo de esta cuenta.</div>'}
      </div>
      <p class="portal-contact-note">¿Necesitas ayuda? <a href="https://wa.me/593984016027" target="_blank" rel="noopener noreferrer">Contacta a IPE3 por WhatsApp</a> o visita <a href="https://ipe3ec.github.io/Portal_web/" target="_blank" rel="noopener noreferrer">nuestro sitio web</a>.</p>
    </section>`;
}

function renderTechnicianDashboard() {
  const today = ecuadorToday();
  const openTasks = data.tasks.filter((task) => task.status !== "Completado");
  const dueTasks = openTasks.filter((task) => task.dueDate && task.dueDate <= today);
  const activeProjects = data.projects.filter((project) => !["Completado", "Pausado"].includes(project.status));
  const maintenanceEquipment = data.equipment.filter((equipment) => equipment.status === "En mantenimiento");
  return `
    <div class="page-heading">
      <div><p class="eyebrow">PANEL TÉCNICO</p><h1>Operaciones de campo</h1><p>Revisa proyectos, actividades pendientes y equipos del equipo técnico.</p></div>
      <button class="button button-primary" data-view="tasks" type="button">Ver actividades</button>
    </div>
    <section class="stats-grid dashboard-kpis technician-dashboard-kpis" aria-label="Resumen técnico">
      <article class="stat-card"><div class="stat-top"><span>Proyectos activos</span><span class="stat-icon">▦</span></div><strong class="stat-value">${activeProjects.length}</strong><span class="stat-hint">en curso o planificación</span></article>
      <article class="stat-card"><div class="stat-top"><span>Actividades abiertas</span><span class="stat-icon">✓</span></div><strong class="stat-value">${openTasks.length}</strong><span class="stat-hint">${dueTasks.length} vencidas o para hoy</span></article>
      <article class="stat-card"><div class="stat-top"><span>Equipos en mantenimiento</span><span class="stat-icon">⌘</span></div><strong class="stat-value">${maintenanceEquipment.length}</strong><span class="stat-hint">${data.equipment.length} equipos registrados</span></article>
    </section>
    <section class="panel technician-task-panel">
      <div class="panel-heading"><div><h2>Actividades prioritarias</h2><p>Vencidas o con fecha límite de hoy.</p></div><button class="text-button" data-view="tasks" type="button">Ver actividades</button></div>
      <div class="activity-list">${dueTasks.length ? dueTasks.slice(0, 6).map((task) => `<div class="activity-row"><span class="activity-main"><strong>${escapeHtml(task.title || "Actividad")}</strong><small>${escapeHtml(task.project || "Sin proyecto")} · ${escapeHtml(task.priority || "Sin prioridad")}</small></span><span class="activity-meta">${escapeHtml(dateLabel(task.dueDate))}</span></div>`).join("") : '<div class="empty-state"><strong>Sin actividades urgentes</strong>Las actividades vencidas o para hoy aparecerán aquí.</div>'}</div>
    </section>`;
}

function renderCell(record, column) {
  const value = record[column.key] ?? (column.legacyKey ? record[column.legacyKey] : undefined);
  if (column.key === "completedWorkCount") {
    return `<span class="client-work-count" title="Proyectos vinculados con estado Completado">${completedWorkCountForClient(record)}</span>`;
  }
  if (column.key === "pdfs") {
    const pdfs = record.pdfs || record.fuente_pdf || [];
    const list = Array.isArray(pdfs) ? pdfs : [];
    if (!list.length) return "<span style='color:#999'>—</span>";
    const links = list.map(p => `<a href="${escapeHtml(productSourceUrl(p))}" target="_blank" rel="noopener" style="color:#00685e;text-decoration:underline;font-size:11px;display:block;margin:1px 0;" title="${escapeHtml(p)}">${escapeHtml(p.split("/").pop())}</a>`).join("");
    return `<div class="client-pdf-list">${links}</div>`;
  }
  if (column.badge) return `<span class="status-badge" data-status="${escapeHtml(value)}">${escapeHtml(value || "Sin estado")}</span>`;
  if (column.currency) return escapeHtml(currency(value));
  if (column.key === "date" || column.key.endsWith("Date") || column.key === "lastMaintenance") return escapeHtml(dateLabel(value));
  if (column.primary) {
    const sub = column.sub && record[column.sub] ? `<small class="cell-secondary">${escapeHtml(record[column.sub])}</small>` : "";
    return `<span>${escapeHtml(value || "—")}</span>${sub}`;
  }
  return escapeHtml(value || "—");
}

function normalizeSearchValue(value) {
  return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLocaleLowerCase("es");
}

function recordSearchValues(key, record) {
  const values = Object.entries(record)
    .filter(([field]) => !["googleResourceName", "googleSyncSnapshot", "googleSyncConflicts"].includes(field))
    .map(([, value]) => value);
  if (key !== "quotes") return values;

  values.push(record.clientName, record.clientId, record.business, record.businessName, record.company, record.organization);
  const quoteClient = normalizeSearchValue(record.client || record.clientName || record.clientId);
  if (quoteClient) {
    const linkedClient = data.clients.find((client) =>
      [client.id, client.name, client.organization, client.email]
        .some((value) => normalizeSearchValue(value) === quoteClient)
    );
    if (linkedClient) values.push(linkedClient.name, linkedClient.organization, linkedClient.email);
  }
  return values;
}

function renderModule(key, query = "") {
  const module = MODULES[key];
  if (!module) return "";
  const normalizedQuery = normalizeSearchValue(query);
  const searchedRecords = data[key].filter((record) => !normalizedQuery || recordSearchValues(key, record)
    .some((value) => normalizeSearchValue(value).includes(normalizedQuery)));
  const records = key === "clients" ? searchedRecords.filter(matchesClientFilters) : searchedRecords;
  const hasClientFilters = key === "clients" && Boolean(clientStatusFilter || clientBusinessTypeFilter || clientDateFromFilter || clientDateToFilter);
  const clientStatuses = key === "clients"
    ? MODULES.clients.fields.find((field) => field.key === "status").options
    : [];
  const clientBusinessTypes = key === "clients"
    ? [...new Set(data.clients.map((record) => String(record.businessType || "").trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"))
    : [];
  const recordCount = key === "products"
    ? `${records.length} en Sheets`
    : `${records.length} ${key === "clients" ? records.length === 1 ? "cliente" : "clientes" : records.length === 1 ? "registro" : "registros"}${key === "clients" && records.length !== data.clients.length ? ` de ${data.clients.length}` : ""}`;
  const canEditRecords = currentRole !== "usuario";
  const tableActionsHeader = canEditRecords ? "<th scope=\"col\">Acciones</th>" : "";
  const searchPlaceholder = key === "quotes"
    ? "Buscar cotizaciones por cliente o negocio..."
    : `Buscar ${module.label.toLocaleLowerCase("es")}${key === "products" ? " en Google Sheets" : ""}...`;
  const searchAriaLabel = key === "quotes"
    ? "Buscar cotizaciones por cliente o negocio"
    : `Buscar en ${module.label}${key === "products" ? " en Google Sheets" : ""}`;
  return `
    <div class="page-heading">
      <div><p class="eyebrow">${currentRole === "usuario" ? "PORTAL DEL CLIENTE" : "GESTIÓN OPERATIVA"}</p><h1>${currentRole === "usuario" ? "Mis cotizaciones" : escapeHtml(module.label)}</h1><p>${currentRole === "usuario" ? "Consulta tus solicitudes y envía una nueva. Solo se mostrarán cotizaciones asociadas al correo verificado de tu cuenta." : escapeHtml(module.description)}</p></div>
      <button class="button button-primary" data-action="new" type="button"><span aria-hidden="true">+</span> ${currentRole === "usuario" ? "Solicitar cotización" : `Nuevo ${escapeHtml(module.singular)}`}</button>
    </div>
    <div class="table-toolbar ${["clients", "products"].includes(key) ? "clients-toolbar" : ""}">
      <input class="search-input" id="record-search" type="search" placeholder="${escapeHtml(searchPlaceholder)}" aria-label="${escapeHtml(searchAriaLabel)}" value="${escapeHtml(query)}">
      ${key === "clients" ? '<button class="button button-quiet contact-import-button" data-action="import-proforma-contacts" type="button">Importar contactos de proformas</button>' : ""}
      ${key === "clients" && ["superadmin", "admin"].includes(currentRole) ? '<button class="button button-quiet contact-import-button" data-action="sync-google-contacts" type="button">Sincronizar agenda IPE3</button>' : ""}
      ${key === "clients" ? `<label class="client-filter"><span>Estado</span><select class="search-input" id="client-status-filter" aria-label="Filtrar clientes por estado"><option value="">Todos</option>${clientStatuses.map((status) => `<option value="${escapeHtml(status)}" ${clientStatusFilter === status ? "selected" : ""}>${escapeHtml(status)}</option>`).join("")}</select></label>
      <label class="client-filter"><span>Giro</span><select class="search-input" id="client-business-type-filter" aria-label="Filtrar clientes por giro de negocio"><option value="">Todos</option><option value="__unclassified" ${clientBusinessTypeFilter === "__unclassified" ? "selected" : ""}>Sin clasificar</option>${clientBusinessTypes.map((type) => `<option value="${escapeHtml(type)}" ${clientBusinessTypeFilter === type ? "selected" : ""}>${escapeHtml(type)}</option>`).join("")}</select></label>
      <label class="client-filter"><span>Registro desde</span><input class="search-input client-date-filter" id="client-date-from-filter" type="date" aria-label="Fecha de registro desde" value="${escapeHtml(clientDateFromFilter)}"></label>
      <label class="client-filter"><span>hasta</span><input class="search-input client-date-filter" id="client-date-to-filter" type="date" aria-label="Fecha de registro hasta" value="${escapeHtml(clientDateToFilter)}"></label>
      ${hasClientFilters ? '<button class="button button-quiet" data-action="clear-client-filters" type="button">Limpiar filtros</button>' : ""}` : ""}
      ${key === "clients" && canEditRecords ? '<button class="button button-quiet danger" data-action="delete-selected-clients" type="button">Eliminar seleccionados</button>' : ""}
      <span class="record-count">${recordCount}</span>
    </div>
    ${key === "products" ? `${renderProductOverview()}${renderProductWorkspace()}` : ""}
    <div class="table-wrap">
      <table class="records-table">
        <thead><tr>${module.columns.map((column) => `<th scope="col">${escapeHtml(column.label)}</th>`).join("")}${tableActionsHeader}</tr></thead>
        <tbody>
          ${records.length ? records.map((record) => `<tr data-record-id="${escapeHtml(record.id)}">${key === "clients" && canEditRecords ? `<td><input type="checkbox" class="client-select" data-id="${escapeHtml(record.id)}" aria-label="Seleccionar cliente"></td>` : ""}${module.columns.map((column) => `<td class="${column.primary ? "primary-cell" : ""}">${renderCell(record, column)}</td>`).join("")}${canEditRecords ? `<td><div class="row-actions"><button class="text-button" data-action="edit" data-id="${escapeHtml(record.id)}" type="button">Editar</button>${key === "quotes" ? "" : `<button class="text-button danger" data-action="delete" data-id="${escapeHtml(record.id)}" type="button">Eliminar</button>`}</div></td>` : ""}</tr>`).join("") : `<tr><td class="table-empty" colspan="${module.columns.length + (canEditRecords ? 1 : 0) + (key === "clients" && canEditRecords ? 1 : 0)}">${normalizedQuery || hasClientFilters ? "No se encontraron coincidencias con estos filtros." : currentRole === "usuario" ? "Aún no hay cotizaciones asociadas a tu correo. Envía una solicitud nueva y el equipo IPE3 la revisará." : key === "products" ? "Aún no hay productos aprobados en Google Sheets. Revisa los candidatos locales arriba o agrega un producto manualmente." : `Todavía no hay ${escapeHtml(module.label.toLocaleLowerCase("es"))}. Usa “Nuevo ${escapeHtml(module.singular)}” para agregar el primero.`}</td></tr>`}
        </tbody>
      </table>
    </div>
    `;
}

function renderDevelopment(query = "") {
  const plans = DEVELOPMENT_PLANS.map((plan) => `
    <article class="development-plan">
      <p class="eyebrow">${escapeHtml(plan.label)}</p>
      ${plan.recommended ? '<span class="development-recommended">Más recomendado</span>' : ""}
      <h3>${escapeHtml(plan.price)}</h3>
      <p>${escapeHtml(plan.ideal)}</p>
      <ul>${plan.includes.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    </article>
  `).join("");
  return `
    <section class="development-product">
      <div>
        <p class="eyebrow">PRIMERA APLICACIÓN DESARROLLADA</p>
        <h2>IPE3 Control Óptico</h2>
        <p>Software de gestión para ópticas, con demo y planes mensuales o anuales.</p>
      </div>
      <a class="button button-quiet" href="https://github.com/IPE3ec/IPE3-Control_Optico" target="_blank" rel="noopener noreferrer">Ver repositorio</a>
    </section>
    ${renderOpticaAccessRequestsPanel()}
    <section class="development-plans" aria-label="Planes y demo de Control Óptico">${plans}</section>
    ${renderModule("development", query)}
  `;
}

function renderOpticaAccessRequestsPanel() {
  const body = opticaAccessRequestsLoading
    ? '<p class="dashboard-empty" role="status">Cargando solicitudes de óptica…</p>'
    : opticaAccessRequestsError
      ? `<p class="access-request-error" role="alert">${escapeHtml(opticaAccessRequestsError)}</p>`
      : opticaAccessRequests.length
        ? `<div class="access-request-list">${opticaAccessRequests.map((request) => {
            const hasLicense = data.development.some((license) =>
              String(license.email || "").trim().toLowerCase() === String(request.email || "").trim().toLowerCase()
            );
            return `<article class="access-request-row">
              <span class="access-request-copy"><strong>${escapeHtml(request.opticaName || request.name || "Óptica sin nombre")}</strong><small>${escapeHtml(request.name || "Responsable sin nombre")} · ${escapeHtml(request.email)} · ${escapeHtml(dateLabel(String(request.requestedAt || "").slice(0, 10)))}</small></span>
              <span class="access-request-actions">
                <span class="status-badge" data-status="${hasLicense ? "Licencia registrada" : escapeHtml(request.status)}">${hasLicense ? "Licencia registrada" : escapeHtml(request.status)}</span>
                ${hasLicense ? "" : `<button class="button button-primary" data-action="prepare-optica-license" data-email="${escapeHtml(request.email)}" data-name="${escapeHtml(request.name)}" type="button">Preparar demo 10 días</button>`}
              </span>
            </article>`;
          }).join("")}</div>`
        : '<p class="dashboard-empty">No hay nuevas solicitudes de óptica. Al iniciar sesión en Control Óptico con una cuenta verificada sin licencia, la solicitud aparecerá aquí.</p>';
  return `
    <section class="panel access-requests-panel">
      <div class="panel-heading">
        <div><h2>Solicitudes nuevas de óptica <span class="access-request-count">${opticaAccessRequestsLoading ? "…" : opticaAccessRequests.length}</span></h2><p>Prepara una demo de 10 días o registra un plan pagado. Para iniciar el acceso, completa los recursos privados de la óptica.</p></div>
        <button class="text-button" data-action="refresh-optica-requests" type="button">Actualizar</button>
      </div>
      <div class="access-request-body">${body}</div>
    </section>`;
}

const DEFAULT_QUOTE_TERMS = [
  "Forma de pago: {advance}% de anticipo para inicio de trabajos / {balance}% al entregar los informes.",
  "Tiempo de ejecución: 1 a 2 días laborables tras confirmación del anticipo.",
  "Entregables: Reporte Técnico individual por equipo para auditorías ACESS.",
  "Garantía: 90 días en mano de obra, ajustes y calibraciones ejecutadas.",
  "Repuestos: Piezas de desgaste no contempladas se cotizan previamente.",
];

function quoteLocalDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Guayaquil",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function addDaysToIsoDate(value, days) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

function newQuoteItem() {
  const id = globalThis.crypto?.randomUUID?.() || `item-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  return { id, quantity: "1", equipment: "", details: "", unitPrice: "" };
}

function nextQuoteSlogan() {
  quoteSloganIndex = (quoteSloganIndex + 1) % QUOTE_SLOGANS.length;
  return QUOTE_SLOGANS[quoteSloganIndex];
}

function createQuoteDraft() {
  const date = quoteLocalDate();
  const codeDate = date.replaceAll("-", "");
  const suffix = Math.random().toString(36).slice(2, 5).toUpperCase().padEnd(3, "0");
  return {
    code: `COT-${codeDate}-${suffix}`,
    date,
    validityDays: "15",
    clientAttention: "",
    clientRuc: "",
    clientLocation: "",
    project: "",
    preparedBy: "Equipo IPE3 Engineering",
    preparedTitle: "Equipo técnico",
    companyName: "IPE3 Engineering",
    companyTagline: nextQuoteSlogan(),
    service: "Mantenimiento Preventivo de Equipos Biomédicos",
    taxRate: "15",
    advancePercent: "75",
    bankName: quoteBankSettings?.bankName || "",
    bankType: quoteBankSettings?.bankType || "",
    bankAccount: quoteBankSettings?.bankAccount || "",
    bankHolder: quoteBankSettings?.bankHolder || "",
    paymentNote: quoteBankSettings?.paymentNote || "",
    terms: quoteDefaultTerms("75"),
    qrImageData: "",
    items: [newQuoteItem()],
  };
}

function normalizeQuoteLabel(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function quoteMetadataField(value) {
  const label = normalizeQuoteLabel(value);
  return Object.entries(QUOTE_META_ALIASES).find(([, aliases]) =>
    aliases.some((alias) => label === alias || (alias.length >= 7 && label.includes(alias)))
  )?.[0] || "";
}

function quoteHeaderIndex(headers, aliases) {
  const normalizedHeaders = headers.map(normalizeQuoteLabel);
  const exactIndex = normalizedHeaders.findIndex((header) => aliases.includes(header));
  if (exactIndex >= 0) return exactIndex;
  return normalizedHeaders.findIndex((header) =>
    aliases.some((alias) => alias.length >= 8 && header.includes(alias))
  );
}

function quoteTableHeader(headers, rowIndex) {
  const quantityIndex = quoteHeaderIndex(headers, ["cantidad", "cant", "qty", "unidades"]);
  const detailIndex = quoteHeaderIndex(headers, [
    "detalle",
    "detalle del mantenimiento",
    "descripcion del mantenimiento",
    "descripcion del servicio",
    "trabajo realizado",
    "especificaciones",
    "observaciones",
  ]);
  const equipmentIndex = quoteHeaderIndex(headers, [
    "equipo",
    "equipo servicio",
    "equipo producto",
    "equipo servicio producto",
    "nombre del equipo",
    "producto",
    "articulo",
    "item",
    "descripcion del equipo servicio",
    "descripcion del equipo",
    "descripcion del producto",
    "equipo servicio descripcion",
    "servicio",
  ]);
  const genericDescriptionIndex = quoteHeaderIndex(headers, ["descripcion"]);
  const nameIndex = equipmentIndex >= 0
    ? equipmentIndex
    : genericDescriptionIndex >= 0 ? genericDescriptionIndex : detailIndex;
  const finalDetailIndex = detailIndex === nameIndex ? -1 : detailIndex;
  const unitPriceIndex = quoteHeaderIndex(headers, [
    "precio unitario",
    "p unitario",
    "valor unitario",
    "costo unitario",
    "precio",
    "valor",
    "p u",
  ]);
  const totalIndex = quoteHeaderIndex(headers, ["total", "total usd", "precio total", "valor total"]);
  const score = (nameIndex >= 0 ? 5 : 0) + (unitPriceIndex >= 0 ? 3 : 0) +
    (totalIndex >= 0 ? 2 : 0) + (quantityIndex >= 0 ? 1 : 0) + (finalDetailIndex >= 0 ? 1 : 0);
  if (nameIndex < 0 || (unitPriceIndex < 0 && totalIndex < 0)) return null;
  return {
    rowIndex,
    quantityIndex,
    nameIndex,
    detailIndex: finalDetailIndex,
    unitPriceIndex,
    totalIndex,
    score,
  };
}

function findQuoteTableHeader(rows) {
  let best = null;
  const rowLimit = Math.min(rows.length, 30);
  for (let rowIndex = 0; rowIndex < rowLimit; rowIndex += 1) {
    const candidate = quoteTableHeader(rows[rowIndex] || [], rowIndex);
    if (candidate && (!best || candidate.score > best.score)) best = candidate;
  }
  return best;
}

function parseQuoteNumber(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  let normalized = String(value ?? "").trim().replace(/[^\d,.-]/g, "");
  if (!normalized) return null;
  const lastComma = normalized.lastIndexOf(",");
  const lastDot = normalized.lastIndexOf(".");
  if (lastComma >= 0 && lastDot >= 0) {
    normalized = lastComma > lastDot
      ? normalized.replace(/\./g, "").replace(",", ".")
      : normalized.replace(/,/g, "");
  } else if (lastComma >= 0) {
    const decimalLength = normalized.length - lastComma - 1;
    normalized = decimalLength > 0 && decimalLength <= 2
      ? normalized.replace(",", ".")
      : normalized.replace(/,/g, "");
  }
  const number = Number(normalized);
  return Number.isFinite(number) ? number : null;
}

function normalizeQuoteDate(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return new Date(Date.UTC(value.getFullYear(), value.getMonth(), value.getDate())).toISOString().slice(0, 10);
  }
  const text = String(value ?? "").trim();
  const isoMatch = text.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2].padStart(2, "0")}-${isoMatch[3].padStart(2, "0")}`;
  const localMatch = text.match(/^(\d{1,2})[/. -](\d{1,2})[/. -](\d{2,4})$/);
  if (localMatch) {
    const year = localMatch[3].length === 2 ? `20${localMatch[3]}` : localMatch[3];
    return `${year}-${localMatch[2].padStart(2, "0")}-${localMatch[1].padStart(2, "0")}`;
  }
  return "";
}

function quoteNumberFieldValue(field, value) {
  if (["validityDays", "taxRate", "advancePercent"].includes(field)) {
    const parsed = parseQuoteNumber(value);
    return parsed == null ? "" : String(parsed);
  }
  if (field === "date") return normalizeQuoteDate(value);
  return String(value ?? "").trim();
}

function quotePercentLabel(value) {
  const parsed = parseQuoteNumber(value);
  return parsed == null ? "0" : new Intl.NumberFormat("es-EC", { maximumFractionDigits: 2 }).format(parsed);
}

function quoteDefaultTerms(advancePercent) {
  const advance = parseQuoteNumber(advancePercent) ?? 75;
  return DEFAULT_QUOTE_TERMS
    .map((term) => term.replace("{advance}", quotePercentLabel(advance)).replace("{balance}", quotePercentLabel(100 - advance)))
    .join("\n");
}

function quoteTextField(field, label, type = "text", attributes = "") {
  return `<div class="form-field">
    <label for="quote-${field}">${escapeHtml(label)}</label>
    <input class="field-control" id="quote-${field}" data-quote-field="${field}" type="${type}" value="${escapeHtml(quoteDraft[field])}" ${attributes}>
  </div>`;
}

function quoteTextareaField(field, label, attributes = "") {
  return `<div class="form-field full-width">
    <label for="quote-${field}">${escapeHtml(label)}</label>
    <textarea class="field-control" id="quote-${field}" data-quote-field="${field}" ${attributes}>${escapeHtml(quoteDraft[field])}</textarea>
  </div>`;
}

function quoteServiceField() {
  const options = MODULES.quotes.fields.find((field) => field.key === "service")?.options || [];
  return `<div class="form-field">
    <label for="quote-service">Servicio cotizado</label>
    <input class="field-control" id="quote-service" data-quote-field="service" type="text" list="quote-service-options" maxlength="180" required value="${escapeHtml(quoteDraft.service)}">
    <small class="field-hint">Elige una sugerencia o escribe un servicio personalizado.</small>
    <datalist id="quote-service-options">${options.map((option) => `<option value="${escapeHtml(option)}">`).join("")}</datalist>
  </div>`;
}

function quoteClientField() {
  const clients = [...new Set(data.clients.map((client) => String(client.name || "").trim()).filter(Boolean))];
  return `<div class="form-field">
    <label for="quote-clientAttention">Atención / cliente</label>
    <input class="field-control" id="quote-clientAttention" data-quote-field="clientAttention" type="text" list="quote-client-options" maxlength="240" required value="${escapeHtml(quoteDraft.clientAttention)}">
    <small class="field-hint">Selecciona un cliente habitual o escribe uno nuevo.</small>
    <datalist id="quote-client-options">${clients.map((client) => `<option value="${escapeHtml(client)}">`).join("")}</datalist>
  </div>`;
}

function quoteLocationField() {
  return `<div class="form-field full-width">
    <label for="quote-clientLocation">Ubicación</label>
    <div class="quote-location-control">
      <input class="field-control" id="quote-clientLocation" data-quote-field="clientLocation" type="text" maxlength="300" value="${escapeHtml(quoteDraft.clientLocation)}" placeholder="Dirección, sector o ciudad">
      <button class="button button-quiet" type="button" data-action="search-quote-location">Buscar en Google Maps</button>
    </div>
    <small class="field-hint">Busca la dirección en Maps y copia aquí el resultado más preciso.</small>
  </div>`;
}

function quoteItemOptions() {
  const services = MODULES.quotes.fields.find((field) => field.key === "service")?.options || [];
  const products = data.products.filter((product) => String(product.name || "").trim());
  const serviceOptions = services.map((service) => `<option value="${escapeHtml(service)}" label="Servicio">`).join("");
  const productOptions = products.map((product) => {
    const detail = [product.code, product.category].filter(Boolean).join(" · ");
    const price = quoteProductPriceWithTax(product);
    const label = [detail, price > 0 ? `${currency(price)} IVA incluido` : ""].filter(Boolean).join(" · ");
    return `<option value="${escapeHtml(product.name)}" label="${escapeHtml(label || "Producto")}">`;
  }).join("");
  return `<datalist id="quote-item-options">${serviceOptions}${productOptions}</datalist>`;
}

function quoteProductPriceWithTax(product) {
  const salePrice = Number(product.salePrice) || Math.round((Number(product.distributorPrice) || 0) * 1.3 * 100) / 100;
  const taxRate = Math.max(0, parseQuoteNumber(quoteDraft.taxRate) || 0);
  return Math.round(salePrice * (1 + taxRate / 100) * 100) / 100;
}

function matchQuoteClient(name) {
  return data.clients.find((client) =>
    normalizeQuoteLabel(client.name) === normalizeQuoteLabel(name)
  );
}

function applyQuoteClient(client) {
  if (!client) return;
  const ruc = client.ruc || client.taxId || client.identification || "";
  const location = client.location || client.address || client.city || "";
  if (ruc) quoteDraft.clientRuc = String(ruc);
  if (location) quoteDraft.clientLocation = String(location);
  const rucField = content.querySelector('[data-quote-field="clientRuc"]');
  const locationField = content.querySelector('[data-quote-field="clientLocation"]');
  if (rucField && ruc) rucField.value = quoteDraft.clientRuc;
  if (locationField && location) locationField.value = quoteDraft.clientLocation;
}

function applyQuoteCatalogSelection(item, value) {
  const product = data.products.find((candidate) =>
    normalizeQuoteLabel(candidate.name) === normalizeQuoteLabel(value)
  );
  if (!product) return;
  item.equipment = String(product.name || "");
  if (!item.details.trim()) item.details = [product.code, product.category].filter(Boolean).join(" · ");
  item.unitPrice = quoteProductPriceWithTax(product).toFixed(2);
}

function quoteItemName(item) {
  return String(item.equipment || "").trim();
}

function quoteItemDetails(item) {
  return String(item.details || "").trim();
}

function quoteTotals() {
  const gross = quoteDraft.items.reduce((sum, item) => {
    const quantity = Math.max(0, parseQuoteNumber(item.quantity) || 0);
    const unitPrice = Math.max(0, parseQuoteNumber(item.unitPrice) || 0);
    return sum + quantity * unitPrice;
  }, 0);
  const taxRate = Math.max(0, parseQuoteNumber(quoteDraft.taxRate) || 0);
  const net = taxRate ? gross / (1 + taxRate / 100) : gross;
  const advanceRate = Math.min(100, Math.max(0, parseQuoteNumber(quoteDraft.advancePercent) || 0));
  const advance = gross * advanceRate / 100;
  return { gross, net, tax: gross - net, advance, balance: gross - advance, taxRate, advanceRate };
}

function quoteDateLabel(value) {
  const date = normalizeQuoteDate(value);
  if (!date) return escapeHtml(value || "—");
  return new Intl.DateTimeFormat("es-EC", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

function quoteMarkup(value) {
  return escapeHtml(value || "—").replace(/\r?\n/g, "<br>");
}

function renderQuoteDocument() {
  const totals = quoteTotals();
  const itemRows = quoteDraft.items.filter((item) => quoteItemName(item)).map((item) => {
    const quantity = Math.max(0, parseQuoteNumber(item.quantity) || 0);
    const unitPrice = Math.max(0, parseQuoteNumber(item.unitPrice) || 0);
    return `<tr>
      <td class="quote-quantity">${escapeHtml(quantity)}</td>
      <td><strong>${quoteMarkup(quoteItemName(item))}</strong>${quoteItemDetails(item) ? `<small>${quoteMarkup(quoteItemDetails(item))}</small>` : ""}</td>
      <td class="quote-money">${escapeHtml(currency(unitPrice))}</td>
      <td class="quote-money">${escapeHtml(currency(quantity * unitPrice))}</td>
    </tr>`;
  }).join("");
  const termRows = String(quoteDraft.terms || "").split(/\r?\n/).map((term) => term.trim()).filter(Boolean).map((term) => {
    const separator = term.indexOf(":");
    return `<li>${separator > 0
      ? `<strong>${escapeHtml(term.slice(0, separator + 1))}</strong> ${quoteMarkup(term.slice(separator + 1).trim())}`
      : quoteMarkup(term)}</li>`;
  }).join("");
  const paymentLines = [
    quoteDraft.bankName && `<p><strong>Banco:</strong> ${quoteMarkup(quoteDraft.bankName)}${quoteDraft.bankType ? ` · <strong>Tipo:</strong> ${quoteMarkup(quoteDraft.bankType)}` : ""}</p>`,
    quoteDraft.bankAccount && `<p><strong>N.º de cuenta:</strong> ${quoteMarkup(quoteDraft.bankAccount)}</p>`,
    quoteDraft.bankHolder && `<p><strong>Titular:</strong> ${quoteMarkup(quoteDraft.bankHolder)}</p>`,
    quoteDraft.paymentNote && `<p><strong>Pago:</strong> ${quoteMarkup(quoteDraft.paymentNote)}</p>`,
  ].filter(Boolean);
  const paymentMarkup = paymentLines.length || quoteDraft.qrImageData
    ? `<section class="quote-payment">
        <div><h3>DATOS PARA TRANSFERENCIA / DEPÓSITO DIRECTO</h3>${paymentLines.join("")}</div>
        ${quoteDraft.qrImageData ? `<img class="quote-payment-qr" src="${escapeHtml(quoteDraft.qrImageData)}" alt="Código QR de pago">` : ""}
      </section>`
    : "";
  const termsText = termRows || '<li>Condiciones del servicio por confirmar.</li>';
  const balanceRate = 100 - totals.advanceRate;

  return `<article class="quote-document">
    <header class="quote-document-header">
      <div class="quote-company"><h1>${quoteMarkup(quoteDraft.companyName)}</h1><p>${quoteMarkup(quoteDraft.companyTagline)}</p></div>
      <div class="quote-document-meta">
        <h2>COTIZACIÓN DE SERVICIO</h2>
        <p><strong>Proforma:</strong> ${quoteMarkup(quoteDraft.code)}</p>
        <p><strong>Fecha:</strong> ${quoteDateLabel(quoteDraft.date)}</p>
        <p><strong>Validez:</strong> ${quoteMarkup(quoteDraft.validityDays)} días</p>
      </div>
    </header>
    <section class="quote-parties">
      <div class="quote-info-card"><h3>INFORMACIÓN DEL CLIENTE</h3>
        <p><strong>Atención:</strong> ${quoteMarkup(quoteDraft.clientAttention)}</p>
        ${quoteDraft.clientRuc ? `<p><strong>RUC:</strong> ${quoteMarkup(quoteDraft.clientRuc)}</p>` : ""}
        ${quoteDraft.clientLocation ? `<p><strong>Ubicación:</strong> ${quoteMarkup(quoteDraft.clientLocation)}</p>` : ""}
        ${quoteDraft.project ? `<p><strong>Proyecto:</strong> ${quoteMarkup(quoteDraft.project)}</p>` : ""}
      </div>
      <div class="quote-info-card"><h3>ELABORADO POR</h3>
        <p><strong>${quoteMarkup(quoteDraft.preparedBy)}</strong></p>
        ${quoteDraft.preparedTitle ? `<p>${quoteMarkup(quoteDraft.preparedTitle)}</p>` : ""}
        <p><strong>Empresa:</strong> ${quoteMarkup(quoteDraft.companyName)}</p>
        ${quoteDraft.service ? `<p><strong>Servicio:</strong> ${quoteMarkup(quoteDraft.service)}</p>` : ""}
      </div>
    </section>
    <h3 class="quote-items-heading">1. DETALLE DE EQUIPOS Y SERVICIOS</h3>
    <table class="quote-document-items">
      <thead><tr><th>CANT.</th><th>DESCRIPCIÓN DEL EQUIPO / SERVICIO</th><th>P. UNITARIO</th><th>TOTAL USD</th></tr></thead>
      <tbody>${itemRows || '<tr><td colspan="4" class="quote-empty-row">Agrega equipos o servicios para ver el detalle.</td></tr>'}</tbody>
    </table>
    ${paymentMarkup}
    <section class="quote-terms-summary">
      <div class="quote-terms"><h3>TÉRMINOS Y CONDICIONES DEL SERVICIO</h3><ul>${termsText}</ul></div>
      <div class="quote-summary">
        <h3>RESUMEN DE PAGO</h3>
        <div><span>Subtotal Neto:</span><strong>${escapeHtml(currency(totals.net))}</strong></div>
        <div><span>IVA / Impuestos (${escapeHtml(totals.taxRate)}%):</span><strong>${escapeHtml(currency(totals.tax))}</strong></div>
        <div class="quote-advance"><span>Anticipo a Cancelar (${escapeHtml(totals.advanceRate)}%):</span><strong>${escapeHtml(currency(totals.advance))}</strong></div>
        <div><span>Saldo a la Entrega (${escapeHtml(balanceRate)}%):</span><strong>${escapeHtml(currency(totals.balance))}</strong></div>
        <div class="quote-grand-total"><span>TOTAL (INC. IVA):</span><strong>${escapeHtml(currency(totals.gross))} USD</strong></div>
      </div>
    </section>
    <section class="quote-signatures">
      <div><strong>${quoteMarkup(quoteDraft.preparedBy)}</strong><span>${quoteMarkup(quoteDraft.companyName)} / ${quoteMarkup(quoteDraft.preparedTitle)}</span></div>
      <div><strong>Aceptado por el Cliente</strong><span>Firma / Sello de conformidad</span></div>
    </section>
    <footer class="quote-document-footer">${quoteMarkup(quoteDraft.companyName)} — ${quoteMarkup(quoteDraft.companyTagline)}</footer>
  </article>`;
}

function renderQuoteItemEditor(item, index) {
  return `<tr>
    <td><input class="field-control quote-item-input" type="number" min="0.01" step="0.01" aria-label="Cantidad ${index + 1}" data-quote-item-id="${escapeHtml(item.id)}" data-quote-item-field="quantity" value="${escapeHtml(item.quantity)}"></td>
    <td><input class="field-control quote-item-input" type="text" list="quote-item-options" maxlength="240" aria-label="Equipo o servicio ${index + 1}" placeholder="Buscar producto o servicio" data-quote-item-id="${escapeHtml(item.id)}" data-quote-item-field="equipment" value="${escapeHtml(item.equipment)}">
      <input class="field-control quote-item-input quote-item-details" type="text" maxlength="1000" aria-label="Detalle ${index + 1}" placeholder="Detalle del mantenimiento (opcional)" data-quote-item-id="${escapeHtml(item.id)}" data-quote-item-field="details" value="${escapeHtml(item.details)}"></td>
    <td><input class="field-control quote-item-input" type="number" min="0" step="0.01" aria-label="Precio unitario con IVA ${index + 1}" data-quote-item-id="${escapeHtml(item.id)}" data-quote-item-field="unitPrice" value="${escapeHtml(item.unitPrice)}"></td>
    <td><button class="text-button danger" type="button" aria-label="Quitar equipo ${index + 1}" data-action="remove-quote-item" data-quote-item-id="${escapeHtml(item.id)}">Quitar</button></td>
  </tr>`;
}

function renderQuoteBuilder() {
  if (!["admin", "superadmin"].includes(currentRole)) {
    return '<section class="panel"><h1>Acceso restringido</h1><p>El cotizador de proformas está disponible para administración.</p></section>';
  }
  if (!quoteDraft) quoteDraft = createQuoteDraft();
  const bankSettingsMessage = quoteSettingsError
    ? `<div class="quote-settings-status"><p class="quote-settings-message is-error" role="status">${escapeHtml(quoteSettingsError)}</p><button class="text-button" type="button" data-action="refresh-quote-settings">Reintentar carga</button></div>`
    : quoteSettingsLoading
      ? '<p class="quote-settings-message" role="status">Cargando los datos de transferencia privados de Apps Script…</p>'
      : quoteSettingsLoaded
        ? '<p class="quote-settings-message">Configuración cargada desde Apps Script; puedes completar o corregir los campos.</p>'
        : '<div class="quote-settings-status"><p class="quote-settings-message" role="status">Los datos predeterminados se cargan desde las propiedades privadas de Apps Script.</p><button class="text-button" type="button" data-action="refresh-quote-settings">Cargar configuración</button></div>';
  return `<div class="page-heading quote-builder-heading">
    <div><p class="eyebrow">IPE3 · PROFORMAS</p><h1>Cotizador <span class="quote-version">v${QUOTE_BUILDER_VERSION}</span></h1><p>Importa el detalle desde Excel, revisa los datos y genera una proforma lista para guardar como PDF.</p></div>
    <div class="quote-builder-heading-actions">
      <button class="button button-quiet" type="button" data-action="download-quote-template">Plantilla Excel</button>
      <button class="button button-quiet" type="button" data-action="import-quote-excel">Cargar Excel</button>
      <button class="button button-primary" type="button" data-action="print-quote">Generar PDF</button>
    </div>
  </div>
  <p class="quote-local-note">El Excel se procesa en este navegador; no se sube a Google Sheets ni a otro servidor. Para generar el PDF, elige «Guardar como PDF» en el diálogo de impresión.</p>
  <input id="quote-excel-file" type="file" accept=".xlsx,.xls,.xlsm,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel" hidden>
  <input id="quote-qr-file" type="file" accept="image/png,image/jpeg,image/webp" hidden>
  ${quoteItemOptions()}
  <div class="quote-builder-grid">
    <section class="panel quote-editor-panel">
      <div class="panel-heading"><div><h2>Datos de la proforma</h2><p>Los campos pueden corregirse después de importar el Excel.</p></div>
        <button class="text-button" type="button" data-action="new-quote-draft">Nueva</button>
      </div>
      <div class="quote-form-section"><h3>Identificación</h3><div class="form-grid">
        ${quoteTextField("code", "Número de proforma", "text", "maxlength=\"80\" required")}
        ${quoteTextField("date", "Fecha", "date", "required")}
        ${quoteTextField("validityDays", "Validez (días)", "number", "min=\"1\" max=\"365\" step=\"1\"")}
        ${quoteServiceField()}
      </div></div>
      <div class="quote-form-section"><h3>Información del cliente</h3><div class="form-grid">
        ${quoteClientField()}
        ${quoteTextField("clientRuc", "RUC", "text", "maxlength=\"40\"")}
        ${quoteLocationField()}
        ${quoteTextField("project", "Proyecto", "text", "maxlength=\"300\"")}
      </div></div>
      <div class="quote-form-section"><h3>Elaborado por</h3><div class="form-grid">
        ${quoteTextField("preparedBy", "Responsable", "text", "maxlength=\"120\" required")}
        ${quoteTextField("preparedTitle", "Cargo / especialidad", "text", "maxlength=\"180\"")}
        ${quoteTextField("companyName", "Empresa", "text", "maxlength=\"120\"")}
        ${quoteTextField("companyTagline", "Lema empresarial (rota al crear otra proforma)", "text", "maxlength=\"180\"")}
      </div></div>
      <div class="quote-form-section"><h3>Equipos y servicios</h3>
        <div class="quote-items-scroll"><table class="quote-editor-items"><thead><tr><th>Cant.</th><th>Equipo / servicio y detalle</th><th>Precio unitario (IVA incluido)</th><th></th></tr></thead>
        <tbody>${quoteDraft.items.map(renderQuoteItemEditor).join("")}</tbody></table></div>
        <div class="quote-item-actions"><button class="button button-quiet" type="button" data-action="add-quote-item">Agregar equipo / servicio</button>
          <span>El total de cada línea se calcula como cantidad × precio unitario.</span></div>
      </div>
      <div class="quote-form-section"><h3>Impuestos y condiciones</h3><div class="form-grid">
        ${quoteTextField("taxRate", "IVA / impuestos (%)", "number", "min=\"0\" max=\"100\" step=\"0.01\"")}
        ${quoteTextField("advancePercent", "Anticipo (%)", "number", "min=\"0\" max=\"100\" step=\"0.01\"")}
        ${quoteTextareaField("terms", "Términos y condiciones (una condición por línea)", 'rows="5" maxlength="2000"')}
      </div></div>
      <div class="quote-form-section"><h3>Transferencia y depósito (opcional)</h3><div class="form-grid">
        ${bankSettingsMessage}
        ${quoteTextField("bankName", "Banco", "text", "maxlength=\"100\"")}
        ${quoteTextField("bankType", "Tipo de cuenta", "text", "maxlength=\"100\"")}
        ${quoteTextField("bankAccount", "Número de cuenta", "text", "maxlength=\"80\"")}
        ${quoteTextField("bankHolder", "Titular", "text", "maxlength=\"180\"")}
        ${quoteTextField("paymentNote", "Instrucciones de pago", "text", "maxlength=\"250\"")}
      </div>
      <div class="quote-qr-actions"><button class="button button-quiet" type="button" data-action="upload-quote-qr">Cargar QR de pago</button>
        ${quoteDraft.qrImageData ? '<button class="text-button danger" type="button" data-action="remove-quote-qr">Quitar QR</button>' : ""}
        <span>Los datos bancarios y el QR son opcionales; se guardan solo en esta proforma.</span></div>
      </div>
    </section>
    <section class="quote-preview-panel" aria-label="Vista previa de la proforma">
      <div class="quote-preview-heading"><div><h2>Vista previa</h2><p>Formato A4 listo para imprimir o guardar como PDF.</p></div>
        <button class="button button-primary" type="button" data-action="print-quote">Generar PDF</button></div>
      <div id="quote-preview" class="quote-preview">${renderQuoteDocument()}</div>
    </section>
  </div>`;
}

function updateQuotePreview() {
  const preview = document.querySelector("#quote-preview");
  if (preview && quoteDraft) preview.innerHTML = renderQuoteDocument();
}

async function loadQuoteExcelLibrary() {
  if (window.XLSX) return window.XLSX;
  if (!quoteExcelLibraryPromise) {
    quoteExcelLibraryPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = QUOTE_EXCEL_URL;
      script.integrity = QUOTE_EXCEL_INTEGRITY;
      script.crossOrigin = "anonymous";
      script.onload = () => {
        if (window.XLSX) resolve(window.XLSX);
        else reject(new Error("La biblioteca de Excel cargó sin inicializarse."));
      };
      script.onerror = () => {
        quoteExcelLibraryPromise = null;
        reject(new Error("No se pudo cargar el lector de Excel. Revisa la conexión e inténtalo otra vez."));
      };
      document.head.appendChild(script);
    });
  }
  return quoteExcelLibraryPromise;
}

function extractQuoteMetadataPairs(rows, metadata) {
  rows.forEach((row) => {
    for (let index = 0; index < row.length - 1; index += 1) {
      const field = quoteMetadataField(row[index]);
      if (!field) continue;
      const value = row.slice(index + 1).find((cell) => String(cell ?? "").trim());
      if (value && !quoteMetadataField(value)) metadata[field] = value;
    }
  });
}

function applyQuoteMetadataColumns(headers, rows, header, metadata) {
  const columns = Object.entries(QUOTE_META_ALIASES).map(([field, aliases]) => ({
    field,
    index: quoteHeaderIndex(headers, aliases),
  })).filter((column) => column.index >= 0 &&
    ![header.nameIndex, header.detailIndex, header.quantityIndex, header.unitPriceIndex, header.totalIndex].includes(column.index));
  rows.slice(header.rowIndex + 1).forEach((row) => {
    columns.forEach(({ field, index }) => {
      const value = row[index];
      if (String(value ?? "").trim()) metadata[field] = value;
    });
  });
}

async function importQuoteExcel(file) {
  if (!["admin", "superadmin"].includes(currentRole)) {
    notify("Solo administración puede cargar archivos al cotizador.", true);
    return;
  }
  if (!file) return;
  if (file.size > QUOTE_MAX_EXCEL_BYTES) {
    notify("El archivo supera el límite de 10 MB.", true);
    return;
  }

  try {
    notify("Leyendo el archivo Excel en este navegador...");
    const xlsx = await loadQuoteExcelLibrary();
    const workbook = xlsx.read(await file.arrayBuffer(), {
      type: "array",
      cellDates: true,
      sheetRows: 1000,
    });
    const metadata = {};
    let bestImport = null;

    workbook.SheetNames.forEach((sheetName) => {
      const rows = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName], {
        header: 1,
        defval: "",
        raw: false,
        blankrows: false,
      });
      const header = findQuoteTableHeader(rows);
      extractQuoteMetadataPairs(header ? rows.slice(0, header.rowIndex) : rows, metadata);
      if (!header) return;
      applyQuoteMetadataColumns(rows[header.rowIndex], rows, header, metadata);
      const items = rows.slice(header.rowIndex + 1).map((row) => {
        const equipment = String(row[header.nameIndex] ?? "").trim();
        const details = header.detailIndex >= 0 ? String(row[header.detailIndex] ?? "").trim() : "";
        const quantityValue = header.quantityIndex >= 0 ? parseQuoteNumber(row[header.quantityIndex]) : 1;
        const quantity = quantityValue == null ? 1 : quantityValue;
        const lineTotal = header.totalIndex >= 0 ? parseQuoteNumber(row[header.totalIndex]) : null;
        let unitPrice = header.unitPriceIndex >= 0 ? parseQuoteNumber(row[header.unitPriceIndex]) : null;
        if (unitPrice == null && lineTotal != null && quantity > 0) unitPrice = lineTotal / quantity;
        if (!equipment && !details) return null;
        return {
          ...newQuoteItem(),
          quantity: String(quantity),
          equipment: equipment || details,
          details: equipment ? details : "",
          unitPrice: unitPrice == null ? "" : String(unitPrice),
        };
      }).filter((item) => item && Number(item.quantity) > 0);
      if (!items.length) return;
      if (!bestImport || items.length > bestImport.items.length) {
        bestImport = { items, sheetName };
      }
    });

    if (!bestImport) {
      throw new Error("No encontré filas de cotización. Usa la hoja Detalle de la plantilla con columnas Cantidad, Equipo/Servicio y Precio unitario.");
    }
    if (bestImport.items.length > QUOTE_MAX_ITEMS) {
      throw new Error(`El archivo tiene más de ${QUOTE_MAX_ITEMS} filas de equipos; divídelo en varias proformas.`);
    }

    Object.entries(metadata).forEach(([field, value]) => {
      const normalizedValue = quoteNumberFieldValue(field, value);
      if (normalizedValue) quoteDraft[field] = normalizedValue;
    });
    if (!quoteDraft.termsCustomized) quoteDraft.terms = quoteDefaultTerms(quoteDraft.advancePercent);
    quoteDraft.items = bestImport.items;
    render();
    notify(`Importé ${bestImport.items.length} filas desde la hoja «${bestImport.sheetName}». Revisa los datos antes de generar el PDF.`);
  } catch (error) {
    notify(`No se pudo importar el Excel: ${error.message}`, true);
  }
}

async function downloadQuoteExcelTemplate() {
  if (!["admin", "superadmin"].includes(currentRole)) return;
  try {
    const xlsx = await loadQuoteExcelLibrary();
    const workbook = xlsx.utils.book_new();
    const metadata = [
      ["Campo", "Valor"],
      ["Atención", ""],
      ["RUC", ""],
      ["Ubicación", ""],
      ["Proyecto", ""],
      ["Servicio", ""],
      ["Fecha", ""],
      ["Validez (días)", 15],
      ["Elaborado por", ""],
      ["Especialidad", ""],
      ["Banco", ""],
      ["Tipo de cuenta", ""],
      ["Número de cuenta", ""],
      ["Titular", ""],
      ["Instrucciones de pago", ""],
      ["IVA (%)", 15],
      ["Anticipo (%)", 75],
    ];
    const items = [
      ["Cantidad", "Equipo / Servicio", "Detalle del mantenimiento", "Precio unitario (IVA incluido)"],
      ["", "", "", ""],
    ];
    xlsx.utils.book_append_sheet(workbook, xlsx.utils.aoa_to_sheet(metadata), "Datos");
    xlsx.utils.book_append_sheet(workbook, xlsx.utils.aoa_to_sheet(items), "Detalle");
    xlsx.writeFile(workbook, "Plantilla_Cotizador_IPE3.xlsx");
    notify("Descargué la plantilla Excel del cotizador.");
  } catch (error) {
    notify(`No se pudo crear la plantilla Excel: ${error.message}`, true);
  }
}

async function loadQuoteQrImage(file) {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
    throw new Error("El QR debe ser una imagen PNG, JPG o WebP.");
  }
  if (file.size > 2 * 1024 * 1024) throw new Error("La imagen QR no puede superar 2 MB.");
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("No se pudo leer la imagen QR."));
    reader.readAsDataURL(file);
  });
  quoteDraft.qrImageData = dataUrl;
  updateQuotePreview();
}

function printQuoteAsPdf() {
  if (!["admin", "superadmin"].includes(currentRole)) {
    notify("Solo administración puede generar proformas.", true);
    return;
  }
  if (!quoteDraft.clientAttention.trim() || !quoteDraft.preparedBy.trim() || !quoteDraft.service.trim()) {
    notify("Completa cliente, responsable y servicio antes de generar la proforma.", true);
    return;
  }
  const items = quoteDraft.items.filter((item) => quoteItemName(item));
  if (!items.length || items.some((item) =>
    (parseQuoteNumber(item.quantity) || 0) <= 0 ||
    (parseQuoteNumber(item.unitPrice) ?? -1) < 0
  ) || quoteTotals().gross <= 0) {
    notify("Agrega al menos un equipo o servicio con cantidad y precio válidos.", true);
    return;
  }
  const taxRate = parseQuoteNumber(quoteDraft.taxRate);
  const advancePercent = parseQuoteNumber(quoteDraft.advancePercent);
  if (taxRate == null || taxRate < 0 || taxRate > 100 || advancePercent == null || advancePercent < 0 || advancePercent > 100) {
    notify("Revisa que IVA y anticipo estén entre 0 y 100%.", true);
    return;
  }

  const printRoot = document.querySelector("#quote-print-root");
  printRoot.innerHTML = renderQuoteDocument();
  printRoot.hidden = false;
  printRoot.setAttribute("aria-hidden", "false");
  document.body.classList.add("printing-quote");
  const cleanup = () => {
    printRoot.hidden = true;
    printRoot.innerHTML = "";
    printRoot.setAttribute("aria-hidden", "true");
    document.body.classList.remove("printing-quote");
  };
  window.addEventListener("afterprint", cleanup, { once: true });
  try {
    window.print();
  } finally {
    cleanup();
  }
}

function calendarDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function calendarMonthValue(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function renderCalendar() {
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  const firstOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const monthLabel = new Intl.DateTimeFormat("es-EC", {
    month: "long",
    year: "numeric",
    timeZone: "America/Guayaquil"
  }).format(new Date(year, month, 15, 12));
  const eventsByDate = new Map();
  for (const event of calendarEvents) {
    const events = eventsByDate.get(event.date) || [];
    events.push(event);
    eventsByDate.set(event.date, events);
  }
  const cells = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(year, month, index - firstOffset + 1, 12);
    const dateValue = calendarDateValue(date);
    const dayEvents = eventsByDate.get(dateValue) || [];
    const inMonth = date.getMonth() === month;
    return `<div class="calendar-day ${inMonth ? "" : "is-outside-month"} ${dateValue === ecuadorToday() ? "is-today" : ""}">
      <button class="calendar-day-number" data-action="add-calendar-event" data-date="${dateValue}" type="button" aria-label="Agregar cita el ${dateValue}">${date.getDate()}</button>
      <div class="calendar-event-list">${dayEvents.slice(0, 3).map((event) => {
        const label = `<time>${escapeHtml(event.allDay ? "Todo el día" : event.startTime)}</time><span>${escapeHtml(event.title)}</span>`;
        return event.managed
          ? `<button class="calendar-event-chip" data-action="edit-calendar-event" data-id="${escapeHtml(event.id)}" type="button" title="${escapeHtml([event.title, event.client].filter(Boolean).join(" · "))}">${label}</button>`
          : `<div class="calendar-event-chip is-readonly" title="${escapeHtml([event.title, event.client].filter(Boolean).join(" · "))}">${label}</div>`;
      }).join("")}${dayEvents.length > 3 ? `<span class="calendar-more">+${dayEvents.length - 3} más</span>` : ""}</div>
      ${dayEvents.length ? `<span class="calendar-event-marker" aria-label="${dayEvents.length} citas">${dayEvents.length}</span>` : ""}
    </div>`;
  }).join("");
  const mobileAgenda = [...calendarEvents]
    .sort((a, b) => `${a.date} ${a.allDay ? "00:00" : a.startTime || ""}`.localeCompare(`${b.date} ${b.allDay ? "00:00" : b.startTime || ""}`))
    .map((event) => {
      const time = event.allDay ? "Todo el día" : [event.startTime, event.endTime].filter(Boolean).join("–");
      const details = [dateLabel(event.date), time, event.client].filter(Boolean).join(" · ");
      const content = `<span class="calendar-mobile-event-copy"><strong>${escapeHtml(event.title)}</strong><small>${escapeHtml(details)}</small></span><span class="calendar-mobile-event-action">${event.managed ? "Editar" : "Cita"}</span>`;
      return event.managed
        ? `<button class="calendar-mobile-event" data-action="edit-calendar-event" data-id="${escapeHtml(event.id)}" type="button">${content}</button>`
        : `<article class="calendar-mobile-event">${content}</article>`;
    }).join("");
  return `
    <div class="page-heading">
      <div><p class="eyebrow">AGENDA COMPARTIDA · IPE3</p><h1>Calendario</h1><p>Citas sincronizadas con el calendario compartido de IPE3.</p></div>
      <button class="button button-primary" data-action="new-calendar-event" type="button"><span aria-hidden="true">+</span> Nueva cita</button>
    </div>
    <section class="calendar-panel">
      <div class="calendar-toolbar">
        <div class="calendar-month-navigation">
          <button class="icon-button" data-action="calendar-previous" type="button" aria-label="Mes anterior">‹</button>
          <h2>${escapeHtml(monthLabel)}</h2>
          <button class="icon-button" data-action="calendar-next" type="button" aria-label="Mes siguiente">›</button>
          <button class="button button-quiet" data-action="calendar-today" type="button">Hoy</button>
        </div>
        <span class="record-count">${calendarEvents.length} cita(s)</span>
      </div>
      ${calendarLoading ? '<p class="calendar-notice">Cargando calendario compartido...</p>' : ""}
      ${calendarError ? `<p class="calendar-notice is-error">${escapeHtml(calendarError)}</p>` : ""}
      <div class="calendar-grid" role="grid" aria-label="Calendario mensual">
        ${["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((day) => `<div class="calendar-weekday" role="columnheader">${day}</div>`).join("")}
        ${cells}
      </div>
      ${calendarEvents.length ? `<section class="calendar-mobile-agenda" aria-label="Citas del mes">
        <div class="calendar-mobile-agenda-heading"><h3>Citas del mes</h3><span>${calendarEvents.length}</span></div>
        ${mobileAgenda}
      </section>` : ""}
    </section>
  `;
}

async function loadCalendarEvents() {
  const requestSequence = ++calendarRequestSequence;
  const requestedMonth = calendarMonthValue(calendarMonth);
  calendarLoading = true;
  calendarError = "";
  if (activeView === "calendar") render();
  try {
    const result = await managementRequest("calendarList", { month: requestedMonth });
    if (!Array.isArray(result.events)) throw new Error("Apps Script devolvió una lista de citas inválida.");
    if (requestSequence === calendarRequestSequence) calendarEvents = result.events;
  } catch (error) {
    if (requestSequence === calendarRequestSequence) {
      calendarEvents = [];
      calendarError = error.message || "No se pudo cargar Google Calendar.";
    }
  } finally {
    if (requestSequence === calendarRequestSequence) {
      calendarLoading = false;
      if (activeView === "calendar") render();
    }
  }
}

function openCalendarEventDialog(event = null, date = "") {
  editingCalendarEventId = event?.id || "";
  const form = document.querySelector("#calendar-event-form");
  const clientSelect = document.querySelector("#calendar-event-client");
  const clients = [...data.clients].sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "es"));
  clientSelect.innerHTML = `<option value="">Sin cliente</option>${clients.map((client) => `<option value="${escapeHtml(client.name)}">${escapeHtml(client.name)}</option>`).join("")}`;
  if (event?.client && !clients.some((client) => client.name === event.client)) {
    clientSelect.insertAdjacentHTML("beforeend", `<option value="${escapeHtml(event.client)}">${escapeHtml(event.client)}</option>`);
  }
  document.querySelector("#calendar-event-title").textContent = event ? "Editar cita" : "Nueva cita";
  form.elements.namedItem("title").value = event?.title || "";
  form.elements.namedItem("client").value = event?.client || "";
  form.elements.namedItem("assigneeEmail").value = event?.assigneeEmail || "";
  form.elements.namedItem("date").value = event?.date || date || ecuadorToday();
  form.elements.namedItem("startTime").value = event?.startTime || "09:00";
  form.elements.namedItem("endTime").value = event?.endTime || "10:00";
  form.elements.namedItem("location").value = event?.location || "";
  form.elements.namedItem("description").value = event?.description || "";
  document.querySelector("#delete-calendar-event").hidden = !event;
  document.querySelector("#calendar-event-overlay").hidden = false;
  document.body.style.overflow = "hidden";
  form.elements.namedItem("title").focus();
}

function closeCalendarEventDialog() {
  document.querySelector("#calendar-event-overlay").hidden = true;
  document.body.style.overflow = "";
  document.querySelector("#calendar-event-form").reset();
  editingCalendarEventId = "";
}

async function saveCalendarEvent(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const values = Object.fromEntries(new FormData(form).entries());
  if (values.endTime <= values.startTime) {
    notify("La hora de fin debe ser posterior a la hora de inicio.", true);
    return;
  }
  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  try {
    const result = await managementRequest("calendarUpsert", {
      event: { ...values, id: editingCalendarEventId }
    });
    const [year, month] = values.date.split("-").map(Number);
    calendarMonth = new Date(year, month - 1, 1);
    closeCalendarEventDialog();
    await loadCalendarEvents();
    const deliveryWarning = Array.isArray(result.notificationErrors) && result.notificationErrors.length
      ? `No se pudieron completar todas las notificaciones: ${result.notificationErrors.join(" ")}`
      : "";
    if (calendarError || deliveryWarning) {
      notify(`Cita guardada. ${[calendarError && `No se pudo actualizar la vista: ${calendarError}`, deliveryWarning].filter(Boolean).join(" ")}`, true);
    } else notify("Cita sincronizada con el calendario compartido de IPE3.");
  } catch (error) {
    notify(`No se pudo guardar la cita: ${error.message}`, true);
  } finally {
    submitButton.disabled = false;
  }
}

async function deleteCalendarEvent() {
  if (!editingCalendarEventId || !window.confirm("¿Eliminar esta cita del calendario compartido?")) return;
  const button = document.querySelector("#delete-calendar-event");
  button.disabled = true;
  try {
    const result = await managementRequest("calendarDelete", { id: editingCalendarEventId });
    closeCalendarEventDialog();
    await loadCalendarEvents();
    const deliveryWarning = Array.isArray(result.notificationErrors) && result.notificationErrors.length
      ? `No se pudieron completar todas las notificaciones: ${result.notificationErrors.join(" ")}`
      : "";
    if (calendarError || deliveryWarning) {
      notify(`Cita eliminada. ${[calendarError && `No se pudo actualizar la vista: ${calendarError}`, deliveryWarning].filter(Boolean).join(" ")}`, true);
    } else notify("Cita eliminada del calendario compartido.");
  } catch (error) {
    notify(`No se pudo eliminar la cita: ${error.message}`, true);
  } finally {
    button.disabled = false;
  }
}

function normalizeContactValue(value) {
  return String(value || "").trim().toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function completedWorkCountForClient(client) {
  const clientName = normalizeContactValue(client.name);
  if (!clientName) return 0;
  return data.projects.filter((project) =>
    project.status === "Completado" && normalizeContactValue(project.client) === clientName
  ).length;
}

function normalizeRegistrationDate(value) {
  const dateValue = String(value || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) return "";
  const date = new Date(`${dateValue}T00:00:00Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dateValue ? "" : dateValue;
}

function matchesClientFilters(record) {
  if (clientStatusFilter && record.status !== clientStatusFilter) return false;
  const businessType = String(record.businessType || "").trim();
  if (clientBusinessTypeFilter === "__unclassified" && businessType) return false;
  if (clientBusinessTypeFilter && clientBusinessTypeFilter !== "__unclassified" &&
      normalizeContactValue(businessType) !== normalizeContactValue(clientBusinessTypeFilter)) return false;
  const date = normalizeRegistrationDate(record.registrationDate);
  if (clientDateFromFilter && (!date || date < clientDateFromFilter)) return false;
  if (clientDateToFilter && (!date || date > clientDateToFilter)) return false;
  return true;
}

function planProformaContactUpdates(suggestions) {
  const updates = [];
  let reviewCount = 0;
  for (const suggestion of suggestions) {
    const exactMatches = data.clients.filter((record) => record.sourcePath === suggestion.sourcePath);
    const folderMatches = exactMatches.length
      ? exactMatches
      : data.clients.filter((record) => normalizeContactValue(record.name) === normalizeContactValue(suggestion.folder));
    if (folderMatches.length !== 1) {
      reviewCount += 1;
      continue;
    }

    const record = folderMatches[0];
    const nextRecord = { ...record };
    const changedFields = [];
    for (const [field, values] of [["phone", suggestion.phones], ["email", suggestion.emails]]) {
      if (!values.length) continue;
      if (values.length !== 1) {
        reviewCount += 1;
        continue;
      }
      if (String(record[field] || "").trim()) {
        if (normalizeContactValue(record[field]) !== normalizeContactValue(values[0])) reviewCount += 1;
        continue;
      }
      nextRecord[field] = values[0];
      changedFields.push(field);
    }
    const proformaDates = [...new Set((suggestion.dates || []).map(normalizeRegistrationDate).filter(Boolean))].sort();
    const oldestProformaDate = proformaDates[0] || "";
    const currentRegistrationDate = normalizeRegistrationDate(record.registrationDate);
    if (oldestProformaDate && (!currentRegistrationDate || oldestProformaDate < currentRegistrationDate)) {
      nextRecord.registrationDate = oldestProformaDate;
      changedFields.push("registrationDate");
    }
    if (changedFields.length) updates.push({ record: nextRecord, fields: changedFields });
  }
  return { updates, reviewCount };
}

async function importProformaContacts() {
  const button = content.querySelector('[data-action="import-proforma-contacts"]');
  if (button) button.disabled = true;
  try {
    const response = await fetch("/api/proforma-contacts", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || `El servidor local respondió ${response.status}.`);
    if (!Array.isArray(result.contacts)) throw new Error("La respuesta local de proformas tiene un formato inesperado.");

    const { updates, reviewCount } = planProformaContactUpdates(result.contacts);
    const warningCount = Array.isArray(result.warnings) ? result.warnings.length : 0;
    if (!updates.length) {
      const message = reviewCount
        ? `No se actualizó ningún cliente. ${reviewCount} dato(s) requieren revisión manual; no se sobrescribió información.`
        : "No se encontraron fechas o contactos nuevos para actualizar.";
      notify(`${message}${warningCount ? ` No se pudieron leer ${warningCount} proforma(s).` : ""}`, Boolean(reviewCount || warningCount));
      return;
    }
    const phoneCount = updates.filter((item) => item.fields.includes("phone")).length;
    const emailCount = updates.filter((item) => item.fields.includes("email")).length;
    const dateCount = updates.filter((item) => item.fields.includes("registrationDate")).length;
    const approved = window.confirm(
      `Se actualizarán ${updates.length} cliente(s): ${phoneCount} teléfono(s), ${emailCount} correo(s) y ${dateCount} fecha(s) de registro con la proforma más antigua. ` +
      `${reviewCount} dato(s) diferentes, ambiguos o sin cliente vinculado se dejarán para revisión. ` +
      `${warningCount} proforma(s) no se pudieron leer. ` +
      "No se suben los documentos. ¿Continuar?"
    );
    if (!approved) return;

    let saved = 0;
    let failure = "";
    for (const item of updates) {
      try {
        await managementRequest("upsert", { module: "clients", record: item.record });
        saved += 1;
      } catch (error) {
        failure = error.message || "No se pudo guardar un contacto.";
        break;
      }
    }
    if (saved) {
      try {
        const refreshed = await managementRequest("bootstrap");
        data = normalizeRemoteData(refreshed.records);
        render(document.querySelector("#record-search")?.value || "");
      } catch (error) {
        notify(`Se guardaron ${saved} clientes, pero no se pudo actualizar la vista: ${error.message}`, true);
        return;
      }
    }
    if (failure) {
      notify(`Se guardaron ${saved} de ${updates.length} clientes. Error: ${failure}`, true);
    } else {
      notify(`Clientes actualizados: ${saved}. Fechas de registro añadidas o corregidas: ${dateCount}. ${reviewCount} dato(s) quedaron para revisión.${warningCount ? ` No se pudieron leer ${warningCount} proforma(s).` : ""}`, Boolean(reviewCount || warningCount));
    }
  } catch (error) {
    notify(`No se pudieron leer o guardar los contactos de las proformas: ${error.message}`, true);
  } finally {
    const currentButton = content.querySelector('[data-action="import-proforma-contacts"]');
    if (currentButton) currentButton.disabled = false;
  }
}

async function syncGoogleContacts() {
  const button = content.querySelector('[data-action="sync-google-contacts"]');
  const originalButtonText = button?.textContent || "Sincronizar agenda IPE3";
  if (button) button.disabled = true;
  if (button) button.textContent = "Revisando agenda...";
  try {
    const preview = await managementRequest("googleContactsPreview");
    const approved = window.confirm(
      `Cuenta de Google Contacts de Apps Script: ${preview.accountEmail}. ` +
      `Se importarán ${preview.imports} contacto(s) a Clientes y se crearán ${preview.creates} contacto(s) en Google. ` +
      `Se actualizarán ${preview.updatesGoogle} en Google y ${preview.updatesClients} en NUKLEO. ` +
      `${preview.conflicts.length} conflicto(s) y ${preview.staleLinks} vínculo(s) antiguo(s) requieren revisión. ` +
      "No se eliminarán contactos. ¿Continuar?"
    );
    if (!approved) return;

    if (button) button.textContent = "Sincronizando...";
    const result = await managementRequest("googleContactsSync", { accountEmail: preview.accountEmail });
    try {
      const refreshed = await managementRequest("bootstrap");
      data = normalizeRemoteData(refreshed.records);
      render(document.querySelector("#record-search")?.value || "");
    } catch (error) {
      notify(`La sincronización terminó, pero no se pudo actualizar la vista: ${error.message}`, true);
      return;
    }

    const conflictDetails = (result.conflicts || []).slice(0, 3)
      .map((item) => `${item.clientName}: ${item.fields.join(", ")}`)
      .join("; ");
    const errorDetails = (result.errors || []).slice(0, 2).join("; ");
    const message = [
      `Google Contacts: ${result.imported} importado(s), ${result.createdGoogle} creado(s), ${result.updatedClients} cliente(s) y ${result.updatedGoogle} contacto(s) actualizados.`,
      `${result.conflictCount} conflicto(s), ${result.staleLinks} vínculo(s) antiguo(s), ${result.errors.length} error(es).`,
      conflictDetails,
      errorDetails,
    ].filter(Boolean).join(" ");
    notify(message, Boolean(result.conflictCount || result.staleLinks || result.errors.length));
  } catch (error) {
    notify(`No se pudo sincronizar Google Contacts: ${error.message}`, true);
  } finally {
    const currentButton = content.querySelector('[data-action="sync-google-contacts"]');
    if (currentButton) {
      currentButton.disabled = false;
      currentButton.textContent = originalButtonText;
    }
  }
}

function planProductCatalogImport(sourceProducts, duplicatePriceConflicts = []) {
  const existingByCode = new Map(
    data.products
      .filter((record) => record.code)
      .map((record) => [normalizeContactValue(record.code), record])
  );
  const conflictingCodes = new Set(
    duplicatePriceConflicts
      .map((conflict) => normalizeContactValue(conflict.code))
      .filter(Boolean)
  );
  const planned = [];
  let reviewCount = 0;
  let existingCount = 0;
  for (const product of sourceProducts) {
    if (isManuallyVerifiedProduct(product)) {
      existingCount += 1;
      continue;
    }
    const code = String(product.code || "").trim();
    const distributorPrice = Number(product.distributorPrice);
    if (
      !code ||
      !Number.isFinite(distributorPrice) ||
      distributorPrice <= 0 ||
      product.reviewRequired ||
      conflictingCodes.has(normalizeContactValue(code))
    ) {
      reviewCount += 1;
      continue;
    }
    const existing = existingByCode.get(normalizeContactValue(code));
    if (existing) {
      if (Number(existing.distributorPrice) !== distributorPrice) reviewCount += 1;
      else existingCount += 1;
      continue;
    }
    planned.push({
      id: product.id,
      code,
      name: product.name,
      category: product.category,
      distributorPrice,
      salePrice: Math.round(distributorPrice * 1.3 * 100) / 100,
      sourcePath: product.sourcePath,
      notes: "Precio antes de IVA; venta calculada con 30% sobre el costo distribuidor."
    });
    existingByCode.set(normalizeContactValue(code), planned[planned.length - 1]);
  }
  return { planned, reviewCount, existingCount };
}

function isManuallyVerifiedProduct(product) {
  return data.products.some((record) =>
    record.id === product.id && /precio verificado manualmente/i.test(String(record.notes || ""))
  );
}

function productSourceUrl(sourcePath) {
  const value = String(sourcePath || "");
  const page = value.match(/#p(\d+)$/)?.[1];
  const path = value.replace(/#p\d+$/, "");
  if (!path.startsWith("PRECIOS DISTRIBUIDORES/") || !/\.(?:pdf|jpe?g|png)$/i.test(path)) return "";
  return `/api/product-source?path=${encodeURIComponent(path)}${page ? `#page=${page}` : ""}`;
}

function isLocalCatalogRuntime() {
  return ["localhost", "127.0.0.1"].includes(location.hostname);
}

function renderProductOverview() {
  const plan = localProductCatalog
    ? planProductCatalogImport(localProductCatalog.products, localProductCatalog.duplicatePriceConflicts || [])
    : null;
  const localCount = localProductCatalog
    ? localProductCatalog.products.length
    : localProductCatalogLoading ? "…" : "—";
  const issue = localProductCatalogError
    ? `<p class="product-catalog-alert" role="status">${escapeHtml(localProductCatalogError)}</p>`
    : !isLocalCatalogRuntime()
      ? '<p class="product-catalog-alert" role="status">La lectura OCR y las fichas fuente están disponibles únicamente en la computadora que tiene los archivos.</p>'
      : "";

  return `
    <section class="product-overview stats-grid" aria-label="Estado del catálogo de productos">
      <article class="stat-card"><div class="stat-top"><span>En Google Sheets</span><span class="stat-icon">▣</span></div><strong class="stat-value">${data.products.length}</strong><span class="stat-hint">Productos aprobados y compartidos</span></article>
      <article class="stat-card"><div class="stat-top"><span>Detectados localmente</span><span class="stat-icon">⌕</span></div><strong class="stat-value">${localCount}</strong><span class="stat-hint">Fichas Tecnoglobal leídas en esta computadora</span></article>
      <article class="stat-card"><div class="stat-top"><span>Listos para importar</span><span class="stat-icon">✓</span></div><strong class="stat-value">${plan ? plan.planned.length : "—"}</strong><span class="stat-hint">Código y precio de alta confianza</span></article>
      <article class="stat-card"><div class="stat-top"><span>Revisión manual</span><span class="stat-icon">!</span></div><strong class="stat-value">${plan ? plan.reviewCount : "—"}</strong><span class="stat-hint">${localProductCatalog?.duplicatePriceConflicts.length ?? 0} códigos con precios discrepantes</span></article>
    </section>
    ${issue}`;
}

function needsProductReview(product, conflictCodes, existingByCode) {
  const code = normalizeContactValue(product.code);
  const price = Number(product.distributorPrice);
  const existing = existingByCode.get(code);
  return product.reviewRequired ||
    !code ||
    !Number.isFinite(price) ||
    price <= 0 ||
    conflictCodes.has(code) ||
    (existing && Number(existing.distributorPrice) !== price);
}

function renderProductReview() {
  if (!productReviewState) return "";

  const conflictByCode = new Map(
    productReviewState.duplicatePriceConflicts
      .map((conflict) => [normalizeContactValue(conflict.code), conflict])
  );
  const conflictCodes = new Set(conflictByCode.keys());
  const existingByCode = new Map(
    data.products
      .filter((record) => record.code)
      .map((record) => [normalizeContactValue(record.code), record])
  );
  const candidates = productReviewState.products.filter((product) => {
    if (productReviewSelectedId && product.id !== productReviewSelectedId) return false;
    if (isManuallyVerifiedProduct(product)) return false;
    if (!needsProductReview(product, conflictCodes, existingByCode)) return false;
    if (!productReviewQuery.trim()) return true;
    const query = productReviewQuery.trim().toLocaleLowerCase("es");
    return [product.name, product.code, product.category, product.sourcePath, product.ocrText]
      .some((value) => String(value || "").toLocaleLowerCase("es").includes(query));
  });
  const visible = candidates.slice(0, productReviewState.limit);

  return `
    <section class="product-review">
      <div class="product-review-heading">
        <div><p class="eyebrow">VALIDACIÓN LOCAL</p><h2>Revisión de precios OCR</h2>
        <p>${candidates.length} candidato(s) requieren verificación antes de agregarse al catálogo. Los archivos originales permanecen en esta computadora.</p></div>
        <input class="search-input product-review-search" id="product-review-search" type="search" placeholder="Buscar por código, categoría o archivo..." aria-label="Buscar candidatos para revisión" value="${escapeHtml(productReviewQuery)}">
      </div>
      ${productReviewState.warnings.length ? `<p class="product-review-warning">${productReviewState.warnings.length} archivo(s) no pudieron procesarse; no se usarán para importar precios.</p>` : ""}
      <div class="product-review-list">
        ${visible.length ? visible.map((product) => {
          const edits = productReviewState.edits[product.id] || {};
          const code = normalizeContactValue(product.code);
          const conflict = conflictByCode.get(code);
          const existing = existingByCode.get(code);
          const sources = [...new Set([product.sourcePath, ...(conflict?.sources || [])].filter(Boolean))];
          const sourceLinks = sources.map((source) => {
            const href = productSourceUrl(source);
            return href
              ? `<a class="text-button" href="${escapeHtml(href)}" target="_blank" rel="noopener">Abrir ${escapeHtml(source)}</a>`
              : "";
          }).filter(Boolean).join("");
          const duplicateNote = conflict
            ? `Se detectaron precios distintos (${conflict.prices.map((price) => currency(price)).join(" y ")}). Comprueba las fichas antes de aprobar.`
            : existing
              ? `El código ya existe en NUKLEO 360 con costo ${currency(existing.distributorPrice)}; no se agregará un duplicado.`
              : "";
          return `
            <article class="product-review-card" data-review-card data-review-id="${escapeHtml(product.id)}">
              <div class="product-review-card-heading">
                <strong>Precio detectado: ${escapeHtml(currency(product.distributorPrice))}</strong>
                <span class="status-badge" data-status="Por revisar">${escapeHtml(product.ocrConfidence ? `Confianza OCR ${Math.round(product.ocrConfidence * 100)}%` : "Requiere revisión")}</span>
              </div>
              ${duplicateNote ? `<p class="product-review-warning">${escapeHtml(duplicateNote)}</p>` : ""}
              <div class="product-review-fields">
                <label>Nombre<input class="field-control" data-product-field="name" value="${escapeHtml(edits.name ?? product.name)}"></label>
                <label>Código / modelo<input class="field-control" data-product-field="code" value="${escapeHtml(edits.code ?? product.code)}"></label>
                <label>Categoría<input class="field-control" data-product-field="category" value="${escapeHtml(edits.category ?? product.category)}"></label>
                <label>Costo distribuidor (USD)<input class="field-control" data-product-field="distributorPrice" type="number" min="0.01" step="0.01" inputmode="decimal" value="${escapeHtml(edits.distributorPrice ?? product.distributorPrice)}"></label>
              </div>
              <div class="product-review-source">
                <div>${sourceLinks || "<span>Ficha fuente no disponible.</span>"}</div>
                <small>Texto OCR: ${escapeHtml(product.ocrText || "sin lectura adicional")}</small>
              </div>
              <button class="button button-primary" data-action="approve-reviewed-product" type="button">Aprobar e importar · venta ${escapeHtml(currency(Number(edits.distributorPrice ?? product.distributorPrice) * 1.3))} antes de IVA</button>
            </article>`;
        }).join("") : `<p class="product-review-empty">${productReviewQuery ? "No hay candidatos que coincidan con la búsqueda." : "No quedan candidatos pendientes de revisión."}</p>`}
      </div>
      ${candidates.length > visible.length ? `<button class="button button-quiet product-review-more" data-action="product-review-more" type="button">Mostrar 30 más (${visible.length} de ${candidates.length})</button>` : ""}
    </section>`;
}

function renderLocalProductCatalog() {
  if (!localProductCatalog) {
    const message = localProductCatalogLoading
      ? "Cargando los productos detectados en esta computadora…"
      : localProductCatalogError || "El catálogo OCR local está disponible en la computadora que contiene las fichas de precios.";
    return `<section class="local-product-catalog"><p class="product-catalog-alert" role="status">${escapeHtml(message)}</p></section>`;
  }

  const conflictCodes = new Set(
    (localProductCatalog.duplicatePriceConflicts || [])
      .map((conflict) => normalizeContactValue(conflict.code))
      .filter(Boolean)
  );
  const existingByCode = new Map(
    data.products
      .filter((record) => record.code)
      .map((record) => [normalizeContactValue(record.code), record])
  );
  const existingById = new Map(data.products.map((record) => [record.id, record]));
  const query = localProductQuery.trim().toLocaleLowerCase("es");
  const products = localProductCatalog.products.filter((product) => {
    if (!query) return true;
    return [product.name, product.code, product.category, product.sourcePath]
      .some((value) => String(value || "").toLocaleLowerCase("es").includes(query));
  });
  const visible = products.slice(0, localProductLimit);

  return `
    <section class="local-product-catalog">
      <div class="local-product-toolbar">
        <div><h2>Catálogo OCR local</h2><p>${products.length.toLocaleString("es")} de ${localProductCatalog.products.length.toLocaleString("es")} productos encontrados</p></div>
        <input class="search-input local-product-search" id="local-product-search" type="search" placeholder="Buscar nombre, código o categoría..." aria-label="Buscar en el catálogo OCR local" value="${escapeHtml(localProductQuery)}">
      </div>
      <div class="table-wrap">
        <table class="records-table local-product-table">
          <thead><tr><th scope="col">Producto / código</th><th scope="col">Categoría</th><th scope="col">Costo distribuidor</th><th scope="col">Venta antes de IVA</th><th scope="col">Estado</th><th scope="col">Acciones</th></tr></thead>
          <tbody>
            ${visible.length ? visible.map((product) => {
              const code = normalizeContactValue(product.code);
              const existing = existingByCode.get(code) || existingById.get(product.id);
              const review = needsProductReview(product, conflictCodes, existingByCode);
              const status = existing
                ? Number(existing.distributorPrice) === Number(product.distributorPrice) ? "En Sheets" : "Diferencia en Sheets"
                : review ? "Por revisar" : "Listo para importar";
              const sourceUrl = productSourceUrl(product.sourcePath);
              const action = existing
                ? Number(existing.distributorPrice) !== Number(product.distributorPrice)
                  ? `<button class="text-button" data-action="edit" data-id="${escapeHtml(existing.id)}" type="button">Editar</button>`
                  : ""
                : review
                  ? `<button class="text-button" data-action="focus-product-review" data-id="${escapeHtml(product.id)}" type="button">Revisar</button>`
                  : "";
              return `<tr>
                <td class="primary-cell">${escapeHtml(product.name || "Producto sin nombre")}<span class="cell-secondary">${escapeHtml(product.code || "Sin código detectado")}</span></td>
                <td>${escapeHtml(product.category || "—")}</td>
                <td>${escapeHtml(currency(product.distributorPrice))}</td>
                <td>${escapeHtml(currency(Number(product.distributorPrice) * 1.3))}</td>
                <td><span class="status-badge" data-status="${review && !existing ? "Por revisar" : status === "Listo para importar" || status === "En Sheets" ? "Activo" : "En revisión"}">${escapeHtml(status)}</span></td>
                <td><div class="row-actions">${sourceUrl ? `<a class="text-button" href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener">Ficha</a>` : ""}${action}</div></td>
              </tr>`;
            }).join("") : `<tr><td class="table-empty" colspan="6">${query ? "No hay productos que coincidan con la búsqueda." : "El catálogo local no contiene productos."}</td></tr>`}
          </tbody>
        </table>
      </div>
      ${products.length > visible.length ? `<button class="button button-quiet local-product-more" data-action="local-product-more" type="button">Mostrar 50 más (${visible.length} de ${products.length})</button>` : ""}
    </section>`;
}

function renderProductWorkspace() {
  const plan = localProductCatalog
    ? planProductCatalogImport(localProductCatalog.products, localProductCatalog.duplicatePriceConflicts || [])
    : null;
  const localCount = localProductCatalog?.products.length ?? "—";
  const reviewCount = plan ? plan.reviewCount : "—";

  return `
    <section class="product-workspace" aria-label="Catálogo local y revisión">
      <div class="product-catalog-tabs">
        <button class="product-catalog-tab ${productCatalogTab === "local" ? "is-active" : ""}" data-action="show-local-products" type="button" aria-pressed="${productCatalogTab === "local"}">Catálogo local <span>${localCount}</span></button>
        <button class="product-catalog-tab ${productCatalogTab === "review" ? "is-active" : ""}" data-action="show-product-review" type="button" aria-pressed="${productCatalogTab === "review"}"${productReviewState ? "" : " disabled"}>Revisión manual <span>${reviewCount}</span></button>
      </div>
      ${productCatalogTab === "review" ? renderProductReview() : renderLocalProductCatalog()}
    </section>`;
}

async function loadLocalProductCatalog(force = false) {
  if (!isLocalCatalogRuntime() || localProductCatalogLoading || (localProductCatalog && !force)) return;
  localProductCatalogLoading = true;
  localProductCatalogError = "";
  if (activeView === "dashboard" || activeView === "products") render(document.querySelector("#record-search")?.value || "");
  try {
    const response = await fetch("/api/product-catalog", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) {
      const message = response.status === 404
        ? "El servidor local está desactualizado. Reinicia NUKLEO 360 con python3 server.py y vuelve a cargar."
        : result.error || `El servidor local respondió ${response.status}.`;
      throw new Error(message);
    }
    if (!Array.isArray(result.products)) throw new Error("La respuesta del catálogo de productos tiene un formato inesperado.");
    localProductCatalog = {
      ...result,
      duplicatePriceConflicts: Array.isArray(result.duplicatePriceConflicts) ? result.duplicatePriceConflicts : []
    };
    productReviewState = {
      products: localProductCatalog.products,
      duplicatePriceConflicts: localProductCatalog.duplicatePriceConflicts,
      warnings: Array.isArray(result.warnings) ? result.warnings : [],
      limit: 30,
      edits: {}
    };
    productReviewQuery = "";
    localProductCatalogError = "";
  } catch (error) {
    localProductCatalogError = error.message || "No se pudo cargar el catálogo OCR local.";
    if (force) notify(`No se pudo cargar el catálogo local: ${localProductCatalogError}`, true);
  } finally {
    localProductCatalogLoading = false;
    if (activeView === "dashboard" || activeView === "products") render(document.querySelector("#record-search")?.value || "");
  }
}

async function approveReviewedProduct(button) {
  const card = button.closest("[data-review-card]");
  const product = productReviewState?.products.find((item) => item.id === card?.dataset.reviewId);
  if (!product || !card) return;
  const values = Object.fromEntries(
    [...card.querySelectorAll("[data-product-field]")].map((field) => [field.dataset.productField, field.value.trim()])
  );
  const price = Number(values.distributorPrice);
  if (!values.name || !values.category || !Number.isFinite(price) || price <= 0) {
    notify("Completa el nombre, la categoría y un precio distribuidor válido.", true);
    return;
  }
  const code = normalizeContactValue(values.code);
  if (code && data.products.some((record) => normalizeContactValue(record.code) === code)) {
    notify("Ese código ya existe en Productos. Edita el registro existente para evitar duplicados.", true);
    return;
  }
  if (!window.confirm(
    `Confirma que revisaste la ficha original: ${values.name}, costo ${currency(price)}. ` +
    `Se guardará un precio de venta de ${currency(price * 1.3)} antes de IVA. ¿Aprobar?`
  )) return;

  button.disabled = true;
  try {
    const record = {
      id: product.id,
      name: values.name,
      code: values.code,
      category: values.category,
      distributorPrice: price,
      salePrice: Math.round(price * 1.3 * 100) / 100,
      sourcePath: product.sourcePath,
      notes: "Precio verificado manualmente en la ficha original; antes de IVA."
    };
    await managementRequest("importProducts", { products: [record] });
    productReviewState.products = productReviewState.products.filter((item) => item.id !== product.id);
    delete productReviewState.edits[product.id];
    try {
      const refreshed = await managementRequest("bootstrap");
      data = normalizeRemoteData(refreshed.records);
    } catch (error) {
      render(document.querySelector("#record-search")?.value || "");
      notify(`Producto guardado, pero no se pudo actualizar la vista: ${error.message}`, true);
      return;
    }
    render(document.querySelector("#record-search")?.value || "");
    notify("Producto revisado y agregado al catálogo.");
  } catch (error) {
    button.disabled = false;
    notify(`No se pudo guardar el producto revisado: ${error.message}`, true);
  }
}

async function importProductCatalog() {
  const button = content.querySelector('[data-action="import-product-catalog"]');
  if (button) button.disabled = true;
  let importedCount = 0;
  const notificationErrors = [];
  try {
    const response = await fetch("/api/product-catalog", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || `El servidor local respondió ${response.status}.`);
    if (!Array.isArray(result.products)) throw new Error("La respuesta del catálogo de productos tiene un formato inesperado.");

    const conflictCount = Array.isArray(result.duplicatePriceConflicts) ? result.duplicatePriceConflicts.length : 0;
    const { planned, reviewCount, existingCount } = planProductCatalogImport(
      result.products,
      Array.isArray(result.duplicatePriceConflicts) ? result.duplicatePriceConflicts : []
    );
    const warningCount = Array.isArray(result.warnings) ? result.warnings.length : 0;
    if (!planned.length) {
      notify(
        `No hay productos listos para importar. ${existingCount} ya estaban cargados; ${reviewCount} candidato(s) y ${conflictCount} conflicto(s) requieren revisión. ${warningCount} archivo(s) tuvieron errores.`,
        Boolean(reviewCount || conflictCount || warningCount)
      );
      return;
    }
    const approved = window.confirm(
      `Se agregarán ${planned.length} producto(s) con código y precio legibles. ` +
      `${existingCount} ya existen; ${reviewCount} candidato(s) y ${conflictCount} conflicto(s) requieren revisión y no se importarán. ` +
      `El precio de venta será el costo distribuidor × 1,30, antes de IVA. ` +
      `${warningCount} archivo(s) tuvieron errores de lectura. ¿Continuar?`
    );
    if (!approved) return;

    for (let offset = 0; offset < planned.length; offset += 1000) {
      const imported = await managementRequest("importProducts", { products: planned.slice(offset, offset + 1000) });
      importedCount += Number(imported.imported) || 0;
      if (Array.isArray(imported.notificationErrors)) notificationErrors.push(...imported.notificationErrors);
    }
    const refreshed = await managementRequest("bootstrap");
    data = normalizeRemoteData(refreshed.records);
    render(document.querySelector("#record-search")?.value || "");
    const notificationWarning = [...new Set(notificationErrors)].join(" ");
    notify(
      notificationWarning
        ? `Catálogo actualizado: ${importedCount} producto(s). No se pudo avisar a los otros administradores: ${notificationWarning}`
        : `Catálogo actualizado: ${importedCount} producto(s) agregados. Revisa los datos OCR marcados para revisión.`,
      Boolean(notificationWarning)
    );
  } catch (error) {
    if (importedCount) {
      let refreshError = "";
      try {
        const refreshed = await managementRequest("bootstrap");
        data = normalizeRemoteData(refreshed.records);
        render(document.querySelector("#record-search")?.value || "");
      } catch (refreshFailure) {
        refreshError = ` Tampoco se pudo actualizar la vista: ${refreshFailure.message}.`;
      }
      notify(
        `Se guardaron ${importedCount} producto(s), pero el proceso no terminó: ${error.message}.${refreshError}`,
        true
      );
    } else {
      notify(
        `No se pudo importar el catálogo: ${error.message}. Si Apps Script aún no reconoce Productos, publica la versión actualizada de Code.gs.`,
        true
      );
    }
  } finally {
    const currentButton = content.querySelector('[data-action="import-product-catalog"]');
    if (currentButton) currentButton.disabled = false;
  }
}

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes)) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatReadFirstInline(text) {
  const escaped = escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
  return escaped.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\.{1,2}\/[^\s)]+|#[^\s)]+)\)/gi, (match, label, href) => {
    const external = /^https?:\/\//i.test(href);
    return `<a href="${href}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${label}</a>`;
  });
}

function renderReadFirstMarkdown(markdown, prefix) {
  const blocks = [];
  const headings = [];
  const slugCounts = new Map();
  let listTag = "";
  let listItems = [];
  let paragraphLines = [];
  let quoteLines = [];
  let codeLines = null;
  const flushList = () => {
    if (!listTag) return;
    blocks.push(`<${listTag}>${listItems.map((item) => `<li>${formatReadFirstInline(item)}</li>`).join("")}</${listTag}>`);
    listTag = ""; listItems = [];
  };
  const flushParagraph = () => {
    if (!paragraphLines.length) return;
    blocks.push(`<p>${paragraphLines.map(formatReadFirstInline).join(" ")}</p>`);
    paragraphLines = [];
  };
  const flushQuote = () => {
    if (!quoteLines.length) return;
    blocks.push(`<blockquote>${quoteLines.map((line) => `<p>${formatReadFirstInline(line)}</p>`).join("")}</blockquote>`);
    quoteLines = [];
  };
  for (const line of markdown.split(/\r?\n/)) {
    if (codeLines) {
      if (/^\s*```/.test(line)) {
        blocks.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
        codeLines = null;
      } else codeLines.push(line);
      continue;
    }
    const fence = /^\s*```/.exec(line);
    const heading = /^(#{1,6})\s+(.+)$/.exec(line);
    const bullet = /^\s*[-*]\s+(.+)$/.exec(line);
    const ordered = /^\s*\d+[.)]\s+(.+)$/.exec(line);
    const quote = /^\s*>\s?(.*)$/.exec(line);
    if (fence) { flushList(); flushParagraph(); flushQuote(); codeLines = []; }
    else if (!line.trim()) { flushList(); flushParagraph(); flushQuote(); }
    else if (heading) {
      flushList(); flushParagraph(); flushQuote();
      const title = heading[2];
      const base = title.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "seccion";
      const count = (slugCounts.get(base) || 0) + 1;
      slugCounts.set(base, count);
      const id = `${prefix}-${base}${count > 1 ? `-${count}` : ""}`;
      const level = Math.min(4, heading[1].length + 1);
      blocks.push(`<h${level} id="${id}">${formatReadFirstInline(title)}</h${level}>`);
      if (heading[1].length > 1) headings.push({ id, title });
    } else if (quote) { flushList(); flushParagraph(); quoteLines.push(quote[1]); }
    else if (/^\s*(?:---+|\*\*\*+)\s*$/.test(line)) { flushList(); flushParagraph(); flushQuote(); blocks.push("<hr>"); }
    else if (bullet || ordered) {
      flushParagraph(); flushQuote();
      const tag = bullet ? "ul" : "ol";
      if (listTag && listTag !== tag) flushList();
      listTag = tag;
      listItems.push((bullet || ordered)[1]);
    } else { flushList(); flushQuote(); paragraphLines.push(line.trim()); }
  }
  if (codeLines) blocks.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
  flushList(); flushParagraph(); flushQuote();
  const tableOfContents = headings.length
    ? `<nav class="read-first-toc" aria-label="Índice de la guía completa"><strong>Contenido de la guía completa</strong><ol>${headings.map(({ id, title }) => `<li><a href="#${id}">${formatReadFirstInline(title)}</a></li>`).join("")}</ol></nav>`
    : "";
  return { html: blocks.join(""), tableOfContents };
}

function renderReadFirst() {
  const hasManualAccess = ["superadmin", "admin"].includes(currentRole);
  const log = readFirstDocument ? renderReadFirstMarkdown(readFirstDocument, "read-first-log") : null;
  const manual = hasManualAccess && readFirstManual ? renderReadFirstMarkdown(readFirstManual, "read-first-manual") : null;
  const documentContent = readFirstDocumentLoading && !log
    ? '<p role="status">Cargando la bitácora y la documentación completa de NUKLEO 360…</p>'
    : readFirstDocumentError
      ? `<p class="read-first-error" role="alert">${escapeHtml(readFirstDocumentError)}</p>`
      : `${log ? log.html : ""}${manual ? `<section class="read-first-full-manual" aria-labelledby="read-first-manual-title"><h2 id="read-first-manual-title">Manual completo del proyecto</h2><p class="read-first-manual-note">Incluye estado técnico, instrucciones, arquitectura, operación y pendientes. Solo visible para administración y superadministración.</p>${manual.tableOfContents}<div class="read-first-markdown">${manual.html}</div></section>` : hasManualAccess ? '<p role="status">Cargando el manual completo…</p>' : '<aside class="read-first-restricted"><strong>Documentación técnica completa</strong><p>El manual de infraestructura y administración está disponible en esta pestaña para los perfiles de administración y superadministración.</p></aside>'}`;
  return `
    <div class="page-heading"><div><p class="eyebrow">BITÁCORA Y DOCUMENTACIÓN</p><h1>Léeme primero</h1><p>Registro de cambios, estado confirmado, guía de uso y pendientes de NUKLEO 360.</p></div></div>
    <section class="read-first-panel" aria-label="Bitácora de NUKLEO 360">
      <div class="read-first-document" aria-live="polite">${documentContent}</div>
      <div class="read-first-actions">
        <p role="status">${readFirstDocumentLoading ? "Actualizando la bitácora y el manual…" : readFirstDocumentError ? "No se pudo actualizar la documentación." : "Contenido leído del servidor de la aplicación."}</p>
        <button class="button button-quiet" data-action="refresh-read-first" type="button"${readFirstDocumentLoading ? " disabled" : ""}>Actualizar este documento</button>
        <button class="button button-quiet" data-action="copy-read-first" type="button"${readFirstDocumentLoading ? " disabled" : ""}>Copiar bitácora</button>
      </div>
    </section>`;
}

async function loadReadFirstDocument(force = false) {
  if (readFirstDocumentLoading || (readFirstDocument && readFirstManual && !force)) return;
  readFirstDocumentLoading = true;
  readFirstDocumentError = "";
  try {
    const cache = force ? "reload" : "no-cache";
    const [logResponse, manualResponse] = await Promise.all([
      fetch("./LEEME_PRIMERO.md", { cache }),
      fetch("./README.md", { cache }),
    ]);
    if (!logResponse.ok) throw new Error(`La bitácora respondió ${logResponse.status}.`);
    if (!manualResponse.ok) throw new Error(`El manual completo respondió ${manualResponse.status}.`);
    const [log, manual] = await Promise.all([logResponse.text(), manualResponse.text()]);
    if (!log.trim() || !manual.trim()) throw new Error("La bitácora o el manual están vacíos.");
    readFirstDocument = log;
    readFirstManual = manual;
  } catch (error) {
    readFirstDocumentError = `No se pudo cargar toda la documentación: ${error.message}`;
  } finally {
    readFirstDocumentLoading = false;
    if (activeView === "read-first") render();
  }
}

function renderDocuments() {
  if (companyCatalogError) {
    return `
      <div class="page-heading"><div><p class="eyebrow">ARCHIVO LOCAL</p><h1>Documentos</h1><p>El catálogo lee los nombres y tamaños de los archivos originales, sin copiarlos ni modificarlos.</p></div></div>
      <section class="error-screen"><h2>No se pudo leer la carpeta IPE3</h2><p>${escapeHtml(companyCatalogError)}</p><p>Inicia NUKLEO 360 con <code>python3 server.py</code> desde su carpeta de instalación.</p></section>`;
  }
  if (!companyCatalog) {
    return `<div class="page-heading"><div><p class="eyebrow">ARCHIVO LOCAL</p><h1>Documentos</h1><p>Conectando con la carpeta de la empresa...</p></div></div>`;
  }

  const query = documentQuery.trim().toLocaleLowerCase("es");
  const documents = companyCatalog.documents.filter((item) => {
    const matchesQuery = !query || `${item.name} ${item.folder} ${item.section} ${item.extension}`.toLocaleLowerCase("es").includes(query);
    return matchesQuery && (!documentSection || item.section === documentSection);
  });
  const visibleDocuments = documents.slice(0, documentLimit);
  const importedClients = data.clients.filter((record) => record.sourcePath).length;
  const importedProjects = data.projects.filter((record) => record.sourcePath).length;
  const sections = companyCatalog.sections.map((section) => `<option value="${escapeHtml(section.name)}" ${documentSection === section.name ? "selected" : ""}>${escapeHtml(section.name)} (${section.count})</option>`).join("");

  return `
    <div class="page-heading">
      <div><p class="eyebrow">ARCHIVO LOCAL</p><h1>Documentos de IPE3</h1><p>Consulta los archivos de la carpeta original y ubica propuestas, informes y material técnico.</p></div>
    </div>
    <div class="privacy-banner"><span class="privacy-icon" aria-hidden="true">◇</span><div><strong>Solo lectura en esta computadora.</strong> Los archivos permanecen en su carpeta original. No se listan ni sirven elementos de <code>CREDENCIALES</code> ni documentos cuyo nombre indica claves o códigos de acceso.</div></div>
    <section class="document-stats" aria-label="Resumen de documentos">
      <article class="stat-card"><div class="stat-top"><span>Archivos disponibles</span><span class="stat-icon">▣</span></div><strong class="stat-value">${companyCatalog.documentCount}</strong><span class="stat-hint">PDF, Office e imágenes</span></article>
      <article class="stat-card"><div class="stat-top"><span>Carpetas de clientes</span><span class="stat-icon">◉</span></div><strong class="stat-value">${companyCatalog.clients.length}</strong><span class="stat-hint">${importedClients} cargados en Clientes</span></article>
      <article class="stat-card"><div class="stat-top"><span>Carpetas de proyectos</span><span class="stat-icon">▦</span></div><strong class="stat-value">${companyCatalog.projects.length}</strong><span class="stat-hint">${importedProjects} cargados en Proyectos</span></article>
    </section>
    <section class="document-panel">
      <div class="table-toolbar document-toolbar">
        <input class="search-input" id="document-search" type="search" placeholder="Buscar por nombre o carpeta..." aria-label="Buscar documentos" value="${escapeHtml(documentQuery)}">
        <select class="search-input section-select" id="document-section-filter" aria-label="Filtrar por carpeta">
          <option value="">Todas las carpetas (${companyCatalog.documentCount})</option>${sections}
        </select>
        <span class="record-count">${documents.length} archivos</span>
      </div>
      <div class="table-wrap">
        <table class="records-table document-table">
          <thead><tr><th scope="col">Archivo</th><th scope="col">Carpeta</th><th scope="col">Tipo</th><th scope="col">Tamaño</th><th scope="col">Acceso</th></tr></thead>
          <tbody>
            ${visibleDocuments.length ? visibleDocuments.map((item) => `<tr><td class="primary-cell">${escapeHtml(item.name)}</td><td>${escapeHtml(item.folder)}</td><td><span class="section-chip">${escapeHtml(item.extension)}</span></td><td>${formatFileSize(item.size)}</td><td><a class="text-button document-open" href="/api/file?path=${encodeURIComponent(item.path)}" target="_blank" rel="noopener noreferrer">${["PDF", "JPG", "JPEG", "PNG", "GIF", "WEBP", "MP4"].includes(item.extension) ? "Abrir" : "Descargar"}</a></td></tr>`).join("") : `<tr><td class="table-empty" colspan="5">${query ? "No se encontraron archivos con esa búsqueda." : "No hay archivos en esta carpeta."}</td></tr>`}
          </tbody>
        </table>
      </div>
      ${documents.length > visibleDocuments.length ? `<div class="document-more"><span>Mostrando ${visibleDocuments.length} de ${documents.length}</span><button class="button button-quiet" data-action="more-documents" type="button">Mostrar más</button></div>` : ""}
      <p class="document-footnote">Los nombres de carpetas de Clientes y Proyectos se copiaron como registros “Por revisar”. No se extrajeron montos, datos personales ni estados de cotizaciones desde los documentos.</p>
    </section>`;
}

function importDirectoryRecords(catalog) {
  return managementRequest("importDirectories", {
    clients: catalog.clients,
    projects: catalog.projects
  });
}

async function loadCompanyCatalog() {
  try {
    const response = await fetch("/api/catalog", { cache: "no-store" });
    const catalog = await response.json();
    if (!response.ok) throw new Error(catalog.error || `El servidor respondió ${response.status}.`);
    if (!Array.isArray(catalog.documents) || !Array.isArray(catalog.clients) || !Array.isArray(catalog.projects)) {
      throw new Error("La respuesta del catálogo tiene un formato inesperado.");
    }
    companyCatalog = catalog;
    companyCatalogError = "";
    render();
    try {
      const imported = await importDirectoryRecords(catalog);
      if (!currentUser) return;
      data = normalizeRemoteData(imported.records || (await managementRequest("bootstrap")).records);
      if (imported.imported) {
        const notificationWarning = Array.isArray(imported.notificationErrors) && imported.notificationErrors.length
          ? ` No se pudo avisar a los otros administradores: ${imported.notificationErrors.join(" ")}`
          : "";
        notify(
          notificationWarning ||
            `Carpetas importadas: ${imported.imported.clients} clientes y ${imported.imported.projects} proyectos. Revisa los registros “Por revisar”.`,
          Boolean(notificationWarning)
        );
      }
      render();
    } catch (error) {
      notify(`No se sincronizaron los nombres de carpetas: ${error.message}`, true);
    }
  } catch (error) {
    companyCatalogError = error.message || "No fue posible conectarse con la carpeta local.";
    if (activeView === "documents") render();
  }
}

function serverControlBaseUrl() {
  const configured = String(window.ALMA_CONFIG?.serverControlUrl || "").trim();
  if (configured) return configured.replace(/\/$/, "");
  return location.origin;
}

async function loadServerStatus() {
  if (currentRole !== "superadmin") return;
  serverStatusLoading = true;
  serverStatusError = "";
  try {
    const response = await fetch(`${serverControlBaseUrl()}/api/server/status`, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${await currentUser.getIdToken()}`,
      },
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "No se pudo consultar el servidor.");
    serverStatus = result;
  } catch (error) {
    serverStatusError = error.message || "No se pudo conectar con el servidor del teléfono.";
  } finally {
    serverStatusLoading = false;
    if (activeView === "servers") render();
  }
}

async function loadRegistryStatus() {
  if (currentRole !== "superadmin") return;
  registryStatusLoading = true;
  try {
    const response = await fetch(`${serverControlBaseUrl()}/api/server/registry`, {
      cache: "no-store",
      headers: { Accept: "application/json", Authorization: `Bearer ${await currentUser.getIdToken()}` },
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "No se pudo consultar el registro SRI.");
    registryStatus = result;
  } catch (error) {
    registryStatus = { reachable: false, error: error.message || "No se pudo conectar con el registro SRI." };
  } finally {
    registryStatusLoading = false;
    if (activeView === "servers") render();
  }
}

async function loadClientesFromSqlServer() {
  const baseUrl = serverControlBaseUrl();
  if (!baseUrl) return;
  try {
    const response = await fetch(`${baseUrl}/api/server/clientes`, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${await currentUser.getIdToken()}`,
      },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const result = await response.json();
    const clientes = result.clientes || [];
    data.clients = clientes.map((c) => ({
      id: String(c.id),
      name: c.nombre || "",
      organization: c.ciudad || "",
      businessType: "",
      registrationDate: c.created_at || "",
      phone: c.telefono || "",
      email: c.email || "",
      status: c.estado || "Por revisar",
      notes: c.notas || "",
      sourcePath: Array.isArray(c.fuente_pdf) ? c.fuente_pdf.join(" | ") : "",
      pdfs: Array.isArray(c.fuente_pdf) ? c.fuente_pdf : [],
      completedWorkCount: Array.isArray(c.trabajos) ? c.trabajos.length : 0,
      _fromSql: true,
    }));
    if (activeView === "clients") render();
  } catch (error) {
    console.warn("No se pudieron cargar clientes del servidor SQL:", error.message);
  }
}

async function runServerAction(action, confirmation = "") {
  if (currentRole !== "superadmin") return;
  showSystemLoading("Controlando servidor...", "NUKLEO 360 está ejecutando la acción");
  try {
    const response = await fetch(`${serverControlBaseUrl()}/api/server/action`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${await currentUser.getIdToken()}`,
      },
      body: JSON.stringify({ action, confirm: confirmation }),
    });
    const result = await response.json();
    if (!response.ok) {
      const execution = result.result || {};
      const detail = [result.error, execution.stderr || execution.stdout]
        .map((value) => String(value || "").trim())
        .filter(Boolean)
        .join(": ");
      const exitCode = Number.isFinite(execution.exitCode) ? ` (código ${execution.exitCode})` : "";
      throw new Error(`${detail || "No se pudo ejecutar la acción."}${exitCode}`);
    }
    notify(action === "reboot_phone" ? "Reinicio del teléfono solicitado." : "Acción enviada al servidor.");
    await loadServerStatus();
  } catch (error) {
    notify(error.message || "No se pudo controlar el servidor.", true);
  } finally {
    hideSystemLoading();
  }
}

async function runServerCommand(command) {
  if (currentRole !== "superadmin") return;
  const text = String(command || "").trim();
  if (!text) return;
  showSystemLoading("Ejecutando comando...", "NUKLEO 360 está usando la terminal de Termux");
  try {
    const response = await fetch(`${serverControlBaseUrl()}/api/server/command`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${await currentUser.getIdToken()}`,
      },
      body: JSON.stringify({ command: text, confirm: "EJECUTAR" }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "No se pudo ejecutar el comando.");
    serverCommandHistory.unshift({
      command: text,
      exitCode: result.result?.exitCode,
      stdout: result.result?.stdout || "",
      stderr: result.result?.stderr || "",
    });
    serverCommandHistory = serverCommandHistory.slice(0, 20);
  } catch (error) {
    serverCommandHistory.unshift({
      command: text,
      exitCode: 1,
      stdout: "",
      stderr: error.message || "Error remoto.",
    });
  } finally {
    hideSystemLoading();
    serverCommand = "";
    if (activeView === "servers") render();
  }
}

function formatBytes(value) {
  if (!Number.isFinite(Number(value))) return "—";
  const bytes = Number(value);
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${bytes} B`;
}

function formatUptime(value) {
  const seconds = Number(value);
  if (!Number.isFinite(seconds)) return "—";
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return days ? `${days} d ${hours} h` : hours ? `${hours} h ${minutes} m` : `${minutes} m`;
}

async function loadSqlServerStatus() {
  sqlServerLoading = true;
  sqlServerError = "";
  try {
    const token = currentUser ? await currentUser.getIdToken() : "";
    const headers = {
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
    const response = await fetch(`${serverControlBaseUrl()}/api/server/registry`, {
      cache: "no-store",
      headers,
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "No se pudo consultar el registro.");
    sqlServerStatus = result;
    try {
      const countResponse = await fetch(`${serverControlBaseUrl()}/api/server/registry-count`, {
        cache: "no-store",
        headers,
      });
      const countResult = await countResponse.json();
      if (countResponse.ok && Number.isFinite(countResult.count)) {
        sqlServerStatus.recordCount = countResult.count;
      }
    } catch {}
  } catch (error) {
    sqlServerError = error.message || "No se pudo conectar con el registro SRI.";
  } finally {
    sqlServerLoading = false;
    if (activeView === "sql-server") render();
  }
}

function renderSqlServer() {
  if (currentRole !== "superadmin") {
    return '<div class="page-heading"><div><p class="eyebrow">SOLO SUPERADMINISTRADOR</p><h1>SQL Server</h1></div></div>';
  }
  const status = sqlServerStatus;
  return `
    <div class="page-heading sql-server-page-heading">
      <div><p class="eyebrow">BASE DE DATOS SRI · TERMINUX</p><h1>SQL Server</h1><p>Gestión y alimentación del padrón SRI (cédulas / RUC) en PostgreSQL del teléfono.</p></div>
      <button class="button button-primary" data-action="sql-refresh" type="button">Actualizar estado</button>
    </div>
    ${sqlServerError ? `<div class="privacy-banner"><span class="privacy-icon">!</span><div><strong>Error.</strong> ${escapeHtml(sqlServerError)}</div></div>` : ""}
    <section class="stats-grid server-kpis sql-kpis" aria-label="Estado del registro SRI">
      <article class="stat-card sql-kpi-card">
        <div class="sql-kpi-top"><span class="sql-kpi-icon">🗄️</span><span></span></div>
        <div class="sql-kpi-label">Registro SRI</div>
        <div class="sql-kpi-value">${status?.reachable ? "Conectado" : "Sin datos"}</div>
        <div class="sql-kpi-hint">${status?.error ? escapeHtml(status.error) : "PostgreSQL puerto 5432 · API 3100"}</div>
      </article>
      <article class="stat-card sql-kpi-card">
        <div class="sql-kpi-top"><span class="sql-kpi-icon">📊</span><span></span></div>
        <div class="sql-kpi-label">Registros en base</div>
        <div class="sql-kpi-value">${Number.isFinite(status?.recordCount) ? status.recordCount.toLocaleString() : "—"}</div>
        <div class="sql-kpi-hint">Tabla: sri_registry_pichincha</div>
      </article>
    </section>
    <section class="server-grid">
      <article class="panel server-panel sql-import-panel">
        <div class="panel-heading"><div><h2>Alimentar base de datos</h2><p>Importa un archivo CSV del padrón SRI (Pichincha, Cotopaxi, Cañar, Bolívar, etc.). Los registros se añaden sin reemplazar los existentes.</p></div></div>
        <div class="server-panel-body">
          ${sqlImportPending ? `
          <div class="sql-import-loading">
            <div class="sql-import-spinner"></div>
            <div class="sql-kpi-label">Importando… ${escapeHtml(sqlImportPending)}</div>
            <div class="sql-import-counts">
              <div class="sql-import-count">
                <div class="sql-import-count-label">Antes</div>
                <div class="sql-import-count-value">${Number.isFinite(sqlImportBeforeCount) ? sqlImportBeforeCount.toLocaleString() : "—"}</div>
              </div>
              <div class="sql-import-count">
                <div class="sql-import-count-label">Total en base</div>
                <div class="sql-import-count-value">${Number.isFinite(sqlServerStatus?.recordCount) ? sqlServerStatus.recordCount.toLocaleString() : "—"}</div>
              </div>
            </div>
          </div>` : `
          <form class="sql-import-form" id="sql-import-form">
            <div class="server-command-line"><span>Archivo CSV</span><input id="sql-csv-file" type="file" accept=".csv,text/csv" style="flex:1"><span id="sql-selected-file" style="margin-left:10px;font-size:13px;color:#64748b;"></span></div>
            <div class="server-command-line"><span>Modo</span><select id="sql-import-mode" style="flex:1"><option value="append">Añadir (no reemplaza)</option><option value="replace">Reemplazar todo</option></select></div>
            <button class="button button-primary" data-action="sql-import" type="button" ${sqlImportPending ? "disabled" : ""}>${sqlImportPending ? "Importando…" : "Importar padrón CSV"}</button>
          </form>
          <p class="dashboard-empty">Selecciona un archivo CSV del padrón SRI y pulsa «Importar padrón CSV». La importación se ejecuta en el teléfono y puede tardar varios minutos.</p>`}
        </div>
      </article>
      <article class="panel server-panel">
        <div class="panel-heading"><div><h2>Buscar cédula / RUC</h2><p>Consulta el padrón SRI del teléfono por identificación. Los resultados muestran nombres, provincia, ciudad y parroquia.</p></div></div>
        <div class="server-panel-body">
          <form class="sql-lookup-form" id="sql-lookup-form">
            <div class="server-command-line"><span>Cédula / RUC</span><input id="sql-lookup-id" type="text" maxlength="13" autocomplete="off" placeholder="Ej: 1722140207 o 1722140207001" style="flex:1"><span id="sql-lookup-hint" style="margin-left:10px;font-size:12px;color:#64748b;"></span></div>
            <button class="button button-primary" data-action="sql-lookup" type="button" ${sqlLookupPending ? "disabled" : ""}>${sqlLookupPending ? "Buscando…" : "Buscar"}</button>
          </form>
          ${sqlLookupResults && sqlLookupResults.length ? `
          <div class="sql-lookup-results" style="margin-top:16px">
            <table class="sql-lookup-table">
              <thead><tr><th>RUC</th><th>Nombres / Razón social</th><th>Provincia</th><th>Ciudad</th><th>Parroquia</th></tr></thead>
              <tbody>
                ${sqlLookupResults.map(row => `<tr><td>${escapeHtml(row.ruc)}</td><td>${escapeHtml(row.legal_name)}</td><td>${escapeHtml(row.province)}</td><td>${escapeHtml(row.canton)}</td><td>${escapeHtml(row.parish)}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>` : sqlLookupError ? `<div class="privacy-banner" style="margin-top:12px"><span class="privacy-icon">!</span><div><strong>No se encontraron coincidencias.</strong> ${escapeHtml(sqlLookupError)}</div></div>` : `<p class="dashboard-empty">Escribe una cédula de 10 dígitos o un RUC de 13 dígitos y pulsa «Buscar».</p>`}
        </div>
      </article>
      <article class="panel server-panel">
        <div class="panel-heading"><div><h2>Estado del registro</h2><p>Información de la base de datos SRI en el servidor del teléfono.</p></div></div>
        <div class="server-panel-body">
          <div class="sql-status-grid">
            <div class="sql-status-box">
              <div class="sql-status-title">Estado</div>
              <div class="sql-status-content">
                <span class="sql-status-badge ${status?.reachable ? "is-online" : "is-offline"}"><span class="sql-dot"></span>${status?.reachable ? "Conectado (puerto 3100)" : "Sin datos"}</span>
              </div>
            </div>
            <div class="sql-status-box">
              <div class="sql-status-title">Health</div>
              <div class="sql-status-content">${status?.reachable ? "OK" : "—"}</div>
            </div>
            <div class="sql-status-box">
              <div class="sql-status-title">API local</div>
              <div class="sql-status-content">Termux puerto 3100</div>
            </div>
            <div class="sql-status-box">
              <div class="sql-status-title">Modo de importación</div>
              <div class="sql-status-content">Append (acumula, no reemplaza)</div>
            </div>
          </div>
        </div>
      </article>
    </section>`;
}

function renderServers() {
  if (currentRole !== "superadmin") {
    return '<div class="page-heading"><div><p class="eyebrow">SERVIDORES</p><h1>Solo superadministrador</h1></div></div>';
  }
  const status = serverStatus;
  const battery = status?.battery || {};
  const memory = status?.memory || {};
  const storage = status?.storage || {};
  const temperatures = Array.isArray(status?.temperatures) ? status.temperatures : [];
  const ports = Array.isArray(status?.ports) ? status.ports : [];
  const processes = Array.isArray(status?.processes) ? status.processes : [];
  const tailscale = status?.tailscale || {};
  const cpuTempEntry = Array.isArray(temperatures) ? temperatures.find((t) => String(t.label || "").toLowerCase().includes("cpu")) : null;
  const cpuTemp = cpuTempEntry?.celsius != null ? cpuTempEntry.celsius : (temperatures[0]?.celsius != null ? temperatures[0].celsius : null);
  const cpuTempLabel = cpuTempEntry?.label || (temperatures[0]?.label || "sensores del sistema");
  return `
    <div class="page-heading server-page-heading">
      <div><p class="eyebrow">REALME GT · TERMINUX</p><h1>Servidores</h1><p>Monitoreo y control remoto del equipo, servicios y terminal.</p></div>
      <button class="button button-primary" data-action="server-refresh" type="button">Actualizar</button>
    </div>
    ${serverStatusError ? `<div class="privacy-banner"><span class="privacy-icon">!</span><div><strong>No disponible.</strong> ${escapeHtml(serverStatusError)} Abre NUKLEO 360 desde el servidor local o por Tailscale HTTPS.</div></div>` : ""}
    <section class="stats-grid server-kpis" aria-label="Estado del servidor">
      <article class="stat-card"><div class="stat-top"><span>Batería</span><span class="stat-icon">▰</span></div><strong class="stat-value">${battery.level != null ? `${battery.level}%` : "No disponible"}</strong><span class="stat-hint">${escapeHtml(battery.status || "desconocido")}${battery.temperature != null ? ` · ${battery.temperature} °C` : ""}</span></article>
      <article class="stat-card"><div class="stat-top"><span>Temperatura CPU</span><span class="stat-icon">◒</span></div><strong class="stat-value">${cpuTemp != null ? `${cpuTemp} °C` : "—"}</strong><span class="stat-hint">${escapeHtml(cpuTempLabel || "sensores del sistema")}</span></article>
      <article class="stat-card"><div class="stat-top"><span>Memoria</span><span class="stat-icon">▦</span></div><strong class="stat-value">${memory.used != null && memory.total != null ? `${formatBytes(memory.used * 1024)} / ${formatBytes(memory.total * 1024)}` : "—"}</strong><span class="stat-hint">${memory.available != null ? `${formatBytes(memory.available * 1024)} disponible` : "Memoria del sistema"}</span></article>
      <article class="stat-card"><div class="stat-top"><span>Almacenamiento</span><span class="stat-icon">◫</span></div><strong class="stat-value">${storage.used != null ? formatBytes(storage.used) : "—"}</strong><span class="stat-hint">${storage.free != null ? `${formatBytes(storage.free)} libre` : "Espacio de Termux"}</span></article>
    </section>
    <section class="server-grid">
      <article class="panel server-panel">
        <div class="panel-heading"><div><h2>Conectividad</h2><p>Tailscale y puertos activos.</p></div><span class="status-badge ${tailscale.connected ? "is-online" : ""}">${tailscale.connected ? "Conectado" : "Sin datos"}</span></div>
        <div class="server-panel-body">
          <div class="server-info-grid">
            <div><span>IP Tailscale</span><strong>${escapeHtml(tailscale.ip || "—")}</strong></div>
            <div><span>DNS</span><strong>${escapeHtml(tailscale.dnsName || "—")}</strong></div>
            <div><span>Equipo</span><strong>${escapeHtml(status?.hostname || "Realme GT")}</strong></div>
            <div><span>Actividad</span><strong>${formatUptime(status?.uptimeSeconds)}</strong></div>
          </div>
          <div class="server-port-list">
            ${[
              [8765, "NUKLEO 360"],
              [8000, "Servidor producción"],
              [8001, "Servidor staging"],
              [8100, "Control Óptico"],
              [11434, "Ollama"],
              [3100, "Registro SRI"],
            ].map(([port, name]) => {
              const active = ports.includes(port);
              return `<button class="server-port ${active ? "is-active" : ""}" data-action="server-terminal-fill" data-command="curl -I --max-time 3 http://127.0.0.1:${port}/" type="button"><span class="port-dot ${active ? "is-online" : "is-offline"}"></span><strong>${name}</strong><span>${active ? "Activo (puerto ${port})" : "Inactivo"}</span></button>`;
            }).join("")}
          </div>
        </div>
      </article>
      <article class="panel server-panel">
        <div class="panel-heading"><div><h2>Servicios</h2><p>Reinicio controlado de componentes.</p></div></div>
        <div class="server-action-grid">
          ${[
            ["restart_nukleo","NUKLEO 360","Puerto 8765"],
            ["restart_staging","Servidor staging","Puerto 8001"],
            ["restart_production","Servidor producción","Puerto 8000"],
            ["restart_control","Control Óptico","Puerto 8100"],
            ["restart_ollama","Ollama","Puerto 11434"],
          ].map(([action,title,detail]) => `<button class="server-action-card" data-action="server-action" data-server-action="${action}" type="button"><span>↻</span><div><strong>${title}</strong><small>${detail}</small></div></button>`).join("")}
          <button class="server-action-card server-action-danger" data-action="server-action" data-server-action="reboot_phone" data-confirm="CONFIRMAR" type="button"><span>◉</span><div><strong>Reiniciar teléfono</strong><small>Android completo</small></div></button>
        </div>
      </article>
      <article class="panel server-panel server-terminal">
        <div class="panel-heading"><div><h2>Terminal de Termux</h2><p>Ejecuta comandos reales con acceso superadministrador.</p></div></div>
        <form class="server-terminal-form" id="server-terminal-form">
          <div class="server-command-line"><span>$</span><input id="server-command-input" type="text" maxlength="10000" autocomplete="off" value="${escapeHtml(serverCommand)}" placeholder="Escribe un comando de Termux"></div>
          <button class="button button-primary" type="submit">Ejecutar</button>
              ${serverCommandPending ? `
                <div class="server-terminal-confirm">
                  <div><strong>Confirmar ejecución</strong><code>${escapeHtml(serverCommandPending)}</code></div>
                  <div>
                    <button class="button button-primary" data-action="confirm-server-command" type="button">Confirmar</button>
                    <button class="button button-quiet" data-action="cancel-server-command" type="button">Cancelar</button>
                  </div>
                </div>` : ""}
        </form>
        <div class="server-terminal-output">${serverCommandHistory.length ? serverCommandHistory.map((item) => `
          <article class="server-terminal-entry">
            <div><strong>$ ${escapeHtml(item.command)}</strong><span>Exit ${escapeHtml(item.exitCode)}</span></div>
            ${item.stdout ? `<pre>${escapeHtml(item.stdout)}</pre>` : ""}
            ${item.stderr ? `<pre class="is-error">${escapeHtml(item.stderr)}</pre>` : ""}
          </article>`).join("") : `<p class="dashboard-empty">Sin comandos ejecutados en esta sesión.</p>`}</div>
      </article>
      <article class="panel server-panel">
        <div class="panel-heading"><div><h2>Procesos principales</h2><p>Consumo actual reportado por Termux.</p></div></div>
        <div class="server-process-list">${processes.length ? processes.map((process) => `<div><strong>${escapeHtml(process.name)}</strong><span>PID ${escapeHtml(process.pid)} · CPU ${escapeHtml(process.cpu)} · RAM ${escapeHtml(process.memory)}%</span></div>`).join("") : '<p class="dashboard-empty">No hay procesos disponibles.</p>'}</div>
      </article>
      <article class="panel server-panel">
        <div class="panel-heading"><div><h2>Registro SRI (cédulas)</h2><p>Base de datos del padrón SRI de Pichincha en el teléfono.</p></div><span class="status-badge ${registryStatus?.reachable ? "is-online" : ""}">${registryStatus?.reachable ? "Activo" : "Sin datos"}</span></div>
        <div class="server-panel-body">
          <div class="server-info-grid">
            <div><span>Estado</span><strong>${registryStatus?.reachable ? "Conectado (puerto 3100)" : (registryStatus?.error ? escapeHtml(registryStatus.error) : "No disponible")}</strong></div>
            <div><span>Health</span><strong>${registryStatus?.reachable ? "OK" : "—"}</strong></div>
          </div>
          <p class="dashboard-empty">Para importar padrón SRI usa la sección SQL Server.</p>
        </div>
      </article>
    </section>`;
}

function applyRoleNavigation() {
  const allowed = ROLE_VIEWS[currentRole] || [];
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.hidden = !allowed.includes(item.dataset.view);
  });
  document.querySelector("#nav-role-label").textContent = currentRole === "usuario" ? "MI CUENTA" : currentRole === "tecnico" ? "OPERACIONES TÉCNICAS" : "ADMINISTRACIÓN";
  document.querySelector("#profile-email").textContent = `${ROLE_LABELS[currentRole] || ""} · ${currentUser?.email || ""}`;
  const isAdmin = ["superadmin", "admin"].includes(currentRole);
  document.querySelector("#import-button").hidden = !isAdmin;
  document.querySelector("#export-button").hidden = !isAdmin;
  applyRoleTheme();
}

function applyRoleTheme() {
  const theme = {
    admin: "administrator",
    tecnico: "technician",
    usuario: "client",
  }[dashboardPreviewRole || currentRole];
  if (theme) document.body.dataset.roleTheme = theme;
  else delete document.body.dataset.roleTheme;
  document.querySelector('meta[name="theme-color"]').content = theme === "client" ? "#f3f5f7" : "#081015";
}

function canAccessView(view) {
  return (ROLE_VIEWS[currentRole] || []).includes(view);
}

function canWriteModule(module) {
  if (!MODULES[module]) return false;
  if (!canAccessView(module)) return false;
  if (currentRole === "usuario") return module === "quotes";
  if (currentRole === "tecnico") return ["projects", "tasks", "equipment"].includes(module);
  return ["superadmin", "admin"].includes(currentRole);
}

function render(query = "") {
  if (!canAccessView(activeView)) activeView = "dashboard";
  document.querySelector("#current-section").textContent = NAV_LABELS[activeView];
  document.querySelectorAll(".nav-item").forEach((item) => {
    const selected = item.dataset.view === activeView;
    item.classList.toggle("is-active", selected);
    if (selected) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });
  content.innerHTML = activeView === "dashboard"
    ? renderDashboard()
    : activeView === "servers"
      ? renderServers()
    : activeView === "sql-server"
      ? renderSqlServer()
    : activeView === "users"
      ? renderAccessUsers()
    : activeView === "calendar"
      ? renderCalendar()
    : activeView === "documents"
      ? renderDocuments()
    : activeView === "read-first"
      ? renderReadFirst()
    : activeView === "quote-builder"
      ? renderQuoteBuilder()
      : activeView === "development"
        ? renderDevelopment(query)
      : renderModule(activeView, query);
  document.querySelector("#add-button").hidden =
    ["dashboard", "users", "documents", "read-first", "calendar", "quote-builder"].includes(activeView) || !canWriteModule(activeView);
  if (activeView === "read-first") void loadReadFirstDocument();
  closeMobileNavigation();
}

function openModal(record = null, options = {}) {
  if (!canWriteModule(activeView)) {
    notify("Tu perfil no tiene permiso para modificar este módulo.", true);
    return;
  }
  const module = MODULES[activeView];
  if (!module) {
    activeView = "clients";
    render();
  }
  const currentModule = MODULES[activeView];
  const isEditing = Boolean(record?.id);
  editingRecordId = isEditing ? record.id : null;
  document.querySelector("#modal-title").textContent = isEditing ? `Editar ${currentModule.singular}` : `Nuevo ${currentModule.singular}`;
  const visibleFields = currentRole === "usuario"
    ? currentModule.fields.filter((field) => !["code", "amount", "status"].includes(field.key))
    : currentModule.fields;
  const readOnlyFields = new Set(options.readOnlyFields || []);
  formFields.innerHTML = visibleFields.map((field) => {
    const id = `field-${field.key}`;
    const readOnly = field.readOnly === true || readOnlyFields.has(field.key);
    const value = record?.[field.key] ??
    (field.legacyKey ? record?.[field.legacyKey] : null) ??
      field.default ??
      (currentRole === "usuario" && field.key === "client" ? currentUser?.displayName || "" :
        field.type === "date" && field.key === "date" ? new Date().toISOString().slice(0, 10) : "");
    let control;
    if (field.type === "select") {
      control = `<select class="field-control" id="${id}" name="${field.key}" ${field.required ? "required" : ""} ${readOnly ? "disabled" : ""}><option value="">Selecciona...</option>${field.options.map((option) => `<option value="${escapeHtml(option)}" ${value === option ? "selected" : ""}>${escapeHtml(option)}</option>`).join("")}</select>${readOnly ? `<input type="hidden" name="${field.key}" value="${escapeHtml(value)}">` : ""}`;
    } else if (field.type === "textarea") {
      control = `<textarea class="field-control" id="${id}" name="${field.key}" rows="3" ${readOnly ? "readonly aria-readonly=\"true\"" : ""}>${escapeHtml(value)}</textarea>`;
    } else {
      const codePattern = field.key === "code" ? 'pattern="[A-Za-z0-9._-]{1,100}" title="Usa letras, números, punto, guion o guion bajo."' : "";
      control = `<input class="field-control" id="${id}" name="${field.key}" type="${field.type || "text"}" value="${escapeHtml(value)}" ${field.options ? `list="${id}-options"` : ""} ${field.maxLength ? `maxlength="${field.maxLength}"` : ""} ${field.required ? "required" : ""} ${field.min ? `min="${field.min}"` : ""} ${field.step ? `step="${field.step}"` : ""} ${field.type === "number" ? 'inputmode="decimal"' : ""} ${readOnly ? "readonly aria-readonly=\"true\"" : ""} ${codePattern}>${field.options ? `<datalist id="${id}-options">${field.options.map((option) => `<option value="${escapeHtml(option)}">`).join("")}</datalist>` : ""}`;
    }
    const hint = field.hint || (readOnly ? "Dato tomado de la solicitud verificada; no editable aquí." : "");
    return `<div class="form-field ${field.full ? "full-width" : ""}"><label for="${id}">${escapeHtml(field.label)}${field.required ? " *" : ""}</label>${control}${hint ? `<small class="field-hint">${escapeHtml(hint)}</small>` : ""}</div>`;
  }).join("");
  if (activeView === "development") {
    formFields.insertAdjacentHTML("beforeend", `
      <section class="development-provision-panel full-width" aria-labelledby="development-provision-title">
        <h3 id="development-provision-title">Aprovisionamiento de recursos</h3>
        <p>Este control valida y normaliza los recursos registrados. La creación automática de correo, carpeta y plantillas requiere el backend/OAuth autorizado y aún no está conectado.</p>
        <div class="development-provision-actions">
          <button class="button button-quiet" type="button" data-action="validate-license-resources">Validar y normalizar recursos</button>
        </div>
        <output id="development-provision-status" class="field-hint" aria-live="polite">Estado: pendiente de validación.</output>
      </section>
    `);
  }
  modalOverlay.hidden = false;
  document.body.style.overflow = "hidden";
  formFields.querySelector("input, select, textarea")?.focus();
}

function closeModal() {
  modalOverlay.hidden = true;
  document.body.style.overflow = "";
  editingRecordId = null;
  recordForm.reset();
}

function newId() {
  return typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function extractGoogleResourceId(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  const folderMatch = text.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (folderMatch) return folderMatch[1];
  const fileMatch = text.match(/\/(?:d|spreadsheets\/d)\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) return fileMatch[1];
  return /^[a-zA-Z0-9_-]{20,}$/.test(text) ? text : "";
}

function validateLicenseResources() {
  const fields = ["driveFolderId", "clinicalSpreadsheetId", "operationsSpreadsheetId"];
  const missing = [];
  fields.forEach((key) => {
    const input = document.querySelector(`#field-${key}`);
    const id = extractGoogleResourceId(input?.value);
    if (!id) missing.push(key);
    else if (input) input.value = id;
  });
  const status = document.querySelector("#development-provision-status");
  if (missing.length) {
    if (status) status.textContent = "Estado: faltan o tienen formato inválido la carpeta o las hojas. No se activa el acceso.";
    notify("Completa IDs/URLs válidos de Drive y ambas hojas.", true);
    return;
  }
  if (status) status.textContent = "Estado: recursos válidos y normalizados. Pendiente de aprovisionamiento automático y permisos.";
  notify("IDs de recursos validados y normalizados.");
}

function validateDevelopmentLicense(record) {
  const plan = DEVELOPMENT_PLANS.find((item) => item.label === record.plan);
  const price = Number(record.price);
  if (!plan) throw new Error("Selecciona un plan válido.");
  if (plan.label === "Demo gratuita") {
    if (record.billingPeriod !== "Prueba" || record.paymentStatus !== "Prueba" || price !== 0) {
      throw new Error("La demo gratuita debe tener periodo y pago «Prueba» y precio cero.");
    }
    if (record.status !== "Activa") throw new Error("La demo debe activarse para iniciar sus 10 días.");
    if (!record.startDate || !record.endDate ||
        (Date.parse(`${record.endDate}T00:00:00Z`) - Date.parse(`${record.startDate}T00:00:00Z`)) / 86400000 !== 9) {
      throw new Error("La demo debe durar exactamente 10 días calendario, contando el día de inicio.");
    }
  } else {
    if (!["Mensual", "Anual"].includes(record.billingPeriod)) {
      throw new Error("Selecciona un periodo mensual o anual.");
    }
    if (record.paymentStatus === "Prueba") throw new Error("El periodo de prueba solo corresponde al plan Demo gratuita.");
    if (!Number.isFinite(price) || price <= 0) throw new Error("El precio del plan debe ser mayor que cero.");
    if (record.billingPeriod === "Anual" && (price < plan.min || (plan.max != null && price > plan.max))) {
      const range = plan.max == null ? `desde $${plan.min}` : `entre $${plan.min} y $${plan.max}`;
      throw new Error(`El precio del plan ${plan.label} debe estar ${range} USD al año.`);
    }
    record.annualPrice = record.billingPeriod === "Anual" ? price : "";
  }
  if (record.endDate && (!record.startDate || record.endDate <= record.startDate)) {
    throw new Error("La fecha de vencimiento debe ser posterior al inicio de vigencia.");
  }
  if (record.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email)) {
    throw new Error("Escribe un correo electrónico válido para el cliente.");
  }
  if (record.status === "Activa" && (!record.startDate || !record.endDate)) {
    throw new Error("Una licencia activa necesita fechas de inicio y vencimiento.");
  }
}

function animateRecordRow(recordId, className) {
  const row = Array.from(content.querySelectorAll("tbody tr[data-record-id]"))
    .find((item) => item.dataset.recordId === recordId);
  if (!row) return;
  row.classList.remove(className);
  void row.offsetWidth;
  row.classList.add(className);
  row.addEventListener("animationend", () => row.classList.remove(className), { once: true });
}

async function handleSubmit(event) {
  event.preventDefault();
  if (!canWriteModule(activeView)) {
    notify("Tu perfil no tiene permiso para modificar este módulo.", true);
    return;
  }
  if (recordForm.dataset.saving === "true") return;
  const submitButton = recordForm.querySelector('button[type="submit"]');
  const originalButtonContent = submitButton.innerHTML;
  const moduleKey = activeView;
  showSystemLoading("Guardando información...", `NUKLEO 360 está guardando ${MODULES[moduleKey]?.label || "el registro"}`);
  recordForm.dataset.saving = "true";
  submitButton.disabled = true;
  submitButton.innerHTML = '<span class="button-spinner" aria-hidden="true"></span><span>Guardando...</span>';
  try {
    const formValues = Object.fromEntries(new FormData(recordForm).entries());
    const existing = editingRecordId ? data[moduleKey].find((record) => record.id === editingRecordId) : null;
    const record = { ...existing, ...formValues, id: existing?.id || newId(), createdAt: existing?.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString() };
    if (moduleKey === "development") record.application = "IPE3 Control Óptico";
    if (moduleKey === "development" && record.plan === "Demo gratuita" && !existing) {
      record.startDate = quoteLocalDate();
      record.endDate = addDaysToIsoDate(record.startDate, 9);
    }
    if (currentRole === "usuario" && moduleKey === "quotes") {
      record.code = `CLI-${record.id}`;
      record.ownerEmail = currentUser.email.toLowerCase();
      record.status = "Nueva";
      record.amount = "";
    }
    if (moduleKey === "products") {
      record.salePrice = Math.round(Number(record.distributorPrice) * 1.3 * 100) / 100;
    }
    if (moduleKey === "development") validateDevelopmentLicense(record);
    if (moduleKey === "clients") {
      const baseUrl = serverControlBaseUrl();
      if (!baseUrl) throw new Error("No hay servidor configurado.");
      const clientes = data.clients.filter((c) => c._fromSql);
      const existingSql = clientes.find((c) => c.id === record.id);
      const payload = {
        nombre: record.name,
        telefono: record.phone,
        email: record.email,
        direccion: "",
        ciudad: record.organization,
        estado: record.status,
        notas: record.notes,
        fuente_pdf: record.pdfs || [],
        trabajos: [],
      };
      if (existingSql) {
        const updResponse = await fetch(`${baseUrl}/api/server/clientes/${record.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${await currentUser.getIdToken()}`,
          },
          body: JSON.stringify(payload),
        });
        if (!updResponse.ok) {
          const err = await updResponse.json().catch(() => ({}));
          throw new Error(err.error || `HTTP ${updResponse.status}`);
        }
      } else {
        const insResponse = await fetch(`${baseUrl}/api/server/clientes`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${await currentUser.getIdToken()}`,
          },
          body: JSON.stringify(payload),
        });
        if (!insResponse.ok) {
          const err = await insResponse.json().catch(() => ({}));
          throw new Error(err.error || `HTTP ${insResponse.status}`);
        }
      }
      await loadClientesFromSqlServer();
      const query = document.querySelector("#record-search")?.value || "";
      closeModal();
      render(query);
      notify(existingSql ? "Cliente actualizado." : "Cliente guardado.", false);
      hideSystemLoading();
      delete recordForm.dataset.saving;
      submitButton.innerHTML = originalButtonContent;
      submitButton.disabled = false;
      return;
    }
    const result = await managementRequest("upsert", { module: moduleKey, record });
    const savedRecord = result.record || {
      ...record,
      ...(moduleKey === "quotes" ? { id: record.code || record.id } : {})
    };
    const recordIndex = data[moduleKey].findIndex((item) => item.id === (existing?.id || savedRecord.id));
    if (recordIndex >= 0) data[moduleKey][recordIndex] = savedRecord;
    else data[moduleKey].unshift(savedRecord);
    const query = document.querySelector("#record-search")?.value || "";
    closeModal();
    render(query);
    animateRecordRow(savedRecord.id, "is-saved");
    const warning = Array.isArray(result.notificationErrors) && result.notificationErrors.length
      ? ` Registro guardado, pero: ${result.notificationErrors.join(" ")}`
      : "";
    const successMessage = moduleKey === "development" && record.plan === "Demo gratuita" && !existing
      ? `Demo de 10 días activada; vence el ${dateLabel(record.endDate)}.`
      : existing ? "Cambios guardados." : "Registro guardado.";
    notify(warning || successMessage, Boolean(warning));
    if (moduleKey === "development") void loadOpticaAccessRequests();
  } catch (error) {
    notify(error.message, true);
  } finally {
    hideSystemLoading();
    delete recordForm.dataset.saving;
    submitButton.innerHTML = originalButtonContent;
    submitButton.disabled = false;
  }
}

async function deleteRecord(id, button) {
  if (!canWriteModule(activeView) || currentRole === "usuario") {
    notify("Tu perfil no tiene permiso para eliminar este registro.", true);
    return;
  }
  if (activeView === "quotes") {
    notify("Las cotizaciones recibidas se conservan como historial; cambia su estado en lugar de eliminarlas.", true);
    return;
  }
  const record = data[activeView].find((item) => item.id === id);
  if (!record || !window.confirm(`¿Eliminar este registro de ${MODULES[activeView].label.toLocaleLowerCase("es")}? Esta acción no se puede deshacer.`)) return;
  const originalButtonContent = button.innerHTML;
  const originalAriaLabel = button.getAttribute("aria-label");
  button.disabled = true;
  showSystemLoading("Eliminando registro...", "NUKLEO 360 está actualizando la información");
  button.setAttribute("aria-label", "Eliminando registro");
  button.innerHTML = '<span class="button-spinner" aria-hidden="true"></span>';
  try {
    if (activeView === "clients") {
      const baseUrl = serverControlBaseUrl();
      if (!baseUrl) throw new Error("No hay servidor configurado.");
      const delResponse = await fetch(`${baseUrl}/api/server/clientes/${id}`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${await currentUser.getIdToken()}`,
        },
      });
      if (!delResponse.ok) {
        const err = await delResponse.json().catch(() => ({}));
        throw new Error(err.error || `HTTP ${delResponse.status}`);
      }
      data.clients = data.clients.filter((item) => item.id !== id);
      render(document.querySelector("#record-search")?.value || "");
      notify("Cliente eliminado.", false);
    } else {
      const result = await managementRequest("delete", { module: activeView, id });
      data[activeView] = data[activeView].filter((item) => item.id !== id);
      render(document.querySelector("#record-search")?.value || "");
      const warning = Array.isArray(result.notificationErrors) && result.notificationErrors.length
        ? ` Registro eliminado, pero: ${result.notificationErrors.join(" ")}`
        : "";
      notify(warning || "Registro eliminado.", Boolean(warning));
    }
  } catch (error) {
    notify(error.message, true);
  } finally {
    hideSystemLoading();
    button.innerHTML = originalButtonContent;
    button.disabled = false;
    if (originalAriaLabel === null) button.removeAttribute("aria-label");
    else button.setAttribute("aria-label", originalAriaLabel);
  }
}

function exportBackup() {
  const payload = { format: "ipe3-alma-backup", version: 1, exportedAt: new Date().toISOString(), data };
  const file = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = `ipe3-alma-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
  notify("Respaldo descargado. Guárdalo en un lugar privado.");
}

function importBackup(file) {
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    try {
      const backup = JSON.parse(String(reader.result));
      const keys = Object.keys(MODULES);
      const requiredKeys = keys.filter((key) => key !== "products");
      if (
        backup?.format !== "ipe3-alma-backup" ||
        backup?.version !== 1 ||
        !backup.data ||
        requiredKeys.some((key) => !Array.isArray(backup.data[key])) ||
        (backup.data.products != null && !Array.isArray(backup.data.products))
      ) {
        throw new Error("El archivo no tiene el formato de respaldo de NUKLEO 360.");
      }
      if (!window.confirm("Se combinarán los registros del archivo por ID en el espacio compartido. ¿Deseas continuar?")) return;
      const records = Object.fromEntries(keys.map((key) => [key, backup.data[key] || []]));
      managementRequest("restore", { records }).then((result) => {
        data = normalizeRemoteData(result.records);
        activeView = "dashboard";
        render();
        const notificationWarning = Array.isArray(result.notificationErrors) && result.notificationErrors.length
          ? ` El respaldo se importó, pero no se pudo avisar a los otros administradores: ${result.notificationErrors.join(" ")}`
          : "";
        notify(notificationWarning || "Respaldo importado al espacio compartido.", Boolean(notificationWarning));
      }).catch((error) => notify(`No se pudo importar el respaldo: ${error.message}`, true));
    } catch (error) {
      notify(`No se pudo importar el respaldo: ${error.message}`, true);
    }
  });
  reader.addEventListener("error", () => notify("No se pudo leer el archivo seleccionado.", true));
  reader.readAsText(file);
}

document.querySelectorAll(".nav-item").forEach((button) => button.addEventListener("click", () => {
  if (!canAccessView(button.dataset.view)) return;
  void activateView(button.dataset.view);
  content.focus();
}));

content.addEventListener("submit", (event) => {
  if (event.target.id !== "server-terminal-form") return;
  event.preventDefault();
  const input = document.querySelector("#server-command-input");
  const command = String(input?.value || "").trim();
  if (!command) return;
  serverCommandPending = command;
  render();
});

window.setInterval(() => {
  if (activeView === "servers" && currentRole === "superadmin" && !document.hidden) {
    void loadServerStatus();
    void loadRegistryStatus();
  }
}, 5000);

content.addEventListener("click", async (event) => {
  const target = event.target.closest("[data-view], [data-action]");
  if (!target) return;
  if (target.dataset.action === "refresh-read-first") {
    void loadReadFirstDocument(true);
    return;
  }
  if (target.dataset.action === "copy-read-first") {
    if (readFirstDocument) {
      try {
        await navigator.clipboard.writeText(readFirstDocument);
        target.textContent = "Copiado";
        setTimeout(() => { target.textContent = "Copiar bitácora"; }, 1500);
      } catch {
        target.textContent = "Error al copiar";
        setTimeout(() => { target.textContent = "Copiar bitácora"; }, 1500);
      }
    }
    return;
  }
  if (target.dataset.action === "confirm-server-command") {
    const command = serverCommandPending;
    serverCommandPending = "";
    if (command) void runServerCommand(command);
    render();
    return;
  }
  if (target.dataset.action === "cancel-server-command") {
    serverCommandPending = "";
    render();
    return;
  }
  if (target.dataset.action === "preview-dashboard-role" && currentRole === "superadmin" && activeView === "dashboard") {
    if (!["admin", "usuario", "tecnico"].includes(target.dataset.role)) return;
    dashboardPreviewRole = target.dataset.role;
    applyRoleTheme();
    render();
    return;
  }
  if (target.dataset.action === "exit-dashboard-preview" && currentRole === "superadmin") {
    dashboardPreviewRole = "";
    applyRoleTheme();
    render();
    return;
  }
  if (dashboardPreviewRole && !target.closest(".dashboard-preview-real-requests")) return;
  if (target.dataset.view) {
    void activateView(target.dataset.view);
    content.focus();
    return;
  }
  if (target.dataset.action === "new") openModal();
  if (target.dataset.action === "new-quote-draft" && ["admin", "superadmin"].includes(currentRole)) {
    quoteDraft = createQuoteDraft();
    applyQuoteBankSettingsToDraft(quoteBankSettings);
    render();
  }
  if (target.dataset.action === "refresh-quote-settings" && ["admin", "superadmin"].includes(currentRole)) void loadQuoteBankSettings();
  if (target.dataset.action === "search-quote-location" && ["admin", "superadmin"].includes(currentRole)) openQuoteLocationSearch();
  if (target.dataset.action === "refresh-client-rewards" && currentRole === "usuario") void loadClientRewards();
  if (target.dataset.action === "accept-client-rewards-terms" && currentRole === "usuario") void acceptClientRewardsTerms();
  if (target.dataset.action === "request-client-reward-redemption" && currentRole === "usuario") void requestClientRewardRedemption();
  if (target.dataset.action === "add-quote-item" && ["admin", "superadmin"].includes(currentRole)) {
    quoteDraft.items.push(newQuoteItem());
    render();
  }
  if (target.dataset.action === "remove-quote-item" && ["admin", "superadmin"].includes(currentRole)) {
    quoteDraft.items = quoteDraft.items.filter((item) => item.id !== target.dataset.quoteItemId);
    render();
  }
  if (target.dataset.action === "import-quote-excel" && ["admin", "superadmin"].includes(currentRole)) {
    document.querySelector("#quote-excel-file")?.click();
  }
  if (target.dataset.action === "download-quote-template") void downloadQuoteExcelTemplate();
  if (target.dataset.action === "upload-quote-qr" && ["admin", "superadmin"].includes(currentRole)) {
    document.querySelector("#quote-qr-file")?.click();
  }
  if (target.dataset.action === "remove-quote-qr" && ["admin", "superadmin"].includes(currentRole)) {
    quoteDraft.qrImageData = "";
    render();
  }
  if (target.dataset.action === "print-quote") printQuoteAsPdf();
  if (target.dataset.action === "refresh-access-requests") void loadAccessRequests();
  if (target.dataset.action === "refresh-optica-requests") void loadOpticaAccessRequests();
  if (target.dataset.action === "validate-license-resources") validateLicenseResources();
  if (target.dataset.action === "prepare-optica-license" && currentRole === "superadmin") {
    const request = opticaAccessRequests.find((item) =>
      String(item.email || "").toLowerCase() === String(target.dataset.email || "").toLowerCase()
    );
    if (request) {
      const startDate = quoteLocalDate();
      openModal({
        application: "IPE3 Control Óptico",
        customer: request.opticaName || request.name || "",
        contactName: request.name || "",
        email: request.email || "",
        phone: request.phone || "",
        plan: "Demo gratuita",
        billingPeriod: "Prueba",
        price: "0",
        startDate,
        endDate: addDaysToIsoDate(startDate, 9),
        status: "Activa",
        paymentStatus: "Prueba",
        notes: `Solicitud recibida en NUKLEO 360 el ${request.requestedAt || "fecha no disponible"}.`,
      }, { readOnlyFields: ["customer", "contactName", "email", "phone"] });
    }
  }
  if (target.dataset.action === "refresh-access-users") void loadAccessUsers();
  if (target.dataset.action === "delete-auth-user") void deleteFirebaseAuthUser(target);
  if (target.dataset.action === "resolve-access-request") void resolveAccessRequest(target);
  if (target.dataset.action === "new-calendar-event") openCalendarEventDialog();
  if (target.dataset.action === "add-calendar-event") openCalendarEventDialog(null, target.dataset.date);
  if (target.dataset.action === "edit-calendar-event") {
    const calendarEvent = calendarEvents.find((item) => item.id === target.dataset.id);
    if (calendarEvent) openCalendarEventDialog(calendarEvent);
  }
  if (target.dataset.action === "calendar-previous") {
    calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1);
    void loadCalendarEvents();
  }
  if (target.dataset.action === "calendar-next") {
    calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1);
    void loadCalendarEvents();
  }
  if (target.dataset.action === "calendar-today") {
    const today = new Date();
    calendarMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    void loadCalendarEvents();
  }
  if (target.dataset.action === "import-proforma-contacts") importProformaContacts();
  if (target.dataset.action === "sync-google-contacts") syncGoogleContacts();
  if (target.dataset.action === "clear-client-filters") {
    clientStatusFilter = "";
    clientBusinessTypeFilter = "";
    clientDateFromFilter = "";
    clientDateToFilter = "";
    render(document.querySelector("#record-search")?.value || "");
  }
  if (target.dataset.action === "refresh-product-catalog") loadLocalProductCatalog(true);
  if (target.dataset.action === "import-product-catalog") importProductCatalog();
  if (target.dataset.action === "approve-reviewed-product") approveReviewedProduct(target);
  if (target.dataset.action === "show-local-products") {
    productCatalogTab = "local";
    productReviewSelectedId = "";
    render(document.querySelector("#record-search")?.value || "");
  }
  if (target.dataset.action === "show-product-review") {
    productCatalogTab = "review";
    productReviewSelectedId = "";
    productReviewState.limit = 30;
    render(document.querySelector("#record-search")?.value || "");
  }
  if (target.dataset.action === "focus-product-review") {
    productCatalogTab = "review";
    productReviewSelectedId = target.dataset.id;
    productReviewQuery = "";
    productReviewState.limit = 30;
    render(document.querySelector("#record-search")?.value || "");
  }
  if (target.dataset.action === "product-review-more") {
    productReviewState.limit += 30;
    render(document.querySelector("#record-search")?.value || "");
  }
  if (target.dataset.action === "local-product-more") {
    localProductLimit += 50;
    render(document.querySelector("#record-search")?.value || "");
  }
  if (target.dataset.action === "edit" && currentRole !== "usuario" && canWriteModule(activeView)) {
    openModal(data[activeView].find((record) => record.id === target.dataset.id));
  }
  if (target.dataset.action === "delete") deleteRecord(target.dataset.id, target);
  if (target.dataset.action === "delete-selected-clients") {
    const selected = [...document.querySelectorAll(".client-select:checked")].map(cb => cb.dataset.id);
    if (!selected.length) { notify("Selecciona al menos un cliente.", true); return; }
    if (!window.confirm(`¿Eliminar ${selected.length} cliente(s)? Esta acción no se puede deshacer.`)) return;
    showSystemLoading("Eliminando clientes...", "NUKLEO 360 está actualizando la información");
    let count = 0;
    for (const id of selected) {
      try {
        await managementRequest("delete", { module: "clients", id });
        data.clients = data.clients.filter(c => c.id !== id);
        count++;
      } catch (e) {
        notify(`Error al eliminar ${id}: ${e.message}`, true);
      }
    }
    hideSystemLoading();
    render(document.querySelector("#record-search")?.value || "");
    notify(`${count} cliente(s) eliminado(s).`);
    return;
  }
  if (target.dataset.action === "server-refresh") {
    void loadServerStatus();
  }
  if (target.dataset.action === "server-action") {
    const action = target.dataset.serverAction;
    const dangerous = target.dataset.confirm === "CONFIRMAR";
    if (dangerous && !window.confirm("¿Confirmas reiniciar por completo el teléfono Realme?")) return;
    void runServerAction(action, dangerous ? "CONFIRMAR" : "");
  }
  if (target.dataset.action === "server-terminal-fill") {
    serverCommand = target.dataset.command || "";
    render();
  }
  if (target.dataset.action === "sql-import") {
    const file = sqlSelectedFile || document.querySelector("#sql-csv-file")?.files?.[0];
    if (!file) { notify("Selecciona un archivo CSV.", true); return; }
    const mode = document.querySelector("#sql-import-mode")?.value || "append";
    const reader = new FileReader();
    reader.onload = async () => {
      const b64 = reader.result.split(",")[1] || "";
      try {
        sqlImportBeforeCount = Number.isFinite(sqlServerStatus?.recordCount) ? sqlServerStatus.recordCount : 0;
        sqlImportPending = file.name;
        render();
        const token = currentUser ? await currentUser.getIdToken() : "";
        const response = await fetch(`${serverControlBaseUrl()}/api/server/import-csv`, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ filename: file.name, data: b64, mode }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "La importación falló.");
        const imported = result?.result?.importedRows ?? 0;
        const input = document.querySelector("#sql-csv-file");
        if (input) input.value = "";
        sqlSelectedFile = null;
        sqlSelectedFileName = "";
        const label = document.querySelector("#sql-selected-file");
        if (label) label.textContent = "";
        await loadSqlServerStatus();
        const total = Number.isFinite(sqlServerStatus?.recordCount) ? sqlServerStatus.recordCount.toLocaleString() : "—";
        const added = sqlServerStatus?.recordCount != null ? (sqlServerStatus.recordCount - sqlImportBeforeCount) : imported;
        notify(`Importación terminada: ${added} registros agregados · Antes: ${sqlImportBeforeCount.toLocaleString()} · Total en base: ${total}.`, false);
      } catch (error) {
        notify("No se pudo importar el CSV: " + (error && error.message ? error.message : error), true);
      } finally {
        sqlImportPending = null;
        sqlImportBeforeCount = 0;
        render();
      }
    };
    reader.onerror = () => { notify("No se pudo leer el archivo.", true); };
    reader.readAsDataURL(file);
    return;
  }
  if (target.dataset.action === "sql-lookup") {
    const input = document.querySelector("#sql-lookup-id");
    const identification = String(input?.value || "").trim();
    if (!identification) { notify("Escribe una cédula o RUC.", true); return; }
    sqlLookupPending = identification;
    sqlLookupResults = null;
    sqlLookupError = "";
    render();
    try {
      const token = currentUser ? await currentUser.getIdToken() : "";
      const response = await fetch(`${serverControlBaseUrl()}/api/server/lookup`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ identification }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "La búsqueda falló.");
      sqlLookupResults = result?.rows ?? [];
      sqlLookupError = "";
    } catch (error) {
      sqlLookupResults = null;
      sqlLookupError = error && error.message ? error.message : String(error);
    } finally {
      sqlLookupPending = null;
      render();
    }
    return;
  }
  if (target.dataset.action === "sql-refresh") {
    await loadSqlServerStatus();
    return;
  }
  if (target.dataset.action === "more-documents") {
    documentLimit += 100;
    render();
  }
});

content.addEventListener("input", (event) => {
  if (event.target.id === "record-search") {
    const cursor = event.target.selectionStart;
    render(event.target.value);
    const search = document.querySelector("#record-search");
    search.focus();
    search.setSelectionRange(cursor, cursor);
  } else if (event.target.id === "access-user-search") {
    accessUsersQuery = event.target.value;
    const cursor = event.target.selectionStart;
    render();
    const search = document.querySelector("#access-user-search");
    search?.focus();
    search?.setSelectionRange(cursor, cursor);
  } else if (event.target.id === "product-review-search") {
    productReviewQuery = event.target.value;
    const cursor = event.target.selectionStart;
    render(document.querySelector("#record-search")?.value || "");
    const search = document.querySelector("#product-review-search");
    search?.focus();
    search?.setSelectionRange(cursor, cursor);
  } else if (event.target.id === "local-product-search") {
    localProductQuery = event.target.value;
    localProductLimit = 50;
    const cursor = event.target.selectionStart;
    render(document.querySelector("#record-search")?.value || "");
    const search = document.querySelector("#local-product-search");
    search?.focus();
    search?.setSelectionRange(cursor, cursor);
  } else if (event.target.matches("[data-quote-field]") && quoteDraft) {
    const field = event.target.dataset.quoteField;
    quoteDraft[field] = event.target.value;
    if (field === "clientAttention") applyQuoteClient(matchQuoteClient(event.target.value));
    if (field === "terms") quoteDraft.termsCustomized = true;
    if (field === "advancePercent" && !quoteDraft.termsCustomized) {
      quoteDraft.terms = quoteDefaultTerms(event.target.value);
      const termsField = content.querySelector('[data-quote-field="terms"]');
      if (termsField) termsField.value = quoteDraft.terms;
    }
    updateQuotePreview();
  } else if (event.target.matches("[data-quote-item-field]") && quoteDraft) {
    const item = quoteDraft.items.find((row) => row.id === event.target.dataset.quoteItemId);
    if (item) {
      item[event.target.dataset.quoteItemField] = event.target.value;
      if (event.target.dataset.quoteItemField === "equipment") {
        applyQuoteCatalogSelection(item, event.target.value);
        const row = event.target.closest("tr");
        const detailsField = row?.querySelector('[data-quote-item-field="details"]');
        const priceField = row?.querySelector('[data-quote-item-field="unitPrice"]');
        if (detailsField) detailsField.value = item.details;
        if (priceField) priceField.value = item.unitPrice;
      }
      updateQuotePreview();
    }
  } else if (event.target.matches("[data-product-field]")) {
    const card = event.target.closest("[data-review-card]");
    if (card && productReviewState) {
      const edits = productReviewState.edits[card.dataset.reviewId] || (productReviewState.edits[card.dataset.reviewId] = {});
      edits[event.target.dataset.productField] = event.target.value;
      const button = card.querySelector('[data-action="approve-reviewed-product"]');
      if (button) {
        const price = Number(edits.distributorPrice ?? productReviewState.products.find((item) => item.id === card.dataset.reviewId)?.distributorPrice);
        button.textContent = `Aprobar e importar · venta ${currency(price * 1.3)} antes de IVA`;
      }
    }
  } else if (event.target.id === "document-search") {
    const cursor = event.target.selectionStart;
    documentQuery = event.target.value;
    documentLimit = 100;
    render();
    const search = document.querySelector("#document-search");
    search.focus();
    search.setSelectionRange(cursor, cursor);
  }
});

content.addEventListener("change", (event) => {
  if (event.target.id === "quote-excel-file") {
    const [file] = event.target.files;
    if (file) void importQuoteExcel(file);
    event.target.value = "";
  } else if (event.target.id === "quote-qr-file") {
    const [file] = event.target.files;
    if (file) {
      void loadQuoteQrImage(file)
        .then(() => {
          render();
          notify("Agregué el QR a la proforma.");
        })
        .catch((error) => notify(`No se pudo agregar el QR: ${error.message}`, true));
    }
    event.target.value = "";
  } else if (event.target.id === "sql-csv-file") {
    const [file] = event.target.files;
    sqlSelectedFile = file || null;
    sqlSelectedFileName = file ? file.name : "";
    const label = document.querySelector("#sql-selected-file");
    if (label) label.textContent = sqlSelectedFileName ? `Seleccionado: ${escapeHtml(sqlSelectedFileName)}` : "";
    // Don't re-render: it destroys the file input and loses the selected file
  } else if (event.target.id === "sql-lookup-id") {
    const val = event.target.value.trim();
    const hint = document.querySelector("#sql-lookup-hint");
    if (hint) {
      if (val.length === 0) hint.textContent = "";
      else if (val.length === 10) hint.textContent = "Cédula → se buscará como RUC";
      else if (val.length === 13) hint.textContent = "RUC";
      else hint.textContent = `${val.length}/10 o 13`;
    }
  } else if (event.target.id === "access-user-status-filter") {
    accessUsersStatusFilter = event.target.value;
    render();
  } else if (event.target.id === "client-status-filter") {
    clientStatusFilter = event.target.value;
    render(document.querySelector("#record-search")?.value || "");
  } else if (event.target.id === "client-business-type-filter") {
    clientBusinessTypeFilter = event.target.value;
    render(document.querySelector("#record-search")?.value || "");
  } else if (event.target.id === "client-date-from-filter") {
    clientDateFromFilter = event.target.value;
    render(document.querySelector("#record-search")?.value || "");
  } else if (event.target.id === "client-date-to-filter") {
    clientDateToFilter = event.target.value;
    render(document.querySelector("#record-search")?.value || "");
  } else if (event.target.id === "document-section-filter") {
    documentSection = event.target.value;
    documentLimit = 100;
    render();
  }
});

document.querySelector("#add-button").addEventListener("click", () => {
  if (activeView === "dashboard") {
    activeView = "clients";
    render();
  }
  openModal();
});
document.querySelector("#export-button").addEventListener("click", exportBackup);
document.querySelector("#import-button").addEventListener("click", () => document.querySelector("#import-file").click());
document.querySelector("#import-file").addEventListener("change", (event) => {
  const [file] = event.target.files;
  if (file) importBackup(file);
  event.target.value = "";
});
recordForm.addEventListener("submit", handleSubmit);
document.querySelector("#toggle-password").addEventListener("click", (event) => {
  const input = document.querySelector("#login-password");
  const isVisible = input.type === "text";
  input.type = isVisible ? "password" : "text";
  event.currentTarget.textContent = isVisible ? "Mostrar" : "Ocultar";
  event.currentTarget.setAttribute("aria-label", isVisible ? "Mostrar contraseña" : "Ocultar contraseña");
  event.currentTarget.setAttribute("aria-pressed", String(!isVisible));
});
document.querySelector("#profile-button").addEventListener("click", openProfileDialog);
document.querySelector("#notification-button").addEventListener("click", () => {
  showNotificationOverlay();
  void loadNotifications(true);
});
document.querySelector("#enable-push-notifications").addEventListener("click", () => {
  activateAlmaPushNotifications().catch((error) => notify(`No se pudieron activar los avisos push: ${error.message}`, true));
});
document.querySelector("#toggle-notification-sound").addEventListener("click", () => {
  toggleNotificationSound().catch((error) => notify(`No se pudo activar el sonido: ${error.message}`, true));
});
document.querySelector("#close-notifications").addEventListener("click", () => {
  notificationOverlay.hidden = true;
  document.querySelector("#notification-button").setAttribute("aria-expanded", "false");
  document.querySelector("#notification-button").focus({ preventScroll: true });
});
document.querySelector("#mark-all-notifications").addEventListener("click", markAllNotificationsRead);
document.querySelector("#notification-list").addEventListener("click", (event) => {
  const button = event.target.closest('[data-action="open-notification"]');
  if (button) void openNotification(button);
});
notificationOverlay.addEventListener("click", (event) => {
  if (event.target === notificationOverlay) {
    notificationOverlay.hidden = true;
    document.querySelector("#notification-button").setAttribute("aria-expanded", "false");
    document.querySelector("#notification-button").focus({ preventScroll: true });
  }
});
document.querySelector("#profile-form").addEventListener("submit", saveProfile);
document.querySelector("#close-profile").addEventListener("click", closeProfileDialog);
document.querySelector("#cancel-profile").addEventListener("click", closeProfileDialog);
document.querySelector("#profile-overlay").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closeProfileDialog();
});
document.querySelector("#calendar-event-form").addEventListener("submit", saveCalendarEvent);
document.querySelector("#close-calendar-event").addEventListener("click", closeCalendarEventDialog);
document.querySelector("#cancel-calendar-event").addEventListener("click", closeCalendarEventDialog);
document.querySelector("#delete-calendar-event").addEventListener("click", deleteCalendarEvent);
document.querySelector("#calendar-event-overlay").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closeCalendarEventDialog();
});
document.querySelector("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!firebaseModules || !firebaseAuth) return;
  const form = new FormData(event.currentTarget);
  const button = document.querySelector("#login-button");
  button.disabled = true;
  setAuthStatus("Verificando acceso...");
  try {
    await firebaseModules.signInWithEmailAndPassword(firebaseAuth, form.get("email"), form.get("password"));
  } catch (error) {
    setAuthStatus(formatAuthError(error), true);
  } finally {
    button.disabled = false;
  }
});
document.querySelector("#reset-password").addEventListener("click", async () => {
  const emailInput = document.querySelector("#login-email");
  if (!firebaseModules || !firebaseAuth || !emailInput.reportValidity()) return;
  const button = document.querySelector("#reset-password");
  button.disabled = true;
  setAuthStatus("Solicitando el enlace de recuperación...");
  try {
    await firebaseModules.sendPasswordResetEmail(firebaseAuth, emailInput.value.trim());
    setAuthStatus("Si existe una cuenta con correo y contraseña para esa dirección, recibirás un enlace de recuperación. Si usas Google, continúa con Google.");
  } catch (error) {
    if (["auth/user-not-found", "auth/invalid-email"].includes(error?.code)) {
      setAuthStatus("Si existe una cuenta con correo y contraseña para esa dirección, recibirás un enlace de recuperación. Si usas Google, continúa con Google.");
    } else {
      setAuthStatus(formatAuthError(error), true);
    }
  } finally {
    button.disabled = false;
  }
});
document.querySelector("#signup-button").addEventListener("click", async () => {
  const formElement = document.querySelector("#login-form");
  if (!firebaseModules || !firebaseAuth || !formElement.reportValidity()) return;
  const form = new FormData(formElement);
  const button = document.querySelector("#signup-button");
  button.disabled = true;
  setAuthStatus("Creando la cuenta y enviando el correo de verificación...");
  try {
    const credential = await firebaseModules.createUserWithEmailAndPassword(
      firebaseAuth,
      form.get("email"),
      form.get("password")
    );
    await firebaseModules.sendEmailVerification(credential.user);
    await firebaseModules.signOut(firebaseAuth);
    setAuthStatus("Cuenta creada. Revisa tu correo, verifica la dirección y luego inicia sesión.");
  } catch (error) {
    setAuthStatus(formatAuthError(error), true);
  } finally {
    button.disabled = false;
  }
});
document.querySelector("#google-login").addEventListener("click", async () => {
  if (!firebaseModules || !firebaseAuth) return;
  const provider = new firebaseModules.GoogleAuthProvider();
  setAuthStatus(shouldUseGoogleRedirect() ? "Abriendo el acceso de Google en esta pestaña..." : "Abriendo el acceso de Google...");
  try {
    if (shouldUseGoogleRedirect()) {
      await firebaseModules.signInWithRedirect(firebaseAuth, provider);
      return;
    }
    await firebaseModules.signInWithPopup(firebaseAuth, provider);
  } catch (error) {
    if (error.code === "auth/popup-blocked") {
      try {
        setAuthStatus("El navegador bloqueó la ventana; continuando con Google en esta pestaña...");
        await firebaseModules.signInWithRedirect(firebaseAuth, provider);
        return;
      } catch (redirectError) {
        setAuthStatus(formatAuthError(redirectError), true);
        return;
      }
    }
    setAuthStatus(formatAuthError(error), true);
  }
});
document.querySelector("#resend-verification").addEventListener("click", async () => {
  if (!firebaseModules || !currentUser || currentUser.emailVerified) return;
  const button = document.querySelector("#resend-verification");
  button.disabled = true;
  try {
    await firebaseModules.sendEmailVerification(currentUser);
    setAuthStatus("Enviamos otro correo de verificación. Revisa también la carpeta de spam.");
  } catch (error) {
    setAuthStatus(formatAuthError(error), true);
  } finally {
    button.disabled = false;
  }
});
document.querySelector("#check-access").addEventListener("click", () => refreshAccessStatus());
document.querySelector("#retry-access").addEventListener("click", () => refreshAccessStatus(true));
document.querySelector("#gate-sign-out").addEventListener("click", async () => {
  if (!firebaseModules || !firebaseAuth) return;
  try {
    await signOutCurrentUser();
  } catch (error) {
    setAuthStatus(`No se pudo cerrar la sesión ni retirar el registro de avisos de este dispositivo: ${error.message}`, true);
  }
});
document.querySelector("#sign-out").addEventListener("click", async () => {
  if (!firebaseModules || !firebaseAuth) return;
  try {
    await signOutCurrentUser();
  } catch (error) {
    notify(`No se pudo cerrar la sesión ni retirar el registro de avisos de este dispositivo: ${error.message}`, true);
  }
});
document.querySelector("#close-modal").addEventListener("click", closeModal);
document.querySelector("#cancel-modal").addEventListener("click", closeModal);
modalOverlay.addEventListener("click", (event) => { if (event.target === modalOverlay) closeModal(); });
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (sidebar.classList.contains("is-open")) {
    closeMobileNavigation();
  } else if (!modalOverlay.hidden) closeModal();
  else if (!notificationOverlay.hidden) {
    notificationOverlay.hidden = true;
    document.querySelector("#notification-button").setAttribute("aria-expanded", "false");
    document.querySelector("#notification-button").focus({ preventScroll: true });
  }
  else if (!document.querySelector("#profile-overlay").hidden) closeProfileDialog();
  else if (!document.querySelector("#calendar-event-overlay").hidden) closeCalendarEventDialog();
});
document.querySelector("#menu-button").addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();
  const isOpen = sidebar.classList.toggle("is-open");
  event.currentTarget.setAttribute("aria-expanded", String(isOpen));
  const backdrop = document.querySelector("#mobile-sidebar-backdrop");
  if (backdrop) backdrop.hidden = !isOpen;
  document.body.classList.toggle("mobile-menu-open", isOpen);
});
document.querySelector("#sidebar-close").addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();
  closeMobileNavigation();
});
document.querySelector("#mobile-sidebar-backdrop").addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();
  closeMobileNavigation();
});
document.addEventListener("click", (event) => {
  if (!window.matchMedia("(max-width: 720px)").matches) return;
  if (!sidebar.classList.contains("is-open")) return;
  if (sidebar.contains(event.target) || event.target.closest("#menu-button")) return;
  closeMobileNavigation();
});

notificationSoundEnabled = readNotificationSoundPreference();
document.addEventListener("pointerdown", unlockSavedNotificationSound);
document.addEventListener("keydown", unlockSavedNotificationSound);
applyNucleoTheme(readNucleoTheme());
document.querySelectorAll(".theme-toggle").forEach((button) => button.addEventListener("click", toggleNucleoTheme));
animateAuthTitle();
assembleStartupPixels();
startAuthServiceAnimation();
initializeFirebaseAuth();

let deferredInstallPrompt = null;
const installButton = document.querySelector("#pwa-install");
const installStatus = document.querySelector("#pwa-install-status");
const isInstalled = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

if (isInstalled) {
  installButton.hidden = true;
  installStatus.hidden = true;
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installButton.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m0 0 5-5m-5 5-5-5M5 20h14" /></svg><span>Instalar NUKLEO 360</span>';
  installStatus.textContent = "Instálala para abrirla desde la pantalla de inicio, como una aplicación.";
});

installButton.addEventListener("click", async () => {
  if (!deferredInstallPrompt) {
    installStatus.textContent = "Android: abre el menú del navegador y elige «Instalar aplicación» o «Añadir a pantalla de inicio». iPhone/iPad: en Safari, toca Compartir y luego «Añadir a pantalla de inicio». En Windows: usa el icono Instalar de Chrome o Edge.";
    return;
  }

  deferredInstallPrompt.prompt();
  const { outcome } = await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installStatus.textContent = outcome === "accepted"
    ? "NUKLEO 360 se está instalando en tu dispositivo."
    : "Puedes instalarla cuando quieras desde el menú del navegador.";
});

window.addEventListener("appinstalled", () => {
  installButton.hidden = true;
  installStatus.hidden = true;
  deferredInstallPrompt = null;
});

const APP_VERSION = (window.ALMA_CONFIG && window.ALMA_CONFIG.appVersion) || "v1.0.0";
let swUpdateReady = false;

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").then((registration) => {
      registration.addEventListener("updatefound", () => {
        const installingWorker = registration.installing;
        if (!installingWorker) return;
        installingWorker.addEventListener("statechange", () => {
          if (installingWorker.state === "installed" && navigator.serviceWorker.controller) {
            swUpdateReady = true;
            render();
            notify("Hay una actualización de NUKLEO 360 disponible. Pulsa «Actualizar versión» para aplicarla.", false);
          }
        });
      }).catch(() => {});
    }).catch(() => {
      notify("La aplicación funciona, pero no se pudo activar el modo instalable sin conexión.", true);
    });
  });
}

const versionBadge = document.createElement("div");
versionBadge.className = "app-version-badge";
versionBadge.title = "Versión de NUKLEO 360";
versionBadge.textContent = `NUKLEO 360 · ${APP_VERSION}`;
if (swUpdateReady) {
  versionBadge.classList.add("is-update-ready");
  versionBadge.textContent = `NUKLEO 360 · ${APP_VERSION}  ·  ¡Actualización disponible!`;
}
versionBadge.addEventListener("click", () => {
  if (swUpdateReady) {
    swUpdateReady = false;
    window.location.reload();
  }
});
document.body.appendChild(versionBadge);
