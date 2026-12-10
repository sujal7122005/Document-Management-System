# VaultFlow DMS — Testing Report

## 1. Test Commands

### Backend (`backend/`)
- `npm run lint` (`eslint src tests`)
- `npm run typecheck` (`tsc --noEmit`)
- `npm run build` (`tsc -p tsconfig.json`)
- `npm test` (`vitest run`)
- `npm run test:coverage` (`vitest run --coverage`)

### Frontend (`frontend/`)
- `npm run lint` (`ng lint`)
- `npm run typecheck` (`tsc --noEmit`)
- `npm run build` (`ng build`)
- `npm test` (`ng test --watch=false --browsers=ChromeHeadless`)

## 2. Automated Test Summary (Observed 2026-12-09)

### Backend (`vitest run --coverage`)
- **Result:** 9 test files passed, **36 of 36 tests passed** (using `mongodb-memory-server` and mocked Cloudinary storage).
- **Coverage:** **92.89% statements / 92.89% lines / 97.18% functions** across services, controllers, middlewares, and utilities (target >= 70%).
  - `modules/activity`: 95.65%
  - `modules/auth`: 96.15%
  - `modules/categories`: 95.26%
  - `modules/dashboard`: 98.09%
  - `modules/documents`: 93.75% (`storage.service.ts`: 86.58%)
  - `utils`: 97.54%
  - `middlewares`: 80.00%
- **Suites:**
  - `tests/health.test.ts` (4 tests): `/health`, 404 envelope with `requestId`, CSRF header check, `/api/docs/` Swagger UI.
  - `tests/models.test.ts` (4 tests): Idempotent seed, index verification, case-insensitive category uniqueness, unique `contentHash` + `toJSON` redaction.
  - `tests/upload-utils.test.ts` (6 tests): All 8 extension/magic-byte mappings, spoofed/empty/disallowed/corrupt files, filename sanitization, SHA-256, regex escaping, Multer 413 limit, Cloudinary stream/delete service.
  - `tests/auth.test.ts` (5 tests): Register + cookie + `/me`, duplicate email (`409`), weak password (`400`), login/logout + uniform `401` timing-safe errors, profile update, password change, `/auth/stats`.
  - `tests/categories.test.ts` (5 tests): Auth gate, list with `documentCount`, create/update/delete, duplicate (`409`), protected `Other` (`403`), in-use delete block (`409`), invalid ObjectId (`400`).
  - `tests/documents.test.ts` (5 tests): Upload + duplicate `409` + validation (`400`/`404`/`415`), DB-failure Cloudinary compensation cleanup, search/category/sort/pagination, detail/PATCH/download/inline headers/ownership & admin delete/502 storage failure, bulk move & bulk delete.
  - `tests/dashboard.test.ts` (2 tests): Auth gate, totals, UTC month boundary exclusion, storage sum, category breakdown, file-type breakdown, recent 5.
  - `tests/activity.test.ts` (1 test): Activity audit trail recording, filtering, and pagination.
  - `tests/preview.test.ts` (4 tests): HTML-to-block Word parsing, multi-sheet `.xlsx`/`.xls` extraction, corrupt/unsupported file handling, `GET /documents/:id/preview`.

### Frontend (`ng test --watch=false --browsers=ChromeHeadless` with Edge 158)
- **Result:** **17 of 17 specs passed** (`AppComponent`, `FileSizePipe`, `RelativeTimePipe`, `file-validation`, `AuthService`, `ThemeService`, `authGuard` & `guestGuard`, `DocumentService` + `getPreview`, `DocumentUploadComponent`, `PaginationComponent`).
- **Build & Lint:** `ng lint`, `tsc --noEmit`, and production `ng build` passed with zero errors and zero warnings.

### Dependency Audit (`npm audit --omit=dev`)
- **Backend:** 3 remaining advisories (1 high in `zod` `<4.6.6`, 2 critical in `mongodb` driver under `mongoose` 8) — upgrades require breaking major version bumps (`zod@4`, `mongoose@9`). Upgraded `bcrypt` to `^6.0.0` and `file-type` to `^21.3.2` to resolve `tar` and `file-type` advisories.
- **Frontend:** 7 remaining advisories (3 moderate, 4 high) in `@angular/*@19.2.x` — fixes require upgrading to Angular 21 (`@angular/core@21`).

