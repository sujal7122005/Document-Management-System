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

## 5. Review and Verification Process
- Automated lint (`eslint`), typecheck (`tsc --noEmit`), production builds (`ng build`, `tsc`), backend Vitest + Supertest (`mongodb-memory-server`) suites, and Angular unit tests.
- Security checklist verification and code inspection across all files.
