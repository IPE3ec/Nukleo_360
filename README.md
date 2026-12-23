# NUKLEO 360 · IPE3 Engineering

Portal progresivo (PWA) de IPE3 Engineering para Windows y Android, con paneles separados para administración, clientes y técnicos. Incluye seguimiento de cotizaciones, operaciones de campo y gestión interna según el perfil autorizado.

## Registro de actualizaciones

### 22 de diciembre de 2026

- **Léeme primero** se amplió a bitácora central e incorpora el manual completo dentro de la vista administrativa; el botón vuelve a cargar ambos documentos.
- Se registró el estado verificado de NUKLEO 360 (8765), producción (8000), staging (8001) y Control Óptico local (8100). Ollama (11434) continúa sin instalarse.
- Se documentó el flujo desde el inicio de sesión hasta los backends y la responsabilidad de cada servidor/proyecto, distinguiendo la fuente oficial de datos de las APIs de transición.

- Se añadió **Léeme primero** para mostrar resumen, cambios y pendientes; el documento fuente es `LEEME_PRIMERO.md` y debe actualizarse después de cada cambio funcional o despliegue.
- Se ordenó alfabéticamente el menú y se renovó la caché estática de la PWA.
- Por Tailscale, NUKLEO 360 (8765), producción (8000), staging (8001) y Control Óptico local (8100) respondieron en la verificación. Ollama (11434) no está instalado en Termux.

## Estado confirmado hasta el 22 de diciembre de 2026

Este documento describe el estado real del proyecto. Las partes que todavía
requieren despliegue o autorización se indican como pendientes. La guía breve
para usuarios está en `LEEME_PRIMERO.md`.

## Flujo de extremo a extremo

1. **Interfaz:** el navegador o la PWA descarga los archivos estáticos de NUKLEO 360 desde Render. Render entrega HTML, CSS, JavaScript y recursos; no ejecuta `server.py` ni conserva los datos de gestión.
2. **Identidad:** la persona inicia sesión con Firebase Authentication. El frontend obtiene un ID token y consulta el estado de acceso; una cuenta nueva verificada puede enviar una solicitud para aprobación y asignación de rol.
3. **Operaciones de negocio:** el frontend envía las acciones de gestión por el puente `ApiBridge.html` a Apps Script. El puente `postMessage` limita los orígenes y llama a `google.script.run`; Apps Script vuelve a validar identidad y rol antes de leer o cambiar datos. Si `nukleoApiUrl` está configurada, un conjunto limitado de acciones puede pasar por FastAPI; es una API de transición, no la fuente oficial de los datos de negocio.
4. **Persistencia:** clientes, proyectos, actividades, equipos, gastos, productos y cotizaciones se mantienen en las hojas compartidas de Google Sheets/Apps Script. Firestore se usa para los registros de licencias de aplicaciones y otras funciones explícitas; las reglas bloquean el acceso directo del navegador. Las recompensas usan sus hojas propias.
5. **Avisos:** Firebase Functions administra el registro de tokens push y la entrega de avisos. Apps Script decide los eventos y destinatarios autorizados. Las notificaciones dependen de la configuración y permisos del dispositivo.
6. **Control remoto del Realme:** la interfaz de servidores envía solicitudes al Worker de Cloudflare con token Firebase. El Worker verifica origen e identidad y las reenvía por la conexión privada al servidor NUKLEO local en `127.0.0.1:8765`. El servidor acepta llamadas locales o desde Tailscale, sirve catálogos/archivos locales y expone estado y control de servicios.
7. **Aplicación local frente a publicada:** el `server.py` del Realme sirve la copia local de la PWA y sus funciones de archivos; Render sirve otra copia estática desde el repositorio. Un cambio en GitHub no sincroniza automáticamente los archivos de Termux.
8. **Control Óptico:** es otra aplicación y otro backend. Su usuario se autentica con Firebase; `ControlOptico.gs` valida en el servidor identidad, rol, licencia y sucursal, y guarda datos clínicos/operativos en las hojas privadas de esa óptica. NUKLEO 360 controla la licencia, pero ALMA no guarda las fichas clínicas.
9. **WhatsApp:** el conector recibe el webhook de Meta, valida su firma, consulta el agente de Apps Script y envía la respuesta a Meta. El puente todavía no está desplegado ni conectado al número comercial.

### Límites de confianza del servidor Realme

`server.py` restringe sus rutas de API a conexiones locales o Tailscale, pero no valida por sí mismo el rol de Firebase. El Worker añade verificación de token para el acceso web remoto; el acceso directo por Tailscale depende de la ACL privada. La interfaz oculta controles a otros perfiles, pero eso no sustituye la barrera de red. Mantén la ACL de Tailscale restringida a dispositivos de confianza y no expongas la terminal, el servidor a la LAN, puertos del router ni Funnel.

## Qué hace cada servidor y proyecto

- **`Nukleo_360` (repositorio principal):** fuente del frontend PWA, `server.py`, Apps Script de NUKLEO, Firebase Functions, Worker, conector de WhatsApp, utilidades locales y pruebas.
- **Render `corp360-admin-licencias`:** publica el frontend estático principal por HTTPS. No ejecuta servicios Python locales, no aloja documentos del Realme y no reemplaza Apps Script.
- **`google-apps-script/`:** backend de NUKLEO. `Code.gs` enruta cotizaciones, gestión, recompensas y licencias; `Management.gs` valida acceso/roles y mantiene módulos; `Firestore.gs` accede a licencias en Firestore. Google Sheets sigue siendo la fuente oficial de datos de gestión.
- **`functions/`:** Firebase Functions para operaciones protegidas de identidad y notificaciones push; usa Firestore para tokens. No sustituye el backend de negocio de Apps Script.
- **`workers/nukleo-realme/`:** puerta autenticada de Cloudflare hacia el Realme. Valida el origen y el token ID Firebase antes de usar la conexión privada al puerto 8765.
- **`server.py` en `Nukleo_360` (Realme, 8765):** sirve la PWA local; consulta el catálogo de archivos de empresa, la lectura de proformas y el catálogo de precios local; informa estado del teléfono y controla servicios. Los documentos quedan en su carpeta original. Su API solo acepta localhost/Tailscale.
- **`servidor-gt` (Realme, 8000):** API FastAPI de agentes y transición de funciones de acceso/gestión de NUKLEO360. Usa SQLite privada separada para la transición; no es la fuente oficial de producción. Sus rutas de agentes requieren token y las rutas NUKLEO validan Firebase.
- **`servidor-gt-staging` (Realme, 8001):** copia de ensayo de FastAPI con base privada separada; permite comprobar cambios sin escribir en la SQLite de producción. No la confundas con el backend oficial de Google Sheets/Apps Script.
- **`IPE3-Control_Optico` (Realme, 8100 local y Render público):** frontend independiente y su archivo `ControlOptico.gs`. Atiende pacientes, agenda, recetas, laboratorio, inventario, ventas y finanzas por óptica/sucursal. Las hojas clínicas y operativas son privadas y separadas de ALMA. La publicación de cambios a `ControlOptico.gs` requiere desplegar una versión nueva de Apps Script.
- **`extract_distributor_catalog.py`:** utilidad OCR local para candidatos del catálogo Tecnoglobal; procesa archivos de la computadora y no publica los documentos fuente.
- **`whatsapp-cloud-api/`:** servicio webhook de WhatsApp. El código está preparado, pero el despliegue y la conexión comercial siguen pendientes.