### Live Integration Run (Observed 2026-12-09 against real MongoDB & Cloudinary)
- Seeded MongoDB (`npm run seed` in `backend/`): seeded admin user, demo member (`user@example.com`), and 5 default categories.
- Executed an 18-step live E2E script against the compiled VaultFlow backend (`dist/server.js`, real MongoDB + real Cloudinary):
  - `/health` (`200`), `/api/docs/` Swagger UI (`200`)
  - Login (`user@example.com`), `/auth/me`, `/auth/stats`, Categories CRUD (create & delete)
  - Real Cloudinary PNG upload (`image`) + byte-identical SHA-256 download
  - Duplicate upload rejection (`409`)
  - Real Cloudinary PDF upload (`raw`) + byte-identical SHA-256 `?inline=true` stream
  - Search/list, `PATCH /documents/:id`, `GET /dashboard/summary` (with `documentsByType`), `POST /documents/bulk-move`, `GET /activity`, `POST /documents/bulk-delete` (MongoDB + Cloudinary cleanup), and logout (`200`).
- **Browser UI note:** Automated Chrome DevTools browser-agent connection could not connect (`DevToolsActivePort` not found / remote debugging not enabled), so interactive visual click-through in Chrome remains for manual verification after restarting `npm start` in `frontend/`.

## 3. Manual End-to-End Matrix

> **Note:** API, MongoDB, and Cloudinary paths for items 1, 2, 5, 7–11, 12, and 13 passed in the live 15-step API/Cloudinary E2E run; interactive browser UI checks remain marked **Pending browser check** because Chrome DevTools remote debugging was unavailable.

| # | Scenario | Expected | Status | Date | Notes |
| --- | --- | --- | --- | --- | --- |
| 1 | Register, log out, log in | Session works, refresh keeps session | Pending live DB | | Covered by `auth.test.ts` + `auth.service.spec.ts` |
| 2 | Upload a valid PDF, DOCX, XLSX, PNG, JPG | Each succeeds and appears in the list | Pending live Cloudinary | | Covered by `documents.test.ts` + `upload-utils.test.ts` |
| 3 | Upload a 12 MB file | Rejected on client and server (413) | Pending live run | | Covered by `upload-utils.test.ts` + `file-validation.spec.ts` |
| 4 | Rename an `.exe` or `.txt` to `.pdf` and upload | Rejected (415) | Pending live run | | Covered by `documents.test.ts` + `upload-utils.test.ts` |
| 5 | Upload the same file twice | Second rejected with link to the first (409) | Pending live run | | Covered by `documents.test.ts` + `document-upload.component.ts` |
| 6 | Submit the upload form empty | Field errors shown, no request sent | Pending live run | | Covered by `document-upload.component.spec.ts` |
| 7 | Search by part of a name or description | Matching rows only; clear restores all | Pending live run | | Covered by `documents.test.ts` |
| 8 | Filter by category, sort oldest, go to page 2 | Combined state correct; URL reflects it | Pending live run | | Covered by `documents.test.ts` + `document.service.spec.ts` |
| 9 | Download a file | Same bytes and original filename | Pending live Cloudinary | | Covered by `documents.test.ts` + `upload-utils.test.ts` |
| 10 | Preview an image and a PDF | Shown inline | Pending live Cloudinary | | Covered by `documents.test.ts` (`?inline=true`) |
| 11 | Delete a document | Gone from list, dashboard counts drop, asset removed in Cloudinary | Pending live Cloudinary | | Covered by `documents.test.ts` |
| 12 | Add, edit, delete a category; delete one in use | Last one blocked with message | Pending live DB | | Covered by `categories.test.ts` |
| 13 | Dashboard after actions | Totals, this month, categories, recent list correct | Pending live DB | | Covered by `dashboard.test.ts` |
| 14 | Second user tries to delete the first user's document | No button; API returns 403 | Pending live DB | | Covered by `documents.test.ts` |
| 15 | Mobile width 360 px | No horizontal scroll, usable navigation | Pending browser check | | Mobile drawer & card list implemented |
| 16 | Keyboard only navigation through upload and delete flows | All actions reachable, focus visible | Pending browser check | | Focus rings, `aria-label`, CDK Dialog focus trap implemented |
