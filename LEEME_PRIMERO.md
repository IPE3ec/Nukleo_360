# Léeme primero · Bitácora central de NUKLEO 360

**Última actualización:** 22 de diciembre de 2026. Esta pestaña reúne el registro de cambios, la guía general, el estado operativo y los pendientes. El manual técnico completo se muestra más abajo para administración y superadministración.

## Qué es y qué hace NUKLEO 360

NUKLEO 360 es el portal progresivo de IPE3 Engineering para web, Windows, Android y iPhone. Permite gestionar clientes, cotizaciones y proformas, proyectos, actividades, calendario, gastos, equipos, productos, documentos locales, usuarios y herramientas de desarrollo. Integra Firebase para identidad, Apps Script y Google Sheets para operaciones compartidas, y Firestore para algunas funciones. Las opciones disponibles dependen del perfil autorizado.

- **Administración:** gestión operativa, solicitudes y permisos según el rol.
- **Técnico:** acceso a proyectos, actividades y equipos asignados, sin acceso a finanzas o clientes.
- **Cliente:** consulta sus cotizaciones asociadas a su identidad verificada; no altera estados ni valores estimados.
- **Superadministración:** herramientas adicionales de usuarios, desarrollo y estado de servidores.

Control Óptico es un sistema distinto. No se deben guardar datos clínicos u operativos de ópticas en ALMA.

## Bitácora de cambios confirmados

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

1. Publicar la versión actualizada de `ControlOptico.gs` en Apps Script y completar las pruebas de registro, licencia demo, vencimiento, cortesía y renovación con cuentas y hojas QA separadas.
2. Confirmar las propiedades de Firebase y Control Óptico, la identidad de ejecución de Apps Script y los permisos de edición de las hojas privadas correspondientes.
3. Implementar el consentimiento OAuth y el alta automática de carpeta, hojas y proyecto Apps Script para cada óptica; retirar despliegues antiguos solo después de verificar el reemplazo.
4. Resolver el arranque autónomo del Realme desde Termux/Android sin depender de un PC y un cable USB.
5. Ollama sigue sin instalarse en Android/Termux y el agente local correspondiente no está operativo.
6. Mantener WhatsApp Cloud API fuera del número comercial hasta completar pruebas, configuración, consentimiento y políticas de baja.
7. Sincronizar la copia local de `~/server-projects/Nukleo_360` cuando se quiera que la PWA servida directamente por el Realme incorpore esta versión de GitHub.

## Actualizar este documento

Después de cada cambio funcional, configuración o despliegue, añade una entrada fechada a **Bitácora de cambios confirmados**, actualiza **Estado operativo confirmado** y revisa **Pendientes**. No registres una tarea como completada sin comprobarla. Mantén aquí información útil para la operación, pero no copies logs brutos, secretos, tokens, contraseñas, claves ni datos reales de pacientes. El botón **Actualizar este documento** vuelve a cargar ambos documentos publicados; no modifica sus archivos.
