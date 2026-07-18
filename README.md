# La Final del Mundial · Burger de la selección

Aplicación web interactiva para registrar las hamburguesas de un evento privado ambientado en la final España–Argentina. Cada invitado entra como jugador convocado, configura una única burger de ternera de 190 g y recibe dorsal y código de convocatoria.

## Stack y arquitectura

- React, TypeScript y Vite.
- Framer Motion para transiciones y capas de la burger.
- Zod para validar el borrador y el payload.
- CSS Modules, diseño mobile-first y burger pseudo-3D sin Three.js.
- Fetch API hacia Google Apps Script.
- Google Sheets con pestañas `Convocatoria` y `Resumen`.

La estructura principal es:

```text
src/
├── api/orders.ts                         # cliente HTTP
├── components/                           # piezas visuales reutilizables
├── features/burger-survey/               # estado, tipos, Zod y pasos
├── pages/SurveyPage.tsx                  # composición responsive
└── styles/global.css
apps-script/
├── Code.gs                               # backend completo
└── README.md                             # instalación del endpoint
public/teams/                              # recursos de equipos locales
```

Las condiciones estructurales no son campos de formulario. El frontend y el backend derivan siempre:

```text
burgerCount = wantsBurger ? 1 : 0
meatType = beef
meatWeightGrams = wantsBurger ? 190 : 0
```

## Instalación y ejecución local

Requisitos: Node.js 20.19 o superior y npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Vite mostrará la URL local, normalmente `http://localhost:5173`.

Comprobaciones disponibles:

```bash
npm run typecheck
npm run lint
npm run build
npm run preview
```

## Crear Google Sheets y Apps Script

1. Crea una hoja de cálculo vacía en Google Sheets.
2. Abre **Extensiones → Apps Script**.
3. Copia el contenido de [`apps-script/Code.gs`](apps-script/Code.gs) al editor.
4. Guarda y selecciona `setupSpreadsheet` en el selector de funciones.
5. Pulsa **Ejecutar** y concede los permisos solicitados.
6. Vuelve a la hoja y comprueba que existen `Convocatoria` y `Resumen`.

`setupSpreadsheet` prepara cabeceras y formatos sin borrar filas de convocatoria existentes. `updateSummary` reconstruye el resumen con los datos actuales y un margen de compra configurable en `PURCHASE_MARGIN`.

## Desplegar el backend

1. En Apps Script elige **Implementar → Nueva implementación**.
2. Tipo: **Aplicación web**.
3. Ejecutar como: tu cuenta.
4. Acceso: el nivel adecuado para los invitados del evento.
5. Implementa y copia la URL que termina en `/exec`.
6. Crea `.env.local`:

```dotenv
VITE_GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/TU_IMPLEMENTACION/exec
```

No pongas esa URL dentro de componentes ni la confirmes en Git. El frontend usa `text/plain;charset=utf-8` para que el POST sea una petición simple compatible con el comportamiento CORS de Apps Script.

### Actualizar una implementación

Después de editar `Code.gs`, abre **Implementar → Gestionar implementaciones**, edita la implementación, selecciona **Nueva versión** y confirma. La URL `/exec` normalmente se conserva. Si creas una implementación distinta, actualiza `VITE_GOOGLE_SCRIPT_URL` y vuelve a desplegar el frontend.

## Desplegar el frontend

Antes de desplegar, configura `VITE_GOOGLE_SCRIPT_URL` como variable de entorno del proveedor.

### Vercel

- Importa el repositorio.
- Framework preset: Vite.
- Build command: `npm run build`.
- Output directory: `dist`.
- Añade la variable en **Project Settings → Environment Variables**.

### Netlify

- Build command: `npm run build`.
- Publish directory: `dist`.
- Añade la variable en **Site configuration → Environment variables**.

### Firebase Hosting

Ejecuta `npm run build`, inicializa Hosting con `firebase init hosting`, usa `dist` como carpeta pública y responde que es una SPA. Añade la variable antes de compilar.

## Escudos locales

`public/teams/spain-crest.png` y `public/teams/argentina-crest.png` son copias PNG locales preparadas desde documentación oficial, para que la interfaz no dependa de recursos remotos:

- España: escudo mostrado en el [dossier oficial de la RFEF para el Mundial de Catar 2022](https://rfef.es/sites/default/files/2022-11/DOSIER_ESPAN%CC%83A_CATAR_20221130.pdf).
- Argentina: versión vigente mostrada en el [Manual de Marca 2025 de la AFA](https://assets1.afa.com.ar/torneo/Lea/2025/ENERO/Boletin-Complementario-6624-01-Manual-de-Marca-de-AFA-%2806-02-2025%29.pdf).

Se mantienen como archivos locales con estos nombres:

```text
public/teams/spain-crest.png
public/teams/argentina-crest.png
```

Las marcas y escudos pertenecen a sus respectivas federaciones. Antes de una explotación pública o comercial, verifica las condiciones de uso aplicables.

## Personalización

- Textos del flujo: `src/features/burger-survey/components/SurveyPanel.tsx` y `WelcomeStep.tsx`.
- Ingredientes, salsas y etiquetas: `src/features/burger-survey/constants.ts`.
- Tipos permitidos: `types.ts`, `schema.ts` y las listas equivalentes de `apps-script/Code.gs`.
- Colores globales: `src/styles/global.css`; composición de cada pieza: su CSS Module.
- Margen de compra: `PURCHASE_MARGIN` en `apps-script/Code.gs`.

Si cambias ingredientes o salsas, actualiza a la vez constantes, esquema Zod, backend, columnas y resumen. Así el frontend y Sheets no divergen.

## Persistencia, modificaciones y duplicados

Tras confirmar, se guarda `burger-world-cup-order` en `localStorage` con código, dorsal, fecha, resumen y datos completos. Al volver se puede ver, modificar o iniciar otra convocatoria.

Una modificación conserva `previousOrderCode`; Apps Script crea una fila nueva con estado `MODIFICACIÓN`. Los botones se bloquean durante el envío y cada intento utiliza `clientRequestId`. El backend conserva temporalmente su respuesta para devolver el mismo código si la misma petición se reintenta.

El histórico permanece en `Convocatoria`, mientras que `Resumen` excluye automáticamente las versiones sustituidas y calcula compras únicamente con la convocatoria vigente de cada cadena de modificaciones.

## Diagnóstico de errores frecuentes

- **“Falta configurar VITE_GOOGLE_SCRIPT_URL”**: crea `.env.local` y reinicia `npm run dev`.
- **Respuesta HTML o error al enviar**: usa la URL `/exec`, no `/dev`, y revisa el acceso de la aplicación web.
- **`setupSpreadsheet` no aparece**: guarda `Code.gs` y recarga el editor de Apps Script.
- **No se crean filas**: abre **Ejecuciones** en Apps Script para ver el error y confirma que el script está vinculado a la hoja correcta.
- **Los cambios de backend no aparecen**: publica una nueva versión de la implementación.
- **El navegador bloquea la llamada**: confirma que el frontend no haya cambiado `Content-Type` a `application/json`.
- **La tarjeta no se descarga**: revisa los permisos de descarga del navegador y que los PNG locales existan.

## Accesibilidad y rendimiento

La interfaz utiliza etiquetas asociadas, botones reales, estados `aria-pressed`, mensajes `aria-live`, foco visible y gestión de foco entre pasos. Todos los objetivos principales miden al menos 44 px y `prefers-reduced-motion` desactiva transiciones no esenciales. Las imágenes son locales y el configurador usa transformaciones CSS en lugar de una librería 3D pesada.
