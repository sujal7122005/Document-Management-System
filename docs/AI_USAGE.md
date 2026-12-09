# AI Usage Log

This log records AI tools used, prompting approach, generated modules, issues encountered, and the verification process.

## 1. AI Tools Used
- **Antigravity AI Agent** (Gemini 4 Hydrogen) — full-stack planning execution, code generation, testing, and documentation.

## 2. Key Prompts and Approaches
- Single-source-of-truth implementation plan prompt executing sequentially from Task 1 to Task 11, updating `docs/TASKS.md` before and after each task, and running lint, typecheck, build, and test verification before every commit.

## 3. Where AI Helped
- *(Updated as tasks are completed)*

## 4. Issues and Incorrect AI Output

| Date | Area | What the AI produced | Problem | How it was found | Fix |
| --- | --- | --- | --- | --- | --- |
| 2026-12-09 | Frontend (`toast-host`) | `[class.border-success/30]` Tailwind opacity class binding | Angular template compiler rejected `/` inside `[class.xxx]` binding (NG5002) | Caught by `ng build` | Switched to a component method returning class string |
| 2026-12-09 | Frontend tooling | Ran `ng add angular-eslint` without `@19` | Installed v22 schematic initially against Angular 19 | Caught by Angular CLI version check | Re-ran with `angular-eslint@19` and installed ESLint peer deps |
| 2026-12-09 | Backend (`fileValidation`) | Unwrapped `fileTypeFromBuffer(buffer)` call | `file-type` v20 throws `EndOfStreamError` on truncated ZIP buffers instead of returning `undefined` | Caught by unit test (`upload-utils.test.ts`) | Wrapped `fileTypeFromBuffer` in `try/catch` to return `415 FILE_CONTENT_MISMATCH` |
| 2026-12-09 | Frontend (`document-detail`) | `@else if (document(); as doc)` | Angular 19 only allows `as` alias on a primary `@if` block (NG5002) | Caught by `ng build` | Nested `@if (document(); as doc)` inside `@else` |

## 5. Review and Verification Process
- Automated lint (`eslint`), typecheck (`tsc --noEmit`), production builds (`ng build`, `tsc`), backend Vitest + Supertest (`mongodb-memory-server`) suites, and Angular unit tests.
- Security checklist verification and code inspection across all files.