Los puertos 8000/8001 no significan que FastAPI haya reemplazado a Google Sheets. Producción y staging son componentes de transición con almacenamiento separado; conserva Apps Script/Sheets como fuente canónica hasta una migración explícita, completa y validada.

### Aplicaciones y cuentas

- La cuenta autorizada para infraestructura IPE3 es `ipe3ecuador@gmail.com`.
- `data.opticasgm@gmail.com` es una cuenta de prueba de Control Óptico.
- El frontend de NUKLEO360 se publica en
  `https://corp360-admin-licencias.onrender.com`.
- El frontend de Control Óptico se publica en
  `https://corp360-opticas.onrender.com`.
- La cuenta de prueba ya inició sesión en Control Óptico y abrió la licencia
  existente `Opticas_GM_CO_IPE3_0001-2027`.
- `ALMA` pertenece al backend de IPE3/NUKLEO360. No se debe usar como hoja
  clínica ni como hoja operativa de una óptica.

### Servidor Realme

- `~/server-projects/Nukleo_360/server.py` está instalado y activo en el
  puerto `8765`.
- `/api/server/status` responde HTTP 200 por Tailscale.
- La pestaña **NUKLEO360 → Servidores** muestra memoria, almacenamiento,
  temperatura, procesos y el puerto `8765`.
- El túnel nombrado `ipe3-realme-server` está conectado en Cloudflare.
- El Worker `nukleo-realme.ipe3ecuador.workers.dev` devuelve el estado del
  servidor con autorización Firebase y CORS.
- El token vigente del túnel se guarda solo en
  `~/.cloudflared/ipe3-realme-server-token`.
- El servidor de producción `servidor-gt` está activo en el puerto `8000`.
- El staging `servidor-gt-staging` respondió en el puerto `8001` con HTTP 200
  en `/api/v1/health` durante la verificación del 22 de diciembre de 2026.
- Control Óptico local respondió en el puerto `8100` durante esa verificación;
  la publicación real usa Render para el frontend y Apps Script para el backend.

### Arranque automático

- La computadora tiene el servicio de usuario
  `realme-nukleo-autostart.service`, habilitado con `linger`.
- El script `~/.local/bin/realme-nukleo-watchdog.sh` verifica el puerto `8765`
  y ejecuta el arranque por Termux si el servidor está caído.
- Se verificó con un reinicio real: después de reconectar el USB, el servidor
  volvió a responder HTTP 200.
- Esta solución depende de que el PC esté encendido y el cable USB conectado.
- El arranque exclusivamente desde el teléfono mediante Termux:Boot todavía
  no se considera resuelto en este ColorOS.

### Control Óptico

- El frontend publicado está actualizado.
- El backend activo de Apps Script todavía necesita confirmar/cargar el
  `ControlOptico.gs` actualizado antes de probar registros nuevos.
- El proyecto local `~/server-projects/IPE3-Control_Optico` contiene el
  frontend y `ControlOptico.gs`; no debe confundirse con ALMA.
- La licencia actual de la cuenta de prueba permite abrir el dashboard.
- El flujo de registro nuevo sigue bloqueado hasta publicar el backend
  actualizado que reconoce `registerOpticaProfile`.

## Proyectos alojados en el Realme

### `server-projects/Nukleo_360`

- Proyecto principal de NUKLEO360.
- Contiene el frontend PWA, `server.py`, Apps Script, Functions y pruebas.
- `server.py` escucha en `8765` y permite control remoto desde NUKLEO360.
- Contiene el catálogo local, documentos y utilidades de OCR.
- No reemplaza Apps Script: Google Sheets sigue siendo la fuente oficial de
  datos de negocio.

### `server-projects/servidor-gt`

- API FastAPI de producción en el puerto `8000`.
- Contiene el panel de agentes y la API de transición de NUKLEO360.
- Usa SQLite privada para pruebas de acceso, roles y importación no destructiva.
- No es la fuente oficial de datos de producción.
- El token se guarda en `~/.local/share/servidor-gt/api-token`.

### `server-projects/servidor-gt-staging`

- Copia de staging del FastAPI preparada para el puerto `8001`.
- Se usa para pruebas sin alterar el servidor de producción.
- Respondió HTTP 200 en `/api/v1/health` el 22 de diciembre de 2026.

### `server-projects/IPE3-Control_Optico`

- Frontend de Control Óptico y archivo `ControlOptico.gs`.
- Respondió en el puerto `8100` durante la verificación del 22 de diciembre de 2026.
- La publicación real usa Render para el frontend y Apps Script para el
  backend.
- No contiene datos clínicos ni hojas de producción.

## Cómo activar los servicios

Todos los comandos se ejecutan dentro de Termux.

### NUKLEO360 local

```sh
cd ~/server-projects/Nukleo_360
nohup python3 server.py >>~/nukleo360-local.log 2>&1 &
```

Verificar:

```sh
curl -sS http://127.0.0.1:8765/api/server/status
```

### Servidor de producción

```sh
cd ~/server-projects/servidor-gt
nohup env SERVER_API_TOKEN="$(cat ~/.local/share/servidor-gt/api-token)" \
  python3 -m uvicorn core_orquestador.main:app \
  --host 100.95.106.61 --port 8000 \
  >>~/servidor8000.log 2>&1 &
```

### Servidor staging

```sh
cd ~/server-projects/servidor-gt-staging
nohup python3 -m uvicorn core_orquestador.main:app \
  --host 100.95.106.61 --port 8001 \
  >>~/servidor-gt-staging-8001.log 2>&1 &
```

### Control Óptico local

```sh
nohup python3 -m http.server 8100 --bind 0.0.0.0 \
  --directory ~/server-projects/IPE3-Control_Optico \
  >>~/control_optico.log 2>&1 &
```

### Túnel Cloudflare

```sh
nohup env TUNNEL_TOKEN="$(cat ~/.cloudflared/ipe3-realme-server-token)" \
  cloudflared tunnel run >>~/.local/state/nukleo360/cloudflared.log 2>&1 &
```

### Ollama

```sh
nohup env OLLAMA_HOST=127.0.0.1:11434 ollama serve \
  >>~/ollama.log 2>&1 &
```

Ollama no estaba instalado en el Realme/Termux durante la verificación del
22 de diciembre de 2026, por lo que el puerto `11434` permanece apagado y el
modelo `qwen3:1.7b` no está disponible allí. Cuando Ollama se instale y
configure, el agente local no debe ejecutar comandos, acceder a archivos ni
modificar datos.

## Flujo de licencias de Control Óptico

