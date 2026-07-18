# Backend de Google Apps Script

Este directorio contiene el endpoint que recibe la convocatoria y la guarda en Google Sheets.

## Instalación

1. Crea una hoja de cálculo vacía en Google Sheets.
2. Abre **Extensiones → Apps Script**.
3. Sustituye el contenido de `Code.gs` por el de este directorio.
4. Guarda y ejecuta manualmente `setupSpreadsheet` una vez. Google pedirá autorización.
5. Comprueba que se han creado las pestañas **Convocatoria** y **Resumen**.
6. Elige **Implementar → Nueva implementación → Aplicación web**.
7. Ejecuta como tu cuenta y permite el acceso de las personas que usarán la convocatoria.
8. Copia la URL terminada en `/exec` a `VITE_GOOGLE_SCRIPT_URL`.

Al actualizar el código, crea una nueva versión desde **Gestionar implementaciones** y actualiza la implementación activa. No uses la URL de prueba terminada en `/dev` para producción.

El frontend envía JSON con `Content-Type: text/plain`; así la llamada sigue siendo una petición simple y evita un preflight CORS que Apps Script no gestiona como un servidor convencional. La respuesta se devuelve mediante `ContentService`.

## Seguridad del modelo

El backend ignora valores estructurales manipulados y vuelve a calcular `burgerCount`, `meatType` y `meatWeightGrams`. Además, valida listas cerradas, limita textos, neutraliza fórmulas de Sheets, usa `LockService`, deduplica reintentos mediante `clientRequestId` y comprueba que el código de convocatoria sea único.
