from pathlib import Path
import unittest


ROOT = Path(__file__).resolve().parent


class SecurityCorrectionsTests(unittest.TestCase):
    def test_apps_script_get_returns_json_health_without_missing_admin_template(self):
        code = (ROOT / "google-apps-script" / "Code.gs").read_text(encoding="utf-8")
        do_get = code.split("function doGet(request)", 1)[1].split("function almaApiBridge(", 1)[0]
        self.assertIn('return jsonOutput_({', do_get)
        self.assertIn('service: "NUKLEO360 API"', do_get)
        self.assertIn("version: ALMA_BACKEND_VERSION", do_get)
        self.assertIn('createHtmlOutputFromFile("ApiBridge")', do_get)
        self.assertIn("setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)", do_get)

    def test_apps_script_bridge_restricts_parent_origin_and_uses_server_handler(self):
        bridge = (ROOT / "google-apps-script" / "ApiBridge.html").read_text(encoding="utf-8")
        code = (ROOT / "google-apps-script" / "Code.gs").read_text(encoding="utf-8")
        self.assertIn("const APP_ORIGINS = new Set([", bridge)
        self.assertIn('"https://ipe3ec.github.io"', bridge)
        self.assertIn('"https://corp360-admin-licencias.onrender.com"', bridge)
        self.assertIn("!APP_ORIGINS.has(event.origin)", bridge)
        self.assertIn('event.source !== window.top', bridge)
        self.assertIn("APP_ORIGINS.forEach((origin) =>", bridge)
        self.assertIn('window.top.postMessage({ type: "alma-bridge-ready" }, origin)', bridge)
        self.assertIn("google.script.run", bridge)
        self.assertIn("function almaApiBridge(data)", code)
        self.assertIn("handleAlmaManagementRequest_(data)", code)
        self.assertIn("handleRewardsRequest_(data)", code)

    def test_apps_script_bridge_accepts_nested_googleusercontent_frame_messages(self):
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        self.assertIn("function isAlmaApiBridgeSource(source)", app)
        self.assertIn("candidate.frames[index]", app)
        self.assertIn(r"/^https:\/\/(?:[a-z0-9-]+-)?script\.googleusercontent\.com$/", app)

    def test_calendar_helpers_do_not_override_apps_script_entry_point(self):
        calendar = (ROOT / "google-apps-script" / "Calendar.gs").read_text(encoding="utf-8")
        self.assertNotRegex(calendar, r"\bfunction\s+doGet\s*\(")

    def test_quote_global_names_avoid_apps_script_calendar_collisions(self):
        code = (ROOT / "google-apps-script" / "Code.gs").read_text(encoding="utf-8")
        self.assertNotIn("const SPREADSHEET_NAME", code)
        self.assertIn('const QUOTE_SPREADSHEET_NAME = "IPE3 - Cotizaciones";', code)
        self.assertIn("DriveApp.getFilesByName(QUOTE_SPREADSHEET_NAME)", code)
        self.assertNotIn("const DRIVE_FOLDER_NAME", code)
        self.assertIn('const QUOTE_DRIVE_FOLDER_NAME = "IPE3_Cotizaciones";', code)
        self.assertIn("DriveApp.getFoldersByName(QUOTE_DRIVE_FOLDER_NAME)", code)

    def test_quote_input_is_sanitized_and_attachment_limits_exist(self):
        code = (ROOT / "google-apps-script" / "Code.gs").read_text(encoding="utf-8")
        self.assertIn('safeSheetText_(data.nombre, 180)', code)
        self.assertIn("attachments.length > 5", code)
        self.assertIn("15 * 1024 * 1024", code)
        self.assertIn("quantity < 1 || quantity > 100000", code)

    def test_approved_users_and_admins_use_separate_lists(self):
        code = (ROOT / "google-apps-script" / "Code.gs").read_text(encoding="utf-8")
        self.assertIn("ALMA_APPROVED_EMAILS", code)
        self.assertIn("ALMA_ADMIN_EMAILS", code)
        self.assertIn("requireAlmaManagementAccess_", code)
        self.assertIn("requireAlmaManagementAdmin_", code)
        self.assertNotIn("properties.setProperty(\"ALMA_ADMIN_EMAILS\", approved", code)

    def test_ci_runs_both_python_suites(self):
        workflow = (ROOT / ".github" / "workflows" / "tests.yml").read_text(encoding="utf-8")
        self.assertIn("python3 -m unittest -v", workflow)
        self.assertIn("cd whatsapp-cloud-api", workflow)

    def test_role_separation_exists_in_backend_and_frontend(self):
        code = (ROOT / "google-apps-script" / "Code.gs").read_text(encoding="utf-8")
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        self.assertIn("ALMA_SUPERADMIN_EMAILS", code)
        self.assertIn("ALMA_TECHNICIAN_EMAILS", code)
        self.assertIn('return "superadmin"', code)
        self.assertIn('return "tecnico"', code)
        self.assertIn('return "usuario"', code)
        self.assertIn("applyRoleNavigation", app)
        self.assertIn("Usuario cliente", app)

    def test_role_navigation_handles_signed_out_users(self):
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        navigation = app.split("function applyRoleNavigation()", 1)[1].split(
            "function applyRoleTheme()", 1
        )[0]
        self.assertIn("const allowed = ROLE_VIEWS[currentRole] || [];", navigation)

    def test_terminal_uses_inline_confirmation(self):
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        self.assertIn("let serverCommandPending = \"\";", app)
        self.assertIn('data-action="confirm-server-command"', app)
        self.assertIn('data-action="cancel-server-command"', app)
        self.assertNotIn('window.confirm(`¿Ejecutar en Termux?', app)

    def test_mobile_navigation_keeps_workspace_visible(self):
        styles = (ROOT / "styles.css").read_text(encoding="utf-8")
        mobile = styles.split("@media (max-width: 720px)", 1)[1].split(
            "@media (max-width: 420px)", 1
        )[0]
        self.assertIn("width: min(248px, 58vw)", mobile)
        self.assertEqual(styles.count("width: min(248px, 58vw)"), 2)
        self.assertNotIn("width: min(248px, 72vw)", styles)
        self.assertNotIn("backdrop-filter: blur(2px)", mobile)
        self.assertIn("animation: none !important", styles)

    def test_server_control_uses_authenticated_workers_url(self):
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        config = (ROOT / "config.js").read_text(encoding="utf-8")
        worker = (ROOT / "workers" / "nukleo-realme" / "src" / "index.js").read_text(
            encoding="utf-8"
        )
        self.assertIn(
            'serverControlUrl: "https://nukleo-realme.ipe3ecuador.workers.dev"',
            config,
        )
        self.assertIn("Authorization: `Bearer ${await currentUser.getIdToken()}`", app)
        self.assertIn("jwtVerify(token, FIREBASE_JWKS", worker)
        self.assertIn("env.NUCLEO_REALME.fetch", worker)

    def test_logo_svg_embeds_the_current_nucleo_image(self):
        logo = (ROOT / "assets" / "nucleo360-logo.svg").read_text(encoding="utf-8")
        self.assertIn("data:image/jpeg;base64,", logo)
        self.assertNotIn('<circle cx="128"', logo)

    def test_superadmin_can_log_in_without_a_separate_admin_list(self):
        code = (ROOT / "google-apps-script" / "Code.gs").read_text(encoding="utf-8")
        self.assertIn(
            "!getAlmaManagementAdminEmails_().length && !getAlmaManagementSuperadmins_().length",
            code,
        )

    def test_customer_quotes_are_scoped_to_verified_email(self):
        code = (ROOT / "google-apps-script" / "Code.gs").read_text(encoding="utf-8")
        self.assertIn('ownerEmail: String(row[4] || "").trim().toLowerCase()', code)
        self.assertIn('String(quote.ownerEmail || "").trim().toLowerCase() === identity.email', code)
        self.assertIn("record.ownerEmail = identity.email", code)
        self.assertIn('record.status = "Nueva"', code)
        self.assertIn("Los clientes pueden enviar solicitudes nuevas, pero no modificar cotizaciones existentes.", code)
        self.assertIn('row[4] = safeSheetText_(record.ownerEmail || "", 254)', code)

    def test_each_role_has_a_separate_dashboard_and_restricted_controls(self):
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        styles = (ROOT / "styles.css").read_text(encoding="utf-8")
        self.assertIn('if (currentRole === "usuario") return renderClientDashboard();', app)
        self.assertIn('if (currentRole === "tecnico") return renderTechnicianDashboard();', app)
        self.assertIn('usuario: ["dashboard", "quotes"]', app)
        self.assertIn("document.querySelector(\"#import-button\").hidden = !isAdmin;", app)
        self.assertIn("document.querySelector(\"#export-button\").hidden = !isAdmin;", app)
        self.assertNotIn('superadmin: "administrator"', app)
        self.assertIn('body[data-role-theme="administrator"]', styles)
        self.assertIn('body[data-role-theme="client"]', styles)
        self.assertIn('body[data-role-theme="technician"]', styles)
        self.assertIn("--bg: #f3f5f7;", styles)
        self.assertIn("color-scheme: light;", styles)
        self.assertIn(".nav-item[hidden] { display: none; }", styles)

    def test_user_directory_is_superadmin_only_and_includes_request_statuses(self):
        code = (ROOT / "google-apps-script" / "Code.gs").read_text(encoding="utf-8")
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        index = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('if (action === "listAccessUsers")', code)
        self.assertIn("return listAlmaAccessUsers_();", code)
        self.assertIn("function listAlmaAccessUsers_()", code)
        self.assertIn("requireAlmaSuperadmin_(identity);", code)
        self.assertIn('superadmin: ["dashboard", "users"', app)
        self.assertIn('data-view="users"', index)
        self.assertIn('["Aprobada", "Pendiente", "Rechazada", "Sin acceso"]', app)

    def test_pending_access_requests_appear_before_admin_dashboard_metrics(self):
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        dashboard = app.split("function renderDashboard(", 1)[1].split("function renderClientRewardsPanel()", 1)[0]
        panel = '${["superadmin", "admin"].includes(currentRole) ? renderAccessRequestsPanel() : ""}'
        self.assertIn(panel, dashboard)
        preview_controls = '${currentRole === "superadmin" ? renderDashboardPreviewControls() : ""}'
        self.assertIn(preview_controls, dashboard)
        self.assertLess(dashboard.index(panel), dashboard.index(preview_controls))
        self.assertLess(dashboard.index(panel), dashboard.index('<section class="stats-grid dashboard-kpis"'))
        self.assertIn('accessRequestsLoading ? "…" : accessRequests.length', app)
        self.assertIn("requestSequence === accessRequestsRequestSequence && currentUser?.uid === userUid", app)

    def test_control_optic_licenses_are_checked_against_nukleo_development_records(self):
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        code = (ROOT / "google-apps-script" / "Code.gs").read_text(encoding="utf-8")
        management = (ROOT / "google-apps-script" / "Management.gs").read_text(encoding="utf-8")
        self.assertIn('if (data.type === "controlOpticoLicense")', code)
        self.assertIn('getProperty("CONTROL_OPTICO_LICENSE_SECRET")', code)
        self.assertIn('record.application || "").trim().toLocaleLowerCase() === "ipe3 control óptico"', code)
        self.assertIn('record.email || "").trim().toLowerCase() === email', code)
        self.assertIn('record.opticaId || "").trim() === opticaId', code)
        self.assertIn('String(record.opticaId || "").trim() === opticaId && (!email || matchesEmail)', management)
        self.assertIn('adminEmail: String(license.email || "").trim().toLowerCase()', management)
        self.assertIn('driveFolderId: 500', code)
        self.assertIn('clinicalSpreadsheetId: 500', code)
        self.assertIn('operationsSpreadsheetId: 500', code)
        self.assertIn('clinicalSpreadsheetId: 500', management)
        self.assertIn('operationsSpreadsheetId: 500', management)
        self.assertIn('license.status !== "Activa"', code)
        self.assertIn('license.paymentStatus !== "Pagado"', code)
        self.assertIn("extractGoogleDriveFolderId_(license.driveFolderId)", code)
        self.assertIn("extractGoogleSpreadsheetId_(license.clinicalSpreadsheetId)", code)
        self.assertIn("extractGoogleSpreadsheetId_(license.operationsSpreadsheetId)", code)
        self.assertIn('reason: "spreadsheets_missing"', code)
        self.assertIn('key: "clinicalSpreadsheetId"', app)
        self.assertIn('key: "operationsSpreadsheetId"', app)
        self.assertIn('label: "Correo de acceso / licencia"', app)
        self.assertIn('reason: "expired"', code)
        self.assertIn("CONTROL_OPTICO_LICENSE_SECRET", management)
        self.assertIn('action === "requestOpticaAccess"', management)
        self.assertIn('action === "listOpticaRequests"', management)
        self.assertIn("ALMA_Solicitudes_Opticas", management)
        self.assertIn('normalizedEmail.split("@")[0]', management)
        self.assertIn("function loadOpticaAccessRequests()", app)
        self.assertIn("Solicitudes nuevas de óptica", app)
        self.assertIn('key: "opticaId"', app)
        self.assertNotIn("CONTROL_OPTICO_API_URL", code)

    def test_client_primary_button_gradient_meets_wcag_aa_contrast(self):
        styles = (ROOT / "styles.css").read_text(encoding="utf-8")
        theme = styles.split('body[data-role-theme="client"] {', 1)[1].split("}", 1)[0]

        def luminance(color):
            channels = [int(color[index:index + 2], 16) / 255 for index in (1, 3, 5)]
            linear = [value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4 for value in channels]
            return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]

        for variable in ("--accent-start", "--accent-end"):
            color = theme.split(f"{variable}: ", 1)[1].split(";", 1)[0]
            ratio = 1.05 / (luminance(color) + 0.05)
            self.assertGreaterEqual(ratio, 4.5, f"White button text on {color} must meet WCAG AA contrast.")

    def test_client_rewards_panel_overrides_dark_theme_text_for_light_background(self):
        styles = (ROOT / "styles.css").read_text(encoding="utf-8")
        for rule in (
            'body[data-role-theme="client"] .client-rewards-panel {',
            'body[data-role-theme="client"] .client-rewards-message.is-error { color: #9c2c2c; }',
            'body[data-role-theme="client"] .client-rewards-refresh { color: #245f8e; }',
            'body[data-role-theme="client"] .client-rewards-history li small { color: #465466; }',
        ):
            self.assertIn(rule, styles)

    def test_login_text_colors_remain_light_if_client_theme_is_still_applied(self):
        styles = (ROOT / "styles.css").read_text(encoding="utf-8")
        gate = styles.split(".auth-gate {", 1)[1].split("}", 1)[0]
        self.assertIn("--text: #e7eef0", gate)
        self.assertIn("--muted: #aabcc1", gate)
        self.assertIn("--cyan: #78bdd0", gate)
        self.assertIn("color-scheme: dark", gate)

    def test_notification_count_updates_pwa_icon_badge_when_supported(self):
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        self.assertIn("function syncNotificationAppBadge()", app)
        self.assertIn("navigator.setAppBadge(count)", app)
        self.assertIn("navigator.clearAppBadge()", app)
        self.assertIn("syncNotificationAppBadge();", app)

    def test_notification_count_is_spoken_after_sound_is_enabled(self):
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        index = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("function announcePendingNotificationCount()", app)
        self.assertIn("window.speechSynthesis.speak(utterance)", app)
        self.assertIn("notificationAnnouncementPending = true;", app)
        self.assertIn("announcePendingNotificationCount();", app)
        self.assertIn("if (firstLoad || hasNewUnread)", app)
        self.assertIn("navigator.userActivation.hasBeenActive", app)
        self.assertIn('"No tienes notificaciones pendientes."', app)
        self.assertIn('"Tienes 1 notificación pendiente."', app)
        self.assertIn("Tienes ${notificationUnreadCount} notificaciones pendientes.", app)
        self.assertIn("Activar sonido y voz", index)

    def test_development_licenses_are_superadmin_only_and_price_checked(self):
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        index = (ROOT / "index.html").read_text(encoding="utf-8")
        role_view_lines = app.split("const ROLE_VIEWS =", 1)[1].split("const ROLE_LABELS", 1)[0].splitlines()
        role_views = {
            line.strip().split(":", 1)[0]: line
            for line in role_view_lines
            if ":" in line
        }
        self.assertIn('"development"', role_views["superadmin"])
        self.assertNotIn('"development"', role_views["admin"])
        self.assertIn("function renderDevelopment(query = \"\")", app)
        self.assertIn("IPE3 Control Óptico", app)
        self.assertIn("IPE3-Control_Optico", app)
        self.assertIn('data-view="development"', index)
        for plan_price in ("min: 240", "max: 300", "min: 380", "max: 480", "min: 650", "max: null"):
            self.assertIn(plan_price, app)
        for path in (
            ROOT / "google-apps-script" / "Management.gs",
            ROOT / "google-apps-script" / "Code.gs",
        ):
            code = path.read_text(encoding="utf-8")
            self.assertIn('development: "ALMA_Desarrollo"', code)
            self.assertIn('if (data.module === "development") requireAlmaSuperadmin_(identity);', code)
            self.assertIn("El periodo o precio no corresponde al plan seleccionado.", code)
            self.assertIn('billingPeriod: ["Mensual", "Anual", "Prueba"]', code)
            self.assertIn('paymentStatus: ["Pendiente", "Pagado", "Prueba"]', code)
            self.assertIn("Escribe un correo electrónico válido para el cliente.", code)
            self.assertIn("if (module === \"development\")", code)
            self.assertIn("Object.assign({}, records, { development: [] })", code)
            self.assertIn("Object.assign({}, data.records, { development: getAlmaManagementRecords_().development || [] })", code)
            self.assertNotIn("records: getAlmaManagementRecords_()", code)

    def test_superadmin_role_previews_use_demo_data_and_keep_permissions_separate(self):
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        self.assertIn('if (!isRolePreview && currentRole === "superadmin" && dashboardPreviewRole) return renderDashboardRolePreview();', app)
        self.assertIn("function createDashboardPreviewData()", app)
        self.assertIn("function renderDashboardRolePreview()", app)
        self.assertIn('data-role="${role.key}"', app)
        self.assertIn('data-action="exit-dashboard-preview"', app)
        self.assertIn('class="dashboard-role-preview-content" inert', app)
        self.assertIn('if (dashboardPreviewRole && !target.closest(".dashboard-preview-real-requests")) return;', app)
        self.assertIn('currentRole = originalRole;', app)
        self.assertIn("data = originalData;", app)
        self.assertIn('class="dashboard-preview-real-requests"', app)

    def test_pwa_rebranding_updates_install_name_and_role_preview_copy(self):
        index = (ROOT / "index.html").read_text(encoding="utf-8")
        manifest = (ROOT / "manifest.webmanifest").read_text(encoding="utf-8")
        self.assertIn('content="NUKLEO360"', index)
        self.assertIn("Bienvenido a NUKLEO360", index)
        self.assertIn('"short_name": "NUKLEO360"', manifest)
        self.assertIn("./assets/alma-192.png?v=5", manifest)
        self.assertIn("./assets/alma-512.png?v=5", manifest)
        self.assertIn("Previsualizar paneles", (ROOT / "app.js").read_text(encoding="utf-8"))
        self.assertNotIn("ALMA AI", index)

    def test_access_decisions_send_email_and_report_delivery_failures(self):
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        for path in (
            ROOT / "google-apps-script" / "Code.gs",
            ROOT / "google-apps-script" / "Management.gs",
        ):
            code = path.read_text(encoding="utf-8")
            self.assertIn("function authorizeAlmaEmailNotifications()", code)
            self.assertIn("MailApp.sendEmail({", code)
            self.assertIn("sendAlmaAccessDecisionEmail_(email, decision, role)", code)
            self.assertIn("result.notificationError", code)
        self.assertIn("result.notificationSent", app)
        self.assertIn("Enviamos una notificación a ${email}.", app)

    def test_role_notifications_are_private_and_use_authorized_assignees(self):
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        index = (ROOT / "index.html").read_text(encoding="utf-8")
        worker = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        self.assertIn('id="notification-button"', index)
        self.assertIn('managementRequest("listNotifications")', app)
        self.assertIn('managementRequest("markNotificationsRead"', app)
        self.assertIn("setInterval(() =>", app)
        for path in (
            ROOT / "google-apps-script" / "Code.gs",
            ROOT / "google-apps-script" / "Management.gs",
        ):
            code = path.read_text(encoding="utf-8")
            self.assertIn('if (action === "listNotifications")', code)
            self.assertIn('row[1] || "").trim().toLowerCase() === email', code)
            self.assertIn("getAlmaManagementTechnicians_()", code)
            self.assertIn("function dispatchAlmaRecordNotifications_", code)
            self.assertIn("function markAlmaNotificationsRead_", code)
        calendar = (ROOT / "google-apps-script" / "Calendar.gs").read_text(encoding="utf-8")
        self.assertIn("assigneeEmail", calendar)
        self.assertIn("dispatchAlmaCalendarNotification_", calendar)
        self.assertIn("getAlmaManagementTechnicians_().indexOf(assigneeEmail)", calendar)
        code = (ROOT / "google-apps-script" / "Code.gs").read_text(encoding="utf-8")
        self.assertIn("Nueva solicitud de cotización", code)
        self.assertIn("notifyAlmaAdminOperation_", code)
        self.assertIn("notificationInitialLoadComplete", app)
        self.assertIn("(firstLoad && notificationUnreadCount > 0) || hasNewUnread", app)
        self.assertIn("void registerPushAfterLogin()", app)
        self.assertIn('id="toggle-notification-sound"', index)
        self.assertIn('id="notification-pending-count"', index)
        self.assertIn("vibrate: [180, 90, 180]", worker)
        self.assertIn("silent: false", worker)

    def test_password_recovery_uses_individual_firebase_reset_links(self):
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        index = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('sendPasswordResetEmail(firebaseAuth, emailInput.value.trim())', app)
        self.assertIn('id="reset-password"', index)
        self.assertIn("Si usas Google, continúa con Google.", app)
        self.assertNotIn("123456789", app)

    def test_firebase_deletion_is_server_authorized_and_preserves_business_data(self):
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        functions = (ROOT / "functions" / "index.js").read_text(encoding="utf-8")
        rules = (ROOT / "firestore.rules").read_text(encoding="utf-8")
        self.assertIn('httpsCallable(firebaseFunctions, "deleteAlmaFirebaseUser")', app)
        self.assertIn("verifyCaller(request, request.data?.idToken)", functions)
        self.assertIn('callAppsScript("revokeAccessForFirebaseDeletion"', functions)
        self.assertIn("getAuth().deleteUser(target.uid)", functions)
        self.assertIn("removeUserPushTokens(target.uid)", functions)
        self.assertIn("No puedes eliminar tu propia cuenta.", functions)
        self.assertIn("No se puede eliminar al último superadministrador.", (ROOT / "google-apps-script" / "Code.gs").read_text(encoding="utf-8"))
        self.assertIn("allow read, write: if false;", rules)
        self.assertNotIn("deleteAlmaManagementRecord_", functions)

    def test_push_tokens_are_server_only_and_background_notifications_open_the_app(self):
        app = (ROOT / "app.js").read_text(encoding="utf-8")
        functions = (ROOT / "functions" / "index.js").read_text(encoding="utf-8")
        worker = (ROOT / "service-worker.js").read_text(encoding="utf-8")
        code = (ROOT / "google-apps-script" / "Code.gs").read_text(encoding="utf-8")
        self.assertIn("Notification.requestPermission()", app)
        self.assertIn('httpsCallable(firebaseFunctions, "registerAlmaPushToken")', app)
        self.assertIn('httpsCallable(firebaseFunctions, "unregisterAlmaPushToken")', app)
        self.assertIn("crypto.timingSafeEqual", functions)
        self.assertIn("sendEachForMulticast", functions)
        self.assertIn('self.addEventListener("push"', worker)
        self.assertIn('self.addEventListener("notificationclick"', worker)
        self.assertIn("ALMA_PUSH_SECRET", code)
        self.assertIn("authorizeAlmaPushNotifications", code)


if __name__ == "__main__":
    unittest.main()
