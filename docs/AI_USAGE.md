# AI Usage Log

This log records AI tools used, prompting approach, generated modules, issues encountered, and the verification process.

## 1. AI Tools Used
- **Antigravity AI Agent** (Gemini 4 Hydrogen) — full-stack implementation, unit/integration testing, and documentation across `frontend/`, `backend/`, and `docs/`.

## 2. Key Prompts and Approaches
- Single-source-of-truth implementation plan executed task by task (Tasks 1–11), keeping `docs/TASKS.md` updated before and after each task, and running lint, typecheck, build, and automated tests after each milestone.

## 3. Where AI Helped
- **Frontend (`frontend/`)**: Angular 19 standalone architecture, Tailwind CSS 3.4 design tokens, CDK Dialog modals, shared UI components (`Button`, `Input`, `Select`, `Textarea`, `Badge`, `Card`, `StatCard`, `Modal`, `ConfirmDialog`, `Pagination`, `EmptyState`, `Skeleton`, `ToastHost`, `FileDropzone`, `FileIcon`, `PageHeader`), layouts (`AppShell`, `AuthLayout`), services, interceptors, guards, and feature pages (`Login`, `Register`, `Dashboard`, `DocumentList`, `DocumentUpload`, `DocumentDetail`, `DocumentEditDialog`, `CategoryList`, `CategoryFormDialog`).
- **Backend (`backend/`)**: Express 5 TypeScript ESM server, Zod environment & request validation, Mongoose schemas/indexes/seed, Multer memory upload + `file-type` magic-byte verification, Cloudinary `upload_stream` / `private_download_url` / `destroy`, Auth/Categories/Documents/Dashboard modules, OpenAPI 3.0 spec + Swagger UI, and 29 Vitest + Supertest integration/unit tests.

## 4. Issues and Incorrect AI Output

| Date | Area | What the AI produced | Problem | How it was found | Fix |
| --- | --- | --- | --- | --- | --- |
| 2026-12-09 | Frontend (`toast-host`) | `[class.border-success/30]` Tailwind opacity class binding | Angular template compiler rejected `/` inside `[class.xxx]` binding (NG5002) | Caught by `ng build` | Switched to a component method returning class string |
| 2026-12-09 | Frontend tooling | Ran `ng add angular-eslint` without `@19` | Installed v22 schematic initially against Angular 19 | Caught by Angular CLI version check | Re-ran with `angular-eslint@19` and installed ESLint peer deps |
| 2026-12-09 | Backend (`fileValidation`) | Unwrapped `fileTypeFromBuffer(buffer)` call | `file-type` v20 throws `EndOfStreamError` on truncated ZIP buffers instead of returning `undefined` | Caught by unit test (`upload-utils.test.ts`) | Wrapped `fileTypeFromBuffer` in `try/catch` to return `415 FILE_CONTENT_MISMATCH` |
| 2026-12-09 | Frontend (`document-detail`) | `@else if (document(); as doc)` | Angular 19 only allows `as` alias on a primary `@if` block (NG5002) | Caught by `ng build` | Nested `@if (document(); as doc)` inside `@else` |
| 2026-12-09 | Frontend (`dashboard`) | Kept `DatePipe` in `@Component.imports` after formatting date in TS | Compiler emitted unused standalone pipe warning (`TS-998113`) | Caught by `ng build` | Removed unused `DatePipe` import and used `Intl.DateTimeFormat` |
| 2026-12-09 | Frontend (`angular.json`) | Created `environment.development.ts` without adding `fileReplacements` to `angular.json` | Angular 19 `ng new` does not pre-wire `fileReplacements`, so `ng serve` used `/api/v1` and returned 404 | Reported by user when opening dev server | Added `fileReplacements` for `development` build config in `angular.json` |
| 2026-12-09 | Frontend (`document-list`, `profile-settings`) | Used Tailwind `dark:`/`/` modifiers in `[class.dark:...]` Angular bindings | Angular template parser rejects `:` and `/` inside `[class.xxx]` bindings (NG5002) | Caught by `ng build` | Replaced with `[class]="method()"` helper methods |
| 2026-12-10 | Frontend (`app.routes.ts`) | Parent `AuthLayoutComponent` route with `path: ''` had only `login` & `register` children and no default `''` child | Visiting `/` while unauthenticated matched `AuthLayoutComponent` with an empty `<router-outlet>`, showing no login option | Reported by user on landing page | Added dedicated `LandingComponent` at `path: '', pathMatch: 'full'` with clear Sign in & Create account actions |

## 5. Review and Verification Process
- Executed ESLint (`ng lint`, `eslint src tests`), TypeScript (`tsc --noEmit`), production builds (`ng build`, `tsc -p tsconfig.json`), backend Vitest + Supertest coverage (`vitest run --coverage`, 29/29 passing, 92.23% line coverage), and Angular Karma/Jasmine unit tests (`ng test --watch=false --browsers=ChromeHeadless`, 15/15 passing).
- Reviewed security checklist items: `.env` gitignored, Zod env validation, `httpOnly` + `SameSite` cookies, `X-Requested-With` CSRF guard, `helmet`, `cors` allowlist, rate limiters, magic-byte file verification, sanitized filenames, private Cloudinary authenticated assets, no secrets in frontend or logs.