1. La óptica se registra en Control Óptico y confirma el correo de Firebase.
2. Control Óptico envía `registerOpticaProfile` al backend de NUKLEO360 con el nombre de la óptica, responsable y teléfono.
3. NUKLEO360 registra esos datos en `ALMA_Solicitudes_Opticas`; el alta no concede acceso por sí sola.
4. El superadministrador abre **Desarrollo → Solicitudes nuevas de óptica**.
5. En **Nuevo licencia**, el superadministrador completa cliente, correo de acceso e `opticaId`, y confirma **Crear base de demo**.
6. El Apps Script de NUKLEO copia las plantillas clínica y operativa a una carpeta privada por óptica en el Drive operativo de IPE3, genera sus URLs e IDs y activa la demo por diez días.
7. Las URLs/IDs de carpeta y hojas se guardan en `almaLicenses` de Firestore. El formulario no pide que se peguen manualmente.
8. Control Óptico consulta la licencia por correo e `opticaId`; el correo verificado del cliente sigue separado de la cuenta que aloja las hojas.
9. Tras confirmar el pago, el superadministrador edita el plan y guarda. Apps Script copia los datos actuales de las hojas demo a una carpeta privada definitiva, conserva intacta la demo y actualiza los IDs de la licencia.
10. El backend permite una licencia única, activa, vigente, pagada y con recursos válidos; también permite una demo gratuita válida. Al pasar el décimo día, bloquea la demo.

Las plantillas maestras no son las bases de trabajo: cada óptica recibe sus propias copias privadas. No se crea una base SQL ni un proyecto Apps Script separado por óptica; las operaciones se ejecutan desde el Apps Script de NUKLEO autorizado para la cuenta operativa de IPE3. El cliente accede a Control Óptico con su correo verificado y no necesita conocer el correo operativo ni tener acceso directo a las hojas.

