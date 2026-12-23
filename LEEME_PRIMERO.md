# Léeme primero · NUKLEO 360

**Actualizado:** 22 de diciembre de 2026. Este resumen se complementa con README.md, que conserva instrucciones técnicas y de configuración detalladas.

## Qué es NUKLEO 360

NUKLEO 360 es el portal progresivo (PWA) de IPE3 Engineering para Windows, Android, iPhone y navegadores de escritorio. Centraliza el seguimiento de clientes, cotizaciones y trabajos, con acceso por identidad verificada y permisos según el perfil. Los datos compartidos de gestión usan Google Sheets y Apps Script; algunos módulos e integraciones usan Firebase y Firestore.

## Qué puedes hacer

- **Clientes y cotizaciones:** mantener contactos, revisar solicitudes, cotizar y seguir estados.
- **Cotizador:** preparar proformas, guardar borradores e importar datos de hojas de cálculo.
- **Proyectos y actividades:** asignar responsables, fechas, estados y seguimiento de operaciones.
- **Calendario:** consultar y coordinar citas, sujeto a la configuración del backend de Apps Script.
- **Gastos, equipos y productos:** mantener registros operativos; consultar el catálogo local OCR y revisar candidatos cuando ese servicio local está disponible.
- **Usuarios y desarrollo:** administrar accesos y funciones de gestión de aplicaciones según permisos.
- **Documentos locales:** consultar el catálogo local de archivos en modo de solo lectura cuando se ejecuta el servidor NUKLEO en una computadora autorizada.
- **Servidores:** consultar estado y gestionar servicios del Realme solo desde el entorno privado autorizado.
- **Avisos y recompensas:** los avisos dependen de la configuración de Apps Script y dispositivos; el cliente puede consultar sus puntos y solicitudes de canje cuando el backend está configurado.

Los menús se filtran por rol. Administración puede gestionar registros; el perfil técnico se limita a proyectos, actividades y equipos; el cliente ve sus cotizaciones asociadas al correo verificado. El superadministrador dispone además de herramientas de usuarios, desarrollo y servidores. No se debe usar ALMA como hoja clínica u operativa de Control Óptico.

## Cambios recientes

- Se añadió esta pestaña **Léeme primero** y se ordenó el menú alfabéticamente.
- Se incorporó la pestaña a los perfiles autorizados sin ampliar permisos de escritura.
- La pestaña carga este archivo desde el repositorio y permite recargarlo con el botón al final.
- Estado comprobado por Tailscale el 22 de diciembre de 2026: NUKLEO 360 (8765), producción (8000), staging (8001) y Control Óptico local (8100) respondieron. Ollama (11434) no está disponible ni instalado en Termux.

## Pendiente

1. Actualizar y desplegar `ControlOptico.gs` en Apps Script; completar las pruebas de registro, licencia de demostración, vencimiento, cortesía y activación anual con cuentas y datos QA aislados.
2. Confirmar las propiedades de Firebase y del backend de Control Óptico; comprobar que Apps Script se ejecuta con la cuenta autorizada y puede actualizar las hojas privadas correspondientes.
3. Completar la creación OAuth de carpeta, hojas y proyecto Apps Script por óptica; desactivar despliegues antiguos solo después de verificar el nuevo.
4. Resolver el arranque del Realme desde el teléfono sin depender de la computadora conectada por USB.
5. Ollama no está instalado en este Android/Termux; el puerto 11434 permanece apagado y el agente local no está operativo.
6. Mantener WhatsApp Cloud API sin conectar al número comercial hasta completar configuración, pruebas y políticas de consentimiento.

El estado puede cambiar; confirma los servicios y despliegues antes de depender de ellos. Nunca incluyas secretos, contraseñas, tokens ni datos reales de pacientes en este documento o en Git.

## Actualizar este documento

Después de cada cambio de funcionalidad, configuración o despliegue de NUKLEO 360, actualiza este archivo: registra aquí el cambio con fecha, verifica de nuevo el estado real y conserva al final la lista vigente de pendientes. No marques una función como publicada o activa sin comprobarlo. Usa el botón **Actualizar este documento** al final de esta pestaña para volver a cargar la versión del servidor.
