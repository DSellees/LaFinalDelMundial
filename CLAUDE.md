# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Single-page web app for a private World Cup final (Spain–Argentina) themed event. Guests go through a "call-up" (convocatoria) survey to configure one 190 g beef burger (or decline), receive a shirt number and call-up code, and can later view/modify their entry. Frontend is in Spanish; keep user-facing copy in Spanish.

## Commands

```bash
npm run dev        # Vite dev server
npm run typecheck   # tsc -b --pretty false (project references, no emit)
npm run lint        # eslint . --max-warnings=0
npm run build       # tsc -b && vite build
npm run preview     # preview production build
```

There is no test suite configured. Node >= 20.19 is required (see `engines` in [package.json](package.json)).

Local setup requires `.env.local` with `VITE_GOOGLE_SCRIPT_URL` (copy from [.env.example](.env.example)) pointing at a deployed Google Apps Script `/exec` URL — the app throws a user-facing error at submit time if it's missing.

## Architecture

- `src/api/orders.ts` — the only HTTP client; POSTs to the Apps Script endpoint.
- `src/features/burger-survey/` — all survey state, types, Zod schemas, and step components live here. `useBurgerSurvey.ts` is the single state hook owning the draft, step machine, and submission flow; `SurveyPanel.tsx` renders whichever step is active.
- `src/pages/SurveyPage.tsx` — top-level composition: match header, progress tunnel, live burger preview, and the survey panel.
- `src/components/` — presentational pieces reused across steps (`BurgerBuilder3D` pseudo-3D CSS burger, `PlayerCard`, `ProgressTunnel`, `MatchHeader`, `SelectionCard`, `StepNavigation`).
- `apps-script/Code.gs` — the entire backend (Google Apps Script bound to a Google Sheet with `Convocatoria` and `Resumen` tabs). Not linted/typechecked by the frontend toolchain (excluded in [eslint.config.js](eslint.config.js)); edit it directly and redeploy via the Apps Script editor.

### Survey state machine

`SurveyStep` (in `src/features/burger-survey/types.ts`) drives a linear wizard: `welcome → identity → availability → [starter → doneness → cheese → ingredients → sauces] → instructions → review → submitting → confirmed`. The bracketed steps are skipped entirely when `wantsBurger` is `false`. `useBurgerSurvey` owns `step`/`draft` and exposes mutators (`updateDraft`, `toggleIngredient`, `toggleSauce`, `chooseNoIngredients`, `chooseNoSauce`) plus lifecycle actions (`confirm`, `viewStored`, `modifyStored`, `startNew`).

### Structural fields are derived, never user input

`burgerCount`, `meatType`, and `meatWeightGrams` are always computed from `wantsBurger` — the burger is always one 190 g beef patty when accepted, never a form field:

```
burgerCount = wantsBurger ? 1 : 0
meatType = 'beef'
meatWeightGrams = wantsBurger ? 190 : 0
```

This derivation happens in `useBurgerSurvey.createOrder()` on the client **and** is re-derived independently in `apps-script/Code.gs` (`savePlayerOrder`) on the backend — the server never trusts client-sent structural values. If you ever add a field here, mirror the change in both places plus `PlayerOrder`/`playerOrderSchema` in `schema.ts` and the `notes` contradiction regex (`contradictoryInstruction`) that rejects instructions like "sin carne" / "doble carne" / a different gram weight.

### Validation layers

- `surveyDraftSchema` (schema.ts) validates the in-progress draft, including a conditional `superRefine` that requires `doneness`/`cheese` only when `wantsBurger` is true.
- `playerOrderSchema` validates the final payload shape sent over the wire (used by both `submitOrder` on the client for a defensive parse, and mirrored by hand in `Code.gs` on the server).
- Any change to allowed ingredients/sauces/doneness/cheese must be kept in sync across **four** places: `types.ts`, `schema.ts` enums, `constants.ts` (labels/UI), and the `ALLOWED_*` arrays + `HEADERS` in `apps-script/Code.gs`.

### Persistence and modification flow

- Confirmed call-ups are stored client-side in `localStorage` under `burger-world-cup-order` (`StoredCallUp`), letting a returning guest view or modify their entry from the welcome screen without re-authenticating.
- Modifying an existing call-up carries `previousOrderCode` into the new submission; the backend inserts a new row with status `MODIFICACIÓN` rather than mutating history — `Convocatoria` keeps full history, `Resumen` only aggregates the current version of each modification chain.
- Every submission attempt carries a stable `clientRequestId` (regenerated after each successful submit) so retries from a flaky connection don't create duplicate rows; the backend uses `LockService` and dedupes on this id.

### Frontend ↔ Apps Script transport

The client sends `Content-Type: text/plain;charset=utf-8` (not `application/json`) so the POST qualifies as a CORS "simple request" — Apps Script doesn't handle CORS preflight. Do not change this header. Always use the deployment's `/exec` URL, never `/dev`.

## Customization touch points

- Flow copy: `SurveyPanel.tsx`, `WelcomeStep.tsx`.
- Ingredients/sauces/labels: `constants.ts`.
- Allowed value lists: `types.ts`, `schema.ts`, and the mirrored lists in `apps-script/Code.gs`.
- Purchase margin for the Sheets summary: `PURCHASE_MARGIN` in `apps-script/Code.gs`.
- Team crests are local files under `public/teams/` (not remote-fetched) — see licensing notes in [README.md](README.md) before public/commercial use.
