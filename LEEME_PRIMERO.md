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

El manual técnico, incluidas las rutas de datos y los límites de seguridad, aparece más abajo para los perfiles administrativos.

## Bitácora de cambios confirmados

### 23 de diciembre de 2026 · Creación y conversión de bases de ópticas

- En **Desarrollo**, el superadministrador dispone del botón **Crear base de demo**. Crea una carpeta privada por óptica, copia las plantillas clínica y operativa, genera sus URLs/IDs, completa la licencia e inicia la demo de 10 días.
- Cuando se confirma el pago y se guarda el plan pagado, el backend copia los datos actuales de la demo a una nueva carpeta privada, actualiza la licencia y conserva la demo original.
- Este flujo usa Google Sheets y el Apps Script central de NUKLEO; no crea una base SQL ni un proyecto Apps Script separado por óptica. El cliente no recibe el correo operativo ni acceso directo a las hojas.
- El código está en el repositorio local, pero aún no está desplegado. Requiere configurar `CONTROL_OPTICO_STORAGE_ACCOUNT_EMAIL`, `CONTROL_OPTICO_BASE_FOLDER_ID`, `CONTROL_OPTICO_CLINICAL_TEMPLATE_ID` y `CONTROL_OPTICO_OPERATIONS_TEMPLATE_ID`; ejecutar `authorizeControlOpticaProvisioning` y desplegar la nueva versión.
- Las 14 pruebas de licencias y aprovisionamiento pasan. Aún falta la prueba integral con una óptica QA y carpetas/hojas aisladas; no usar datos reales de pacientes para esa validación.

### 23 de diciembre de 2026 · Datos de licencia protegidos

- En el formulario de Desarrollo, la aplicación queda fija en **IPE3 Control Óptico**; el frontend la impone y Apps Script rechaza otra aplicación.
- Al preparar la licencia desde una solicitud, cliente, responsable, correo verificado y teléfono se completan con los datos recibidos y quedan de solo lectura.
- El correo no se genera: es la cuenta verificada del cliente. Las URLs/IDs de carpeta y hojas se completan en el servidor al crear la base privada; no se muestran ni se solicitan las credenciales de la cuenta operativa.

### 23 de diciembre de 2026 · Cuenta operativa separada para plantillas

- El cliente se registra e inicia sesión en la PWA de Control Óptico con su propio correo verificado; ese correo identifica su acceso y su licencia.
- Las plantillas se alojan y administran desde la cuenta Google operativa de IPE3, separada del correo de acceso del cliente y no visible para este.
- El cliente consultará la información de su óptica desde la PWA de Control Óptico. La asociación entre licencia y hojas debe resolverse en el backend, sin pedirle al cliente el correo técnico de almacenamiento.
- En **Desarrollo → Nuevo licencia**, el superadministrador puede usar **Crear base de demo**. El backend copia las plantillas clínica y operativa a una carpeta privada por óptica, inicia la demo de 10 días y guarda las URLs/IDs en la licencia.
- Al registrar una licencia pagada desde una demo, el backend copia las hojas con los datos actuales a una carpeta privada definitiva y conserva intacta la carpeta de demo. El correo técnico de almacenamiento no se comparte con el cliente.
- La automatización está preparada en el código local, pero no desplegada. Requiere configurar las propiedades de Apps Script, comprobar la cuenta ejecutora y autorizar acceso a Drive antes de probar con una óptica QA.

### 22 de diciembre de 2026 · Licencias demo y renovación

- En el código fuente de NUKLEO se preparó la demo de 10 días, el bloqueo al vencer, el registro de planes mensuales/anuales y el guardado del perfil de la óptica al registrarse.
- En ese estado anterior, la demo iniciaba al activar la licencia con carpeta y hojas privadas; el registro por sí solo no la iniciaba.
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

Última comprobación registrada: 22 de diciembre de 2026, mediante la red privada Tailscale.

- NUKLEO 360 local — puerto **8765**: activo.
- Servidor de producción — puerto **8000**: activo.
- Servidor staging — puerto **8001**: activo.
- Control Óptico local — puerto **8100**: activo.
- Ollama — puerto **11434**: no disponible; ejecutable no instalado.
- El frontend web de NUKLEO se sirve por Render; las actualizaciones fuente se mantienen en GitHub. La copia local del Realme es una instalación separada y no se sincroniza automáticamente por editar el repositorio.

El estado puede cambiar; vuelve a comprobarlo antes de depender de un servicio. La bitácora no incluye logs brutos, tokens, secretos ni datos de usuarios o pacientes.

## Pendientes

1. Configurar las cuatro propiedades de aprovisionamiento en Apps Script, ejecutar `authorizeControlOpticaProvisioning` y desplegar la nueva versión de NUKLEO.
2. Validar creación de demo, bloqueo por vencimiento y copia pagada con una óptica QA y hojas aisladas; comprobar que la demo permanece intacta y que no hay permisos compartidos con el cliente.
3. Completar pruebas de renovación pagada y periodo de cortesía con una cuenta QA y hojas aisladas.
4. Confirmar las propiedades de Firebase y Control Óptico, la identidad de ejecución de Apps Script y los permisos de edición de las hojas privadas correspondientes.
5. Resolver el arranque autónomo del Realme desde Termux/Android sin depender de un PC y un cable USB.
6. Ollama sigue sin instalarse en Android/Termux y el agente local correspondiente no está operativo.
7. Mantener WhatsApp Cloud API fuera del número comercial hasta completar pruebas, configuración, consentimiento y políticas de baja.
8. Sincronizar la copia local de `~/server-projects/Nukleo_360` cuando se quiera que la PWA servida directamente por el Realme incorpore esta versión de GitHub.

## Actualizar este documento

Después de cada cambio funcional, configuración o despliegue, añade una entrada fechada a **Bitácora de cambios confirmados**, actualiza **Estado operativo confirmado** y revisa **Pendientes**. No registres una tarea como completada sin comprobarla. Mantén aquí información útil para la operación, pero no copies logs brutos, secretos, tokens, contraseñas, claves ni datos reales de pacientes. El botón **Actualizar este documento** vuelve a cargar ambos documentos publicados; no modifica sus archivos.
