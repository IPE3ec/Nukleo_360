# Léeme primero · Bitácora central de NUKLEO 360

**Última actualización:** 23 de diciembre de 2026. Esta pestaña reúne el registro de cambios, la guía general, el estado operativo y los pendientes. El manual técnico completo se muestra más abajo para administración y superadministración.

## Qué es y qué hace NUKLEO 360

NUKLEO 360 es el portal progresivo de IPE3 Engineering para web, Windows, Android y iPhone. Permite gestionar clientes, cotizaciones y proformas, proyectos, actividades, calendario, gastos, equipos, productos, documentos locales, usuarios y herramientas de desarrollo. Integra Firebase para identidad, Apps Script y Google Sheets para operaciones compartidas, y Firestore para algunas funciones. Las opciones disponibles dependen del perfil autorizado.

- **Administración:** gestión operativa, solicitudes y permisos según el rol.
- **Técnico:** acceso a proyectos, actividades y equipos asignados, sin acceso a finanzas o clientes.
- **Cliente:** consulta sus cotizaciones asociadas a su identidad verificada; no altera estados ni valores estimados.
- **Superadministración:** herramientas adicionales de usuarios, desarrollo y estado de servidores.

Control Óptico es un sistema distinto. No se deben guardar datos clínicos u operativos de ópticas en ALMA.

## Flujo de punta a punta

1. NUKLEO se descarga como PWA estática desde Render; Render no ejecuta el servidor Python local.
2. Firebase Authentication verifica la cuenta. El frontend envía un ID token junto con cada operación protegida.
3. Apps Script valida la identidad y el rol; Google Sheets guarda los datos de gestión y Firestore mantiene las licencias de aplicaciones. Algunas acciones de transición pueden pasar por FastAPI.
4. Firebase Functions administra ciertas operaciones de cuenta y avisos push.
5. Para gestionar el Realme, el Worker de Cloudflare comprueba origen y token Firebase y reenvía la solicitud por la conexión privada a `server.py` en 8765. La copia local de Termux es independiente del sitio Render.
6. Control Óptico tiene frontend y backend separados y hojas privadas por óptica; no usa ALMA para fichas clínicas.

## Qué hace cada proyecto

- **`Nukleo_360`:** frontend principal, backend local `server.py`, código de Apps Script, Functions, Worker, pruebas y utilidades.
- **Render:** entrega la PWA estática; no ejecuta procesos Python ni hospeda los archivos locales.
- **Apps Script + Sheets:** autorizan y procesan operaciones de NUKLEO; Sheets es la fuente oficial para los módulos de gestión.
- **Firestore + Functions:** licencias de aplicaciones, tokens push y operaciones de identidad/notificaciones.
- **`server.py` (8765):** PWA local, catálogos/documentos locales, proformas, estado del Realme y control de servicios; API solo local/Tailscale.
- **`servidor-gt` (8000) y staging (8001):** APIs FastAPI de transición/agentes con SQLite privada separada; no sustituyen Sheets ni Apps Script.
- **`IPE3-Control_Optico` (8100 local / Render):** aplicación aparte para clínica y gestión de ópticas, con su propio Apps Script y hojas privadas.
- **Worker Cloudflare:** acceso web autenticado al servidor local del Realme.
- **`whatsapp-cloud-api`:** puente de webhook a los agentes de Apps Script; pendiente de despliegue y conexión.
- **Extractor OCR:** procesamiento local de catálogos Tecnoglobal; los archivos fuente no se suben.

## Proyectos alojados en el Realme

- **`server-projects/Nukleo_360`:** proyecto principal de NUKLEO 360. Contiene el frontend PWA, `server.py`, Apps Script, Functions, pruebas, catálogo local, documentos y utilidades de OCR. `server.py` escucha en `8765` y permite control remoto desde NUKLEO 360. No reemplaza Apps Script: Google Sheets sigue siendo la fuente oficial de datos de negocio.
- **`server-projects/servidor-gt`:** API FastAPI de producción en el puerto `8000`, con el panel de agentes y la API de transición de NUKLEO 360. Usa SQLite privada para pruebas de acceso, roles e importación no destructiva y no es la fuente oficial de datos de producción.
- **`server-projects/servidor-gt-staging`:** copia de staging del FastAPI preparada para el puerto `8001`, utilizada para pruebas sin alterar el servidor de producción.
- **`server-projects/IPE3-Control_Optico`:** frontend de Control Óptico y archivo `ControlOptico.gs`. La publicación real usa Render para el frontend y Apps Script para el backend. No contiene datos clínicos ni hojas de producción.