El código del botón y la provisión está preparado localmente, pero no desplegado. Antes de usarlo en producción, configura las propiedades y sigue los pasos de autorización indicados en [Crear bases privadas para las ópticas](#crear-bases-privadas-para-las-ópticas).

### Datos que debe guardar el proyecto de la óptica

- `opticaId`
- Carpeta privada de Drive asignada a esa óptica
- ID de la hoja de historias clínicas
- ID de la hoja de operaciones
- Correo del administrador
- Persona de contacto
- Teléfono
- Estado y vigencia de la licencia

### Campos del formulario de licencia

- Aplicación: fijo en `IPE3 Control Óptico`, no editable en el frontend ni aceptado diferente por el backend.
- Cliente/óptica, persona de contacto, correo y teléfono: se toman de la solicitud y quedan no editables al preparar la licencia.
- Correo de acceso: es la dirección verificada que el cliente usó para iniciar sesión; no se genera una cuenta de correo nueva.
- `opticaId`: se captura en el formulario; carpeta y hojas se generan al crear la base de demo. No se crea un proyecto Apps Script independiente por óptica.
- Plan, precio, fechas, estado y pago: los administra el superadministrador.

## Pendiente antes de producción

1. Publicar una nueva versión de `ControlOptico.gs` en Apps Script.
2. Confirmar `FIREBASE_WEB_API_KEY`, `NUKLEO_API_URL` y
   `CONTROL_OPTICO_LICENSE_SECRET`.
3. Crear una cuenta de prueba nueva y probar el registro completo.
4. Configurar las cuatro propiedades `CONTROL_OPTICO_*` para el correo ejecutor, la carpeta raíz privada y ambas plantillas.
5. Ejecutar `authorizeControlOpticaProvisioning`, comprobar que el Apps Script se ejecuta con la cuenta operativa correcta y volver a desplegarlo con permisos de Drive.
6. Probar creación de demo, bloqueo al vencer y copia pagada con datos QA aislados; verificar que la demo queda intacta y que las carpetas no se comparten.
7. Desactivar los despliegues antiguos de Apps Script.
8. Resolver el arranque automático solo desde el teléfono, sin depender del PC.

## Precauciones

- No guardar tokens, claves de servicio, contraseñas ni secretos en Git,
  archivos públicos, `config.js`, HTML o conversaciones.
- No usar ALMA como hoja clínica u operativa de Control Óptico.
- No usar datos reales de pacientes en QA.
- Antes de cambiar el backend, exportar copias privadas de las hojas.
- No borrar el respaldo TAR original hasta verificar la migración completa.
- No reiniciar el teléfono sin confirmación explícita.
- No abrir puertos del router ni usar Tailscale Funnel.

## Publicación en Render

El archivo `render.yaml` configura NUKLEO 360 como **Render Static Site** con el nombre sugerido `corp360-admin-licencias`. Al crear el Blueprint desde este repositorio y la rama `main`, Render publica el frontend en una URL HTTPS `onrender.com`; el nombre exacto depende de su disponibilidad. Los Static Sites gratuitos no se duermen, así que no tienen el arranque en frío de los Web Services. Render solo aloja archivos estáticos: las operaciones de gestión y las licencias siguen pasando por Apps Script y Firestore.

El control remoto del Realme usa `https://nukleo-realme.ipe3ecuador.workers.dev`, una URL gratuita y estable de Cloudflare Workers. El Worker usa una unión VPC con el túnel nombrado `ipe3-realme-server` y reenvía las solicitudes al servidor local `127.0.0.1:8765`. Solo acepta el origen HTTPS de NUKLEO 360 y exige un token ID de Firebase del usuario autorizado; no uses la URL rápida `*.trycloudflare.com` como configuración permanente. El código del Worker está en `workers/nukleo-realme`.

Después de crear el sitio, agrega su dominio real a Firebase Authentication → **Authorized domains**. El puente `google-apps-script/ApiBridge.html` permite `https://corp360-admin-licencias.onrender.com`; si Render asigna otro hostname, actualiza esa lista de orígenes antes de publicar Apps Script. También agrega el dominio de Control Óptico a Firebase Authentication.

Las funciones que dependen de `server.py` y de archivos locales de esta computadora (documentos, proformas y catálogo OCR local) no se trasladan al Static Site. No publiques esos archivos ni expongas el servidor local para habilitarlas.

## Estado de la conexión

La interfaz ya está preparada para iniciar sesión con Firebase y leer/escribir datos compartidos en Google Sheets mediante el Google Apps Script existente. **La conexión aún requiere configuración y publicación manual**: no se inventan credenciales ni se afirma que el backend esté desplegado. Hasta completar esos pasos, el acceso queda bloqueado.

El backend usa el correo verificado de Firebase y roles configurados en Apps Script. Las solicitudes pendientes guardan en `ALMA_Solicitudes` el correo verificado, nombre, fechas y decisión; nunca se guardan contraseñas. Al aprobar, el administrador asigna un perfil: administración gestiona todos los módulos, el perfil técnico accede a proyectos, actividades y equipos, y el cliente consulta únicamente cotizaciones vinculadas a su correo y puede enviar nuevas solicitudes. Las cotizaciones se vinculan usando la columna de correo que ya existe en `Cotizaciones`; no se mueven columnas. Clientes, proyectos, actividades, gastos y equipos se guardan en hojas `ALMA_*`. El campo de valor estimado se agrega al final de `Cotizaciones`, sin mover sus columnas actuales. Las acciones de gestión se registran en `ALMA_Auditoria`.

## Configurar Firebase y Apps Script

1. En Firebase Console → **Authentication → Sign-in method**, habilita **Email/Password** y **Google**. En **Authentication → Settings → Authorized domains**, añade `ipe3ec.github.io`, `corp360-admin-licencias.onrender.com` y `corp360-opticas.onrender.com` cuando existan (y `localhost` si pruebas localmente). Google crea la cuenta de Firebase en el primer acceso; no hay que registrarla aparte.
2. En `config.js`, reemplaza los valores `REEMPLAZAR_*` por la configuración web de Firebase. Conserva el `apiUrl` de Apps Script. La configuración web de Firebase es pública; **no pongas contraseñas, claves de servicio ni credenciales privadas en este archivo**.
3. En el editor de Apps Script, reemplaza el contenido de `Code.gs` con el archivo local `google-apps-script/Code.gs` y añade `Firestore.gs` con `google-apps-script/Firestore.gs` y `GoogleContacts.gs` con `google-apps-script/GoogleContacts.gs`. Reemplaza también el contenido de `Calendar.gs` con `google-apps-script/Calendar.gs` (o créalo si no existe), y crea el archivo HTML `ApiBridge.html` con `google-apps-script/ApiBridge.html`. `Calendar.gs` debe contener solo los auxiliares de calendario, no una copia antigua de `Code.gs` con un `doGet` duplicado. El archivo completo conserva las rutas `alma`, `rewards` y cotizaciones, y añade `management`; `ApiBridge.html` permite que NUKLEO 360 se comunique con Apps Script sin una solicitud CORS del navegador. **No añadas también `Management.gs`** si reemplazaste `Code.gs`, pues duplicaría funciones. Si prefieres conservar el archivo actual, añade `Management.gs`, `Firestore.gs`, `GoogleContacts.gs` y `Calendar.gs` como archivos separados y agrega solo la ruta `management` antes de la ruta de cotizaciones en `doPost`.
4. En **Configuración del proyecto → Propiedades del script**, define:
   - `FIRESTORE_PROJECT_ID`: `ipe3-engineering`.
   - `FIREBASE_WEB_API_KEY`: la clave web del proyecto Firebase, necesaria para verificar el token.
   - `ALMA_ADMIN_EMAILS`: correos autorizados separados por comas. Si no está definida, el backend usa `REWARD_ADMIN_EMAILS`.
   - `ALMA_APPROVED_EMAILS`: se administra automáticamente al aprobar solicitudes y contiene correos autorizados como clientes, sin privilegios administrativos.
   - `ALMA_SUPERADMIN_EMAILS`: usuarios con acceso total y capacidad exclusiva para asignar perfiles administrativos.
   - `ALMA_TECHNICIAN_EMAILS`: técnicos autorizados para proyectos, actividades y equipos.
   - `ALMA_GOOGLE_CALENDAR_ID`: ID del calendario compartido de IPE3. Comparte ese calendario con la cuenta propietaria de Apps Script con permiso para editar eventos.
   - `ALMA_GOOGLE_CONTACTS_ACCOUNT_EMAIL`: correo de la cuenta corporativa dedicada a Google Contacts. Debe coincidir con la cuenta que ejecuta la Web App; evita sincronizar por error una agenda personal.
   - `ALMA_CALENDAR_TIME_ZONE`: opcional; usa `America/Guayaquil` si no se define.
   - `ALMA_QUOTE_BANK_NAME`, `ALMA_QUOTE_BANK_TYPE`, `ALMA_QUOTE_BANK_ACCOUNT`, `ALMA_QUOTE_BANK_HOLDER` y `ALMA_QUOTE_PAYMENT_NOTE`: datos privados predeterminados del cotizador. Solo los administradores autorizados los consultan al abrir el cotizador; no los escribas en `app.js`, `config.js` ni en otros archivos publicados. Si no se configuran, los campos se pueden llenar manualmente.
   - `REWARD_ADMIN_EMAILS`: correos separados por comas autorizados para administrar el programa de puntos. Puede coincidir con `ALMA_ADMIN_EMAILS`.
   - `SPREADSHEET_ID`: conserva el valor existente si ya está configurado. Si falta, el código existente del cotizador puede crear y registrar la hoja.
5. En Apps Script, ejecuta `authorizeAlmaCalendarAccess` una vez desde el editor y acepta el permiso de Google Calendar. Ejecuta también `authorizeAlmaEmailNotifications` y acepta el permiso para enviar correos. Luego guarda y vuelve a implementar la aplicación web como una versión nueva, ejecutándola con la cuenta de IPE3 y conservando la URL `/exec` configurada en `config.js`. Publicar GitHub Pages no actualiza Apps Script: las solicitudes de acceso, la bandeja de notificaciones y los correos solo funcionarán después de guardar, autorizar y desplegar esta versión del backend. El acceso de gestión usa el puente `ApiBridge.html` y `google.script.run`, por lo que no requiere desplegar `almaApi` en Cloud Functions; el puente limita mensajes a los orígenes permitidos en `APP_ORIGINS` y Apps Script conserva la validación del token y los roles. NUKLEO 360 guarda avisos privados por destinatario en `ALMA_Notificaciones`; el botón de campana revisa nuevos avisos cada 30 segundos. Si hay avisos sin leer, la ventana de notificaciones se abre al ingresar y al llegar avisos nuevos. Cada dispositivo debe permitir las notificaciones push; el sonido dentro de la PWA se activa desde esa ventana. Con la PWA en segundo plano, el sonido y la vibración dependen del navegador, el sistema operativo y los ajustes del teléfono; la aplicación web no puede forzar el volumen ni anular el modo silencioso. Los cambios de clientes, cotizaciones, proyectos, actividades, gastos, equipos, productos y citas de calendario generan avisos dentro de NUKLEO 360; importaciones masivas y restauraciones producen un único resumen para los demás administradores. El formulario público de cotización avisa al equipo administrador. El correo se reserva para eventos importantes, como solicitudes nuevas, cambios de estado, asignaciones y cambios de citas. Los avisos de cotización se dirigen al equipo administrador o al cliente asociado; proyectos, actividades y equipos se notifican al técnico asignado solo si el campo de responsable contiene el correo de un técnico autorizado. Las citas de calendario tienen un campo opcional **Correo del técnico asignado**, que debe coincidir con una cuenta técnica autorizada para recibir avisos. En la decisión de acceso se informa al solicitante por correo y se crea un aviso en NUKLEO 360. Los correos de aprobación/rechazo incluyen el rol cuando corresponde y el enlace de la aplicación; nunca envían contraseñas ni PIN. La ruta `management` verifica el token y el correo verificado de Firebase; `bootstrap`, la lista de solicitudes y las decisiones requieren además un administrador autorizado. Solo `accessStatus` y `requestAccess` están disponibles para cuentas autenticadas verificadas que aún no son administradoras. La ruta pública existente de cotizaciones sigue teniendo su comportamiento actual; no compartas la URL como si fuera una contraseña.

Para sincronizar Google Contacts en ambas direcciones, habilita **People API** en el proyecto de Google Cloud asociado a Apps Script y agrega los alcances `https://www.googleapis.com/auth/contacts` y `https://www.googleapis.com/auth/script.external_request` al manifiesto `appsscript.json`, sin quitar los alcances existentes. Define `ALMA_GOOGLE_CONTACTS_ACCOUNT_EMAIL` con el correo corporativo dedicado y asegúrate de que la Web App se ejecute como esa cuenta. Ejecuta `authorizeAlmaGoogleContactsAccess` desde el editor de Apps Script y acepta los permisos; luego vuelve a implementar la aplicación web. El botón de Clientes muestra la cuenta validada y una vista previa antes de sincronizar. Se intercambian nombre, empresa, correo y teléfono; no se borran contactos. Los datos ambiguos o editados en ambos lados se dejan para revisión manual.

Para la publicación en Render, `ApiBridge.html` permite tanto `https://ipe3ec.github.io` como `https://corp360-admin-licencias.onrender.com`; si el hostname asignado es distinto, actualiza la lista exacta de orígenes antes de desplegar Apps Script.

Para Firestore, crea la base de datos en modo Native en `ipe3-engineering`, habilita Cloud Firestore API y concede `Cloud Datastore User` (`roles/datastore.user`) a la cuenta que ejecuta la Web App de Apps Script. En el manifiesto actual de Apps Script, agrega el alcance `https://www.googleapis.com/auth/datastore` sin quitar los alcances existentes; vuelve a autorizar el proyecto. La llamada usa el token OAuth de Apps Script y IAM, no una clave de servicio ni una credencial en Render. Las reglas de Firestore mantienen el acceso directo desde navegador bloqueado.

Antes de cambiar la fuente de licencias, exporta y guarda una copia privada de `ALMA_Desarrollo`. Ejecuta `previewAlmaDevelopmentLicenseMigration` desde el editor de Apps Script y revisa los conteos; si hay registros inválidos o conflictos, no continúes hasta resolverlos. Después de verificar el respaldo, ejecuta `migrateAlmaDevelopmentLicensesToFirestore`. La migración solo agrega documentos faltantes, no sobrescribe conflictos ni elimina la hoja fuente, y hace una comprobación al final. Mantén `ALMA_Desarrollo` como respaldo hasta verificar el acceso de QA. Desde que se publique este backend, el panel y Control Óptico usan `almaLicenses` en Firestore como fuente vigente.

6. Para registrarse con correo, escribe el correo y una contraseña personal, usa **Crear cuenta** y confirma el correo desde el mensaje que recibas. Para entrar con Google por primera vez, usa **Continuar con Google**; esa identidad no tiene una contraseña independiente de NUKLEO 360. Si olvidaste una contraseña de correo/contraseña, escribe el correo y usa **¿Olvidaste tu contraseña?** para recibir un enlace individual de Firebase. NUKLEO 360 no genera ni envía claves compartidas o predeterminadas. Tras verificar la identidad, NUKLEO 360 guarda la solicitud automáticamente; una persona administradora puede asignarle un perfil desde **Panel de administrador → Solicitudes de acceso**. La persona solicitante puede tocar **Revisar mi solicitud** cuando se apruebe.

El **panel de administrador** ofrece la gestión completa y la asignación de perfiles con acentos fucsia neón. Las solicitudes de acceso pendientes aparecen al inicio del resumen operativo de administración y superadministración, con una cantidad visible y controles para actualizar la lista. El **superadministrador** conserva el tema azul oscuro original y tiene además la pestaña **Usuarios**, con el directorio de correos, perfiles y estados aprobados, pendientes y rechazados; incluye las cuentas autorizadas en las propiedades de Apps Script. El **panel técnico** concentra proyectos, actividades y equipos, sin acceso a cotizaciones, clientes ni datos financieros, con acentos verde neón. El **panel del cliente** usa una paleta clara blanca, azul, negra y gris, y muestra únicamente solicitudes cuyo correo coincida con el correo verificado de Firebase; permite enviar cotizaciones nuevas, pero no cambiar su estado ni el valor estimado. Las cotizaciones registradas en el sistema aparecerán al cliente solo si incluyen ese mismo correo. Cada rol ve únicamente sus opciones de navegación. El tema se activa después de verificar la cuenta y confirmar su rol; no se consulta el rol mientras se escribe el correo. El formulario requiere contraseña; si NUKLEO 360 abre una sesión sin pedirla, Firebase restauró una sesión guardada en ese navegador. **Salir** cierra esa sesión. No se almacenan PIN ni huellas: el acceso biométrico seguro requeriría integrar passkeys/WebAuthn y validar sus credenciales en el servidor. La pantalla de acceso y los paneles enlazan de vuelta al [sitio público de IPE3 Engineering](https://ipe3ec.github.io/engineering/).

No compartas contraseñas de Firebase, credenciales de Google ni archivos de servicio. Si cambian las propiedades del script, revisa la implementación activa y publica una versión nueva cuando corresponda.

El panel del cliente también muestra **Mis puntos**: después de aceptar el aviso de uso de datos, permite consultar el saldo, el progreso y los movimientos recientes, y solicitar el canje. El backend calcula 1 punto por cada USD 10 pagados y registrados por un administrador; 50 puntos permiten solicitar mantenimiento preventivo básico de un equipo en Quito, sujeto a confirmación, sin repuestos ni traslados fuera de Quito. La solicitud reserva los puntos mientras está pendiente. Para que funcione, Apps Script debe tener las rutas `rewards` actualizadas, `REWARD_ADMIN_EMAILS` configurado y las hojas `Miembros` y `Movimientos` accesibles. La carga o resolución administrativa de recompensas sigue siendo una operación del backend, no una pantalla de administración nueva.

## Eliminar cuentas y recibir avisos push

Estas funciones requieren desplegar Cloud Functions en el proyecto `ipe3-engineering`; GitHub Pages por sí solo no puede borrar usuarios de Firebase ni enviar notificaciones cuando la PWA está cerrada.

1. Instala Node.js 20 y Firebase CLI, inicia sesión con una cuenta autorizada para administrar el proyecto y confirma que la consola Firebase tiene facturación habilitada para Cloud Functions. Crea la base de datos Firestore si todavía no existe.
2. Desde la raíz del proyecto ejecuta `firebase functions:secrets:set ALMA_PUSH_SECRET` y guarda un secreto aleatorio largo en el administrador de contraseñas de IPE3. Nunca lo pongas en `config.js`, GitHub ni en el chat. Después ejecuta `firebase deploy --only firestore:rules,functions`. En el primer despliegue, Firebase CLI pedirá el parámetro `ALMA_API_URL`; introduce la URL `/exec` de Apps Script que usa `config.js`.
3. En Firebase Console → **Cloud Messaging → Web configuration**, crea/consulta el certificado Web Push y copia su clave pública VAPID a `firebase.vapidKey` en `config.js`. `messagingSenderId` ya está configurado. La clave VAPID es pública; el secreto `ALMA_PUSH_SECRET` no lo es.
4. Actualiza primero el backend activo: reemplaza `Code.gs` con su versión local actual (o actualiza `Management.gs` si mantuviste el archivo completo existente), conserva `Calendar.gs` y vuelve a implementar `/exec` si ese despliegue no incluye las nuevas rutas. Luego configura en Apps Script → **Configuración del proyecto → Propiedades del script**:
   - `ALMA_PUSH_URL`: URL HTTPS completa de `sendAlmaPush`.
   - `ALMA_PUSH_SECRET`: el mismo secreto guardado en Firebase Secret Manager.
   Ejecuta `authorizeAlmaPushNotifications` desde el editor de Apps Script y acepta el permiso de solicitudes externas. Conserva las propiedades actuales y la URL `/exec`.
5. Despliega Firestore Rules junto con las Functions. Las reglas bloquean el acceso directo desde el navegador; los tokens se administran solo desde las funciones del servidor. No crees colecciones públicas para guardarlos.
6. Cada usuario aprobado abre **Notificaciones → Permitir avisos del sistema** y acepta el permiso del navegador. La entrega requiere conexión, permiso y soporte Web Push del dispositivo. El sonido depende de los ajustes del sistema operativo/navegador; NUKLEO 360 no puede forzarlo. Si cambia un secreto, actualiza ambos lados y reautoriza Apps Script.

En **Usuarios y accesos**, el superadministrador puede eliminar cuentas de Firebase Authentication. La operación verifica su rol en Apps Script, impide borrarse a sí mismo o eliminar al último superadministrador, revoca el acceso y quita sus tokens push antes de borrar la identidad. No elimina cotizaciones ni otros registros comerciales. Si falla a mitad de camino, el mensaje indica que el acceso pudo quedar revocado y permite reintentar.

El botón **Calendario** consulta y administra citas del calendario compartido configurado. Las citas creadas desde NUKLEO 360 se pueden editar o eliminar; los otros eventos del calendario se muestran como solo lectura. **Mi perfil** permite cambiar el nombre y la URL HTTPS de la foto en el perfil de Firebase; no modifica el perfil de Google. En Clientes, **Giro de negocio** admite sugerencias y valores personalizados.

## Instalar NUKLEO 360 en celular o computadora

NUKLEO 360 es una PWA: no hace falta crear ni instalar un APK separado. En Android, abre el sitio HTTPS en Chrome y usa **Instalar aplicación** o **Añadir a pantalla de inicio**. En iPhone o iPad, abre el sitio en Safari, toca **Compartir** y elige **Añadir a pantalla de inicio**. En Windows, usa el icono **Instalar** de Chrome o Edge. La aplicación instalada recibe las actualizaciones al volver a conectarse. Si ya estaba instalada, elimina el acceso anterior y vuelve a instalarla si el nombre o el icono no se actualizan automáticamente.

El modo sin conexión conserva la interfaz, pero iniciar sesión, sincronizar con Google Sheets y usar Google Calendar requiere conexión a internet.

En navegadores y dispositivos compatibles, los avisos sin leer también se reflejan como distintivo numérico en el icono de la PWA. La disponibilidad y presentación dependen del sistema operativo y del lanzador; el contador dentro de la campana sigue disponible en la aplicación.

En cada dispositivo, abre la campana y activa **sonido y voz** una vez. Al iniciar la aplicación, NUKLEO 360 leerá cuántos avisos están pendientes; el audio y el distintivo del icono dependen de la compatibilidad, la instalación de la PWA y los permisos del sistema.

## Desarrollo y licencias de aplicaciones

La pestaña **Desarrollo** solo está disponible para el superadministrador. Permite crear la base privada de demo y registrar licencias mensuales/anuales, el correo de inicio de sesión, `opticaId`, IDs generados de Drive/Sheets, precio acordado, vigencia y estado de pago. Las licencias vigentes se guardan en la colección `almaLicenses` de Firestore; `ALMA_Desarrollo` se conserva como respaldo de migración. Es un registro administrativo: no procesa cobros automáticamente.

- **Básico / Emprendedor:** $240–$300 USD al año.
- **Profesional / Estándar:** $380–$480 USD al año.
- **Multi-Sucursal / Clínica:** desde $650 USD al año.

El precio mensual lo fija y registra el superadministrador; no hay una tarifa mensual predeterminada. Los precios anuales conservan los rangos por plan. Los registros anuales existentes se leen como anuales aunque no tengan los nuevos campos de periodo/precio.

El backend de Apps Script debe actualizarse con `google-apps-script/Management.gs` o con el `Code.gs` combinado antes de usar estos cambios en producción. La validación del servidor limita el módulo y las operaciones de licencias al superadministrador, valida las fechas de demo y bloquea demos vencidas. El código preparado en este cambio todavía no está publicado.

El enlace anterior `login.html` redirige a la entrada actual (`index.html`).

## Control de licencias de Control Óptico

NUKLEO 360 es la autoridad de licencias. El registro vigente vive en `almaLicenses` de Firestore. Cada licencia de Control Óptico debe incluir el correo de inicio de sesión, el ID exacto de la óptica (`opticaId`), la carpeta (`driveFolderId`) y los IDs de las hojas clínica y operativa. El correo se compara con el correo verificado del usuario que inicia sesión; no está ligado a la cuenta propietaria de las hojas. El backend responde con acceso permitido solo para una licencia única, activa, vigente y con recursos válidos: una licencia pagada o una demo gratuita válida de exactamente 10 días. La decisión falla cerrada ante licencia faltante, duplicada, vencida, impaga o sin hojas.

El endpoint servidor-a-servidor de NUKLEO 360 requiere la propiedad `CONTROL_OPTICO_LICENSE_SECRET`, de al menos 32 caracteres aleatorios. El mismo secreto debe estar guardado en las propiedades del Apps Script de Control Óptico; nunca debe aparecer en HTML, JavaScript público o `api-config.json`. Configura además `FIREBASE_WEB_API_KEY` y `NUKLEO_API_URL` en Control Óptico. Cuando una cuenta verificada inicia sesión en Control Óptico sin una licencia asociada a su correo, Control Óptico registra una solicitud en `ALMA_Solicitudes_Opticas`; el superadministrador la consulta en **Desarrollo → Solicitudes nuevas de óptica** y prepara el registro de licencia. El registro de solicitud por sí solo no activa nada: el superadministrador inicia la demo desde **Crear base de demo** después de configurar y desplegar la provisión. Actualiza/despliega el `Code.gs` combinado o `Management.gs` de NUKLEO 360 antes de conectar el servicio de Control Óptico.

### Crear bases privadas para las ópticas

En **Desarrollo → Nuevo licencia**, el superadministrador puede elegir **Crear base de demo**. Apps Script copia las dos plantillas de Google Sheets en una carpeta privada por óptica, activa una demo de diez días y completa en Firestore las URLs e IDs de carpeta y hojas. Al cambiar una demo a un plan pagado con pago confirmado, **Guardar registro** pide confirmación, copia las hojas con sus datos a una carpeta pagada nueva y actualiza las URLs/IDs de la licencia; la copia demo queda intacta. Las hojas no se comparten con el correo de acceso del cliente: Control Óptico obtiene los IDs a través del backend.

Antes de desplegar, configura en **Apps Script → Configuración del proyecto → Propiedades del script**:

- `CONTROL_OPTICO_STORAGE_ACCOUNT_EMAIL`: cuenta que debe ejecutar la implementación de Apps Script.
- `CONTROL_OPTICO_BASE_FOLDER_ID`: carpeta raíz propiedad de esa cuenta, privada y dedicada a las bases; no uses una carpeta pública ni compartida con clientes.
- `CONTROL_OPTICO_CLINICAL_TEMPLATE_ID`: ID de la plantilla nativa de Google Sheets de historias clínicas.
- `CONTROL_OPTICO_OPERATIONS_TEMPLATE_ID`: ID de la plantilla nativa de Google Sheets de operaciones.

El proyecto debe ejecutarse como la cuenta operativa configurada y tener acceso a la carpeta raíz y ambas plantillas. Ejecuta `authorizeControlOpticaProvisioning` desde el editor de Apps Script para conceder/verificar permisos de Drive; después publica una nueva versión de la implementación. Si la carpeta raíz no es privada, el servidor rechazará la operación. No ingreses el correo de almacenamiento en el formulario del cliente ni compartas con él la carpeta.

Una petición `GET` a la URL `/exec` de NUKLEO 360 debe devolver JSON con el estado del servicio. Si devuelve HTML, revisa que `Calendar.gs` no conserve un `doGet` duplicado antiguo, actualiza ambos archivos con las versiones locales y publica una versión nueva en la implementación activa, conservando su URL.

**No consideres validado el bloqueo de acceso en producción hasta sincronizar y probar el Apps Script activo.** La URL del frontend ya está configurada, pero el proyecto de Apps Script debe tener los archivos actuales `Code.gs` y `Calendar.gs`, las propiedades servidoras correctas y una nueva versión desplegada en la implementación activa. La aprobación y el pago se administran en NUKLEO 360; no actives la óptica hasta verificar la licencia y el pago. Desactiva los despliegues anteriores de Apps Script antes de usar datos reales.

Las fichas clínicas se escriben en la pestaña `Pacientes` de la hoja clínica asignada. La configuración y la agenda usan las pestañas `Configuración` y `Citas` de la hoja operativa. NUKLEO 360 valida la licencia y entrega los IDs al backend; no recibe nombres, diagnósticos ni historias clínicas. Las pestañas para recetas, evolución, exámenes, contactología y adjuntos están creadas, pero sus operaciones aún no están implementadas en la interfaz.

## Ejecutar en la computadora

Los service workers y la instalación PWA requieren HTTPS o `localhost`; no abras `index.html` directamente como archivo. Desde esta carpeta ejecuta:

```sh
python3 server.py
```

Abre `http://127.0.0.1:8765`. El servidor escucha en todas las interfaces para aceptar conexiones por Tailscale, pero solo permite solicitudes HTTP desde localhost y direcciones IPv4/IPv6 de Tailscale; bloquea conexiones desde la red LAN. El backend no valida el rol Firebase: los controles de superadministrador de la interfaz son del lado del cliente, así que cualquier dispositivo autorizado por la ACL de Tailscale puede llamar directamente a la API, incluida la terminal remota. Limita esa ACL a dispositivos de confianza. Una vez configurado el backend y Firebase, ingresa con una cuenta autorizada. Para instalar la interfaz en Android, publícala en un hosting HTTPS y añade ese dominio a Firebase.

En Termux Android, si el CLI de Tailscale no está disponible, inicia el servidor con `NUCLEO_TAILSCALE_IP`, `NUCLEO_TAILSCALE_DNS_NAME` y `NUCLEO_TAILSCALE_PEERS` para mostrar la conectividad conocida. `NUCLEO_LISTENING_PORTS` puede listar puertos adicionales separados por comas; el puerto `8765` siempre se considera activo mientras el servidor está en ejecución.

El superadministrador puede abrir **Previsualizar paneles** desde su resumen para revisar las vistas de administrador, cliente y técnico. Son previsualizaciones de solo lectura con datos ficticios; no cambian el rol, no consultan registros reales ni ejecutan acciones en Firebase o Apps Script. Para validar flujos reales, usa cuentas de prueba autorizadas para cada perfil.

## Cotizador de proformas (administración)

Versión del módulo: **v1.1.0** (cambios locales; pendiente de publicar).

En **Cotizador**, los perfiles administrador y superadministrador pueden completar una proforma desde cero o usar **Plantilla Excel** y **Cargar Excel**. El servicio cotizado ofrece sugerencias; el nombre del cliente permite elegir clientes habituales y completar RUC/ubicación si hay datos; la ubicación se puede buscar en Google Maps; y cada lema cambia al crear una nueva proforma. En **Equipo / servicio y detalle** se pueden elegir servicios o productos del catálogo aprobado y se completa el precio cuando el producto tiene uno. La plantilla contiene las hojas `Datos` (campo y valor) y `Detalle` (cantidad, equipo/servicio, detalle del mantenimiento y precio unitario con IVA incluido). También se reconocen encabezados comunes como `Producto`, `Descripción`, `Cantidad`, `Precio unitario`, `Valor` y `Total`; si solo se importa un total de línea, se calcula el precio unitario a partir de la cantidad. Revisa y corrige la información y los importes antes de generar la proforma.

El archivo Excel se lee localmente en el navegador; no se envía al Apps Script ni se almacena en el servidor. El lector se carga desde SheetJS cuando se usa por primera vez y requiere conexión a internet. Los datos bancarios predeterminados se cargan de las propiedades privadas de Apps Script; la imagen QR es opcional y solo forma parte de la proforma abierta en esa sesión. **Generar PDF** abre el diálogo de impresión del navegador: elige **Guardar como PDF** y tamaño de papel **A4**. El PDF no se envía automáticamente por correo ni se guarda en NUKLEO 360. La plantilla admite archivos de hasta 10 MB y 150 filas de equipos o servicios.

## Documentos locales

El catálogo usa `ALMA_COMPANY_ROOT` para localizar la carpeta local de IPE3. Define la variable antes de iniciar el servidor:

```sh
ALMA_COMPANY_ROOT="/ruta/local/a/IPE3" python3 server.py
```

En Windows PowerShell: `$env:ALMA_COMPANY_ROOT="C:\ruta\local\IPE3"; python server.py`. El servidor muestra nombres, carpetas, tipo y tamaño; permite abrir PDFs e imágenes y descargar Office. Los originales no se copian ni modifican. Se excluyen `CREDENCIALES`, archivos temporales y nombres que parecen contener claves o códigos de acceso.

Al usar el catálogo con sesión autorizada, NUKLEO 360 envía a Sheets únicamente los nombres de las carpetas directas de `ADMINISTRATIVO/CLIENTES` y `PROYECTOS`, para crear registros iniciales “Por revisar”. En **Clientes**, **Actualizar desde proformas** analiza localmente proformas PDF y Excel; tras confirmación, completa teléfonos/correos vacíos y guarda como fecha de registro la fecha más antigua identificada en las proformas del cliente. Solo reemplaza una fecha de registro si la nueva es anterior; `createdAt` conserva la fecha técnica del registro. Las fechas y contactos ambiguos, diferentes o sin cliente coincidente se omiten para revisión. La columna **Trabajos realizados** cuenta proyectos vinculados al cliente cuyo estado sea **Completado**; proyectos sin cliente asociado no se pueden atribuir. La lista permite filtrar por estado y rango de fecha de registro. No se suben archivos ni su contenido completo. Se requiere `pdftotext` para leer PDF. El servidor escucha en todas las interfaces para aceptar conexiones por Tailscale; solo permite solicitudes HTTP desde localhost y direcciones de Tailscale, por lo que estos documentos no están disponibles desde la LAN ni desde un sitio publicado.

## Catálogo de precios Tecnoglobal

El extractor `extract_distributor_catalog.py` procesa localmente las imágenes y páginas PDF de la carpeta de precios de Tecnoglobal en Descargas. Requiere Tesseract con inglés y español, `pdfinfo`, `pdftoppm` y Pillow. Ejecútalo desde esta carpeta con `python3 extract_distributor_catalog.py`; genera `data/tecnoglobal-products.json`, que se mantiene fuera del repositorio. La lectura OCR es experimental y no se debe considerar exacta.

Con `python3 server.py` en ejecución, el Resumen muestra por separado los productos aprobados en Sheets y las fichas OCR locales. En **Productos**, la pestaña **Catálogo local** permite buscar y consultar candidatos, precios y fichas fuente; **Revisión manual** muestra los casos dudosos para corregirlos y aprobarlos. La tabla de Google Sheets permanece separada: un cero allí significa que aún no hay productos sincronizados, no que falte el catálogo local. **Importar listos a Sheets** agrega únicamente candidatos con código y precio de alta confianza; excluye los casos dudosos y los códigos con precios distintos. El precio de venta se calcula como costo distribuidor × 1,30, antes de IVA. Los archivos y el JSON no se suben; solo los productos aprobados se guardan en Google Sheets. La revisión y las fichas fuente solo funcionan en esta computadora. Si la interfaz indica que el servidor está desactualizado, detén la instancia anterior de `server.py` y vuelve a ejecutar `python3 server.py`.

Para guardar productos en Sheets, el Apps Script activo debe incluir la versión actual de `google-apps-script/Code.gs` con la ruta `management` y el módulo `products`; copia el archivo completo y vuelve a implementar una versión nueva según los pasos de configuración anteriores.

## Preparación de WhatsApp Business Cloud API

El puente inicial está en `whatsapp-cloud-api/`. Recibe mensajes de texto entrantes de Meta, verifica la firma del webhook, consulta los agentes Gemini existentes en Apps Script y responde por WhatsApp. Usa caché temporal (hasta seis horas) para conservar hasta ocho mensajes recientes por remitente y evitar reprocesar eventos; esta caché puede expirar y no es un historial permanente. **El puente todavía no está desplegado ni conectado a Meta; no se ha enviado ningún mensaje ni migrado el número comercial.**

1. En Apps Script, reemplaza `Code.gs` por el archivo local `google-apps-script/Code.gs`, conserva las propiedades existentes y añade `WHATSAPP_BRIDGE_SECRET` en **Configuración del proyecto → Propiedades del script**. Usa un secreto aleatorio de al menos 32 caracteres. Vuelve a implementar la aplicación web y conserva su URL `/exec`.
2. En Meta for Developers, crea una app de prueba con el producto WhatsApp. Usa el número de prueba que proporciona Meta y agrega tu propio teléfono como destinatario de prueba. Anota el **Phone Number ID**; no retires ni migres todavía el número comercial de IPE3.
3. En Google Cloud, elige un proyecto con facturación habilitada, activa Cloud Run y Secret Manager, y almacena allí `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET`, `WHATSAPP_ACCESS_TOKEN` y `ALMA_WHATSAPP_BRIDGE_SECRET`. El último debe coincidir con `WHATSAPP_BRIDGE_SECRET` de Apps Script. No guardes estos valores en archivos del proyecto, en `config.js` ni en el chat.
4. Despliega `whatsapp-cloud-api/` como servicio Cloud Run con acceso público para los webhooks de Meta. Configura como variables `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_GRAPH_API_VERSION` (una versión vigente de Graph API) y `ALMA_API_URL` (la URL `/exec` de Apps Script). Concede a la identidad del servicio Cloud Run permiso de lectura de esos secretos.
5. En la configuración de WhatsApp de Meta, registra `https://<URL-del-servicio>/webhook` como callback y el mismo `WHATSAPP_VERIFY_TOKEN`; suscríbete al campo `messages`. Meta verificará el callback con `GET` y enviará eventos firmados con el secreto de la app.
6. Prueba escribiendo desde el teléfono de prueba agregado en Meta. El endpoint `/healthz` comprueba que Cloud Run responde. Revisa los registros del servicio si algo falla; el código no registra el texto ni el teléfono del cliente.

Esta primera etapa solo responde a mensajes entrantes. El seguimiento automático de proformas y las plantillas proactivas de WhatsApp no están activados. Antes de agregarlos hay que definir consentimiento y bajas, plantillas aprobadas, frecuencia de seguimiento, horarios, duración de visitas y confirmaciones. Las solicitudes que necesitan una persona tampoco generan todavía una notificación a un agente humano. El calendario del CRM se configura por separado en los pasos anteriores. No conectes el número comercial hasta validar todas las pruebas.

## Datos, respaldos y límites

- Los datos de negocio se comparten por la hoja de cálculo configurada; las operaciones requieren sesión verificada y autorización administrativa.
- Si el navegador conserva registros de la versión local anterior, NUKLEO 360 pide permiso antes de copiarlos a Sheets y solo borra la copia del navegador después de una migración exitosa.
- Los respaldos JSON contienen todos los registros que el usuario puede ver. Importarlos combina o actualiza registros por ID; no elimina cotizaciones existentes.
- Descarga respaldos manualmente y guárdalos de manera privada. Apps Script registra las operaciones de gestión en `ALMA_Auditoria`.
- El modo sin conexión conserva los recursos estáticos de la PWA; no permite consultar ni editar registros sin conexión.
- Los módulos de gastos e inventario son registros operativos básicos; no sustituyen contabilidad ni una gestión formal de activos.
- Las cotizaciones recibidas desde el sitio se conservan como historial: se pueden editar y actualizar, pero no eliminar desde NUKLEO 360.
- Los agentes de NUKLEO 360 usan Gemini desde Apps Script. La conexión de WhatsApp requiere completar los pasos de configuración anteriores.