Los comandos completos de activación y verificación de estos servicios están documentados en [`README.md`](README.md#cómo-activar-los-servicios). Todos los comandos se ejecutan dentro de Termux; no se deben copiar tokens o secretos en la documentación.

El manual técnico, incluidas las rutas de datos y los límites de seguridad, aparece más abajo para los perfiles administrativos.

## Bitácora de cambios confirmados

- Se creó la base de datos `clientes` en PostgreSQL local (Termux, puerto 5433) con 49 clientes migrados desde 262 PDFs de la carpeta `ADMINISTRATIVO/CLIENTES`.
- Se agregaron endpoints CRUD en `server.py` para la tabla `clientes`:
  - `GET /api/server/clientes` — listar todos (con filtro `?search=`) o uno por ID (`/api/server/clientes/:id`)
  - `POST /api/server/clientes` — crear cliente
  - `PUT /api/server/clientes/:id` — actualizar cliente
  - `DELETE /api/server/clientes/:id` — eliminar cliente
- Se corrigió `run_shell()` para aceptar variable `env` y aumentar el límite de output a 2 MB.
- Se corrigió `read_battery_status()` que faltaba su declaración `def`.

- Se corrigió la detección de puertos en Termux: ahora el probe activo también prueba la IP local (Tailscale) además de 127.0.0.1, por lo que se detectan los servicios en puertos 8000 y 8001.
- Se añadió un botón **Copiar bitácora** en la pestaña Léeme primero para copiar el contenido de la bitácora al portapapeles.

### 28 de diciembre de 2026 · Servidores, SQL Server y registro SRI de cédulas

- Se corrigió el fallo de `os.getloadavg()` en Android/Termux que impedía que `/api/server/status` respondiera (la función no existe en Termux; ahora devuelve `null`).
- Se agregó la pestaña **SQL Server** para superadministradores con:
  - Importador de padrón SRI en formato CSV (modos **Añadir** y **Reemplazar**). Los registros se acumulan sin borrar los existentes.
  - Búsqueda de cédulas/RUC por identificación (10 dígitos de cédula o 13 de RUC) con resultados en tabla.
  - Tarjetas de estado: conectado/sin datos, total de registros en base.
- La base de datos PostgreSQL `sri_registry` en el teléfono ahora solo almacena: RUC, nombres (razón social), provincia, ciudad y parroquia. Se eliminaron campos innecesarios (dirección, teléfono, correo, establecimiento, estado del contribuyente, clase, tipo).
- El importador (`import-sri.cjs`) se actualizó para insertar solo los campos necesarios.
- La migración SQL (`001_sri_registry.sql`) se simplificó en consecuencia.
- La pestaña **Servidores** se rediseñó: batería, temperatura CPU, memoria, almacenamiento, puertos activos (con indicador verde/rojo), y botones de reinicio de servicios.
- Se corrigió el auto-recargado agresivo del Service Worker que interrumpía las importaciones largas: ahora muestra un badge "¡Actualización disponible!" y el usuario decide cuándo actualizar.
- Se agregó un badge de versión (`NUKLEO 360 · v1.0.1`) en la esquina inferior derecha.
- El Service Worker ahora no intercepta peticiones de navegación (HTML), permitiendo que el login cargue siempre desde la red.
- Se corrigió el error `Unexpected identifier 'currentUser'` al hacer `loadSqlServerStatus` y el handler de clic `async`.
- Se agregó el endpoint `/api/server/registry-count` para consultar el total de registros en la base.
- Se agregó el endpoint `/api/server/lookup` para buscar cédulas/RUC por identificación.
- Se corrigió `registry-lookup.js` y `server.cjs` en Control Óptico para que funcionen con el esquema simplificado de la base de datos.
- Total acumulado en la base de datos: más de 3.25 millones de registros (Pichincha, Cotopaxi, Cañar, Bolívar, Azuay y otros).


### 23 de diciembre de 2026 · Solicitudes y provisión de licencias

- Se confirmó el flujo extremo a extremo de solicitudes: una cuenta registrada y verificada en Firebase de Control Óptico envía `registerOpticaProfile`, NUKLEO 360 registra la solicitud y genera una notificación visible en **Desarrollo → Solicitudes nuevas de óptica**.
- La solicitud `trabajocasa590@gmail.com` apareció en NUKLEO con el perfil recibido y puede prepararse como demo; la pantalla de Control Óptico muestra correctamente **Acceso pendiente** hasta la aprobación.
- El proyecto central de NUKLEO/ALMA fue actualizado y desplegado con soporte de `registerOpticaProfile` y el esquema ampliado de solicitudes con `optica_name` y `phone`.
- Se rechazó una implementación genérica de copias de plantillas basada en una carpeta administrativa: no corresponde al flujo aprobado de transición de prueba a licencia pagada.
- El flujo correcto pendiente es una transición controlada: vincular o crear la identidad/correo operativo, aprovisionar recursos definitivos, copiar o migrar los datos de prueba previa confirmación y crear/vincular el proyecto Apps Script por óptica cuando se autorice.
- No se considera operativo ningún aprovisionamiento automático de correo, carpeta, hojas, Apps Script o migración hasta implementar y verificar el flujo pagado completo.
- Los recursos oficiales de Óptica GM están separados de las copias internas usadas para organización: carpeta Drive `13OB0x0GfNKedRqIBTRahwe6lglfqpFo8`, hoja clínica `1CtMlaYFcPHPyGTtl4UlxRR4wyFVRECfLDziUs57ELqE` y hoja operativa `1XiRLokidyUh-mSG5VtOmO3JkuB_cAQh2T2ehu5Hoj30`. Las copias creadas bajo el Drive administrativo no deben registrarse como recursos oficiales de Óptica GM.
- El aprovisionamiento automático de correo/Google Workspace, proyecto Apps Script por óptica y migración definitiva de datos de prueba no está implementado todavía.

### 23 de diciembre de 2026 · Datos de licencia protegidos

- En el formulario de Desarrollo, la aplicación queda fija en **IPE3 Control Óptico**; el frontend la impone y Apps Script rechaza otra aplicación.
- Al preparar la licencia desde una solicitud, cliente, responsable, correo verificado y teléfono se completan con los datos recibidos y quedan de solo lectura.
- El flujo actual mantiene el correo recibido como la cuenta verificada del cliente y no crea ni simula recursos privados en este cambio. El flujo objetivo distingue la prueba de 10 días de la provisión definitiva: al aprobar una licencia pagada, NUKLEO 360 deberá crear o vincular la identidad/correo operativo de la óptica, su carpeta privada de Drive y las plantillas definitivas de historias clínicas y operaciones, y migrar los datos de prueba previamente validados.

#### Flujo objetivo de licencias de Control Óptico

1. NUKLEO 360 aprueba y administra las licencias de IPE3 Control Óptico.
2. Una óptica nueva puede iniciar una prueba gratuita de 10 días usando recursos de plantilla.
3. Al aprobarse el cambio a una licencia pagada, NUKLEO 360 debe provisionar o vincular la identidad/correo operativo de la óptica, una carpeta Drive privada y las plantillas definitivas de historias clínicas y operaciones.
4. Los datos creados durante la prueba deben migrarse a los recursos definitivos después de verificar su integridad y autorización.
5. En el formulario **Nuevo licencia**, deben precargarse los datos registrados por la óptica y completarse mediante la provisión el ID de óptica, la carpeta Drive y las URLs/IDs de las hojas clínica y operativa.
6. Un botón de despliegue/provisión debe validar recursos y permisos, configurar la licencia y habilitar el acceso autorizado de la óptica a IPE3 Control Óptico.

Este flujo objetivo todavía requiere definir el proveedor de identidad y el mecanismo OAuth/Google Workspace, implementar la provisión y la migración, y desplegarlo antes de considerarlo operativo.

### 22 de diciembre de 2026 · Licencias demo y renovación

- En el código fuente de NUKLEO se preparó la demo de 10 días, el bloqueo al vencer, el registro de planes mensuales/anuales y el guardado del perfil de la óptica al registrarse.
- El inicio de la demo ocurre al activar la licencia con carpeta y hojas privadas ya configuradas; no empieza automáticamente al registrarse mientras la provisión OAuth siga pendiente.
- Se añadieron pruebas locales para demo vigente/vencida, duración inválida, compatibilidad de licencias anuales previas, precio mensual y registro del perfil. Esta versión aún no está desplegada en Apps Script ni en Render.

### 22 de diciembre de 2026 · Puesta en marcha controlada

- A petición del usuario, se iniciaron los servicios locales de staging y Control Óptico en el Realme, limitados a la interfaz de Tailscale; no se abrió ningún puerto del router ni se reinició el teléfono.
- Se verificaron NUKLEO 360 (8765), servidor de producción (8000), staging (8001) y Control Óptico local (8100). Los cuatro respondieron por HTTP durante la comprobación.
- Ollama no está instalado en Termux/Android; el puerto 11434 permanece apagado. No se instaló una distribución no compatible.

### 22 de diciembre de 2026 · Guía y navegación

- Se añadió **Léeme primero** y se ordenó alfabéticamente la navegación: Actividades, Calendario, Clientes, Cotizaciones, Cotizador, Desarrollo, Documentos, Equipos, Gastos, Léeme primero, Productos, Proyectos, Resumen, Servidores y Usuarios.
- La pestaña se habilitó para los perfiles existentes como lectura, sin conceder permisos de edición de módulos.
- Se publicó la guía en el repositorio principal y se incluyó en la caché de la PWA.

### 22 de diciembre de 2026 · Documentación central completa

- Esta bitácora registra los cambios y el estado; el manual completo `README.md`, con arquitectura, módulos, configuración, operación y pendientes, también se muestra en esta pestaña para administración y superadministración.
- Se añadió índice navegable, formato seguro para encabezados, listas, enlaces y comandos, y el botón **Actualizar este documento** vuelve a solicitar la bitácora y el manual al servidor.
- El mantenimiento de esta bitácora y la lista de pendientes queda como parte del procedimiento para cada actualización futura.

## Estado operativo confirmado

Última comprobación registrada: 28 de diciembre de 2026, mediante la red privada Tailscale.

- NUKLEO 360 local — puerto **8765**: activo.
- Servidor de producción — puerto **8000**: activo.
- Servidor staging — puerto **8001**: activo.
- Control Óptico local — puerto **8100**: activo.
- Registro SRI (PostgreSQL + API Node) — puerto **3100**: activo (base `sri_registry`, más de 3.25 millones de registros).
- Ollama — puerto **11434**: no disponible; ejecutable no instalado.
- El frontend web de NUKLEO se sirve por Render; las actualizaciones fuente se mantienen en GitHub. La copia local del Realme es una instalación separada y no se sincroniza automáticamente por editar el repositorio.

El estado puede cambiar; vuelve a comprobarlo antes de depender de un servicio. La bitácora no incluye logs brutos, tokens, secretos ni datos de usuarios o pacientes.

## Pendientes

1. Corregir e implementar el flujo pagado completo: cuenta/correo operativo, carpeta y hojas definitivas, proyecto Apps Script por óptica y permisos bajo una cuenta administrativa autorizada.
2. Configurar las propiedades reales del proveedor de identidad y del aprovisionamiento; no usar carpetas o plantillas oficiales de otras ópticas como recursos definitivos.
3. Implementar la migración de datos de prueba a recursos definitivos con vista previa, confirmación, registro de auditoría y reglas de conflicto/no sobrescritura.
5. Completar pruebas de renovación pagada y periodo de cortesía con una cuenta QA y hojas aisladas.
6. Confirmar las propiedades de Firebase y Control Óptico, la identidad de ejecución de Apps Script y los permisos de edición de las hojas privadas correspondientes.
7. Rotar los secretos y claves que hayan quedado expuestos en chat/capturas y actualizar ambos proyectos sin publicar los valores.
8. Resolver el arranque autónomo del Realme desde Termux/Android sin depender de un PC y un cable USB.
9. Ollama sigue sin instalarse en Android/Termux y el agente local correspondiente no está operativo.
10. Mantener WhatsApp Cloud API fuera del número comercial hasta completar pruebas, configuración, consentimiento y políticas de baja.
11. Sincronizar la copia local de `~/server-projects/Nukleo_360` cuando se quiera que la PWA servida directamente por el Realme incorpore esta versión de GitHub.

## Actualizar este documento

Después de cada cambio funcional, configuración o despliegue, añade una entrada fechada a **Bitácora de cambios confirmados**, actualiza **Estado operativo confirmado** y revisa **Pendientes**. No registres una tarea como completada sin comprobarla. Mantén aquí información útil para la operación, pero no copies logs brutos, secretos, tokens, contraseñas, claves ni datos reales de pacientes. El botón **Actualizar este documento** vuelve a cargar ambos documentos publicados; no modifica sus archivos.
