# VaultFlow — Intelligent Document Workspace

A modern, full-stack enterprise document management web application (**VaultFlow**) built with **Angular 19**, **Tailwind CSS 3.4**, **Node.js 20+ / Express 5**, **MongoDB / Mongoose 8**, and **Cloudinary**.

## Features

- **Authentication, Profile & Security**: Register, sign in, and manage profile details or change passwords (`/settings`) with `httpOnly` JWT cookies, `bcrypt` password hashing, and CSRF custom-header protection.
- **Light & Dark Mode + Glassmorphic Shell**: Smooth theme toggle persisted in `localStorage` with OS preference detection, translucent sticky topbar, and responsive sidebar/drawer navigation.
- **Verified File Uploads**: Upload `.pdf`, `.doc`, `.docx`, `.xls`, `.xlsx`, `.png`, and `.jpg`/`.jpeg` files up to **10 MB** with client pre-checks, Multer 2 memory limits, `file-type` magic-byte verification, SHA-256 duplicate rejection (`409`), and private Cloudinary storage.
- **Search, Filter, Sort, Pagination & Bulk Actions**: Debounced search, category filter, newest/oldest sort, URL-synced server pagination, plus multi-select checkboxes for **Bulk Move** and **Bulk Delete**.
- **Inline Preview, Metadata Editing & Secure Streaming Downloads**: Stream private Cloudinary files through the backend with short-lived signed URLs, inline preview for images and PDFs, metadata editing (`PATCH`), and owner/admin-restricted deletion with storage compensation.
- **Activity Audit Log**: Dedicated `/activity` timeline tracking uploads, downloads, edits, deletes, bulk actions, and category updates with action filters and pagination.
- **Interactive Dashboard**: Quick-action cards, interactive SVG category donut chart, storage-by-file-format breakdown (`PDF`, `Word`, `Excel`, `Image`), UTC calendar-month stats, and recent uploads.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | Angular 19 (standalone components, signals, `@if/@for`, lazy routes), Tailwind CSS 3.4, Angular CDK, `lucide-angular`, `@fontsource/inter`, `@fontsource/plus-jakarta-sans` |
| Backend | Node.js 20+, Express 5, TypeScript (strict ESM), Mongoose 8, Zod, Multer 2, `file-type` 20, Cloudinary v2 SDK, `helmet`, `pino`, `swagger-ui-express` |
| Testing | Vitest, Supertest, `mongodb-memory-server` (backend); Jasmine + Karma (frontend) |

## Prerequisites

- **Node.js** 20 LTS or newer (tested on v22.13.1)
- **MongoDB** 6+ (local instance or MongoDB Atlas URI)
- **Cloudinary** account (for private file upload/download)

## Repository Structure

```text
Document_Management/
├── frontend/                 # Angular 19 SPA
├── backend/                  # Express 5 REST API + Swagger UI
├── docs/
│   ├── PLANNING.md           # Architecture, schema & trade-offs
│   ├── TASKS.md              # 11-task execution board
│   ├── API.md                # REST API reference & curl examples
│   ├── TESTING.md            # Automated coverage & E2E matrix
│   └── AI_USAGE.md           # Transparent AI log & issue fixes
└── README.md
```

## Setup & Running Locally

### 1. Backend (`backend/`)

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` and supply your real `MONGODB_URI`, `JWT_SECRET` (at least 32 characters), and Cloudinary credentials (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`).

> **Where to get Cloudinary credentials:** Sign in to the [Cloudinary Console](https://console.cloudinary.com/) -> **Dashboard** -> copy **Cloud Name**, **API Key**, and **API Secret**.
> If PDF previews or downloads return `401` from Cloudinary, open **Settings -> Security** in the Cloudinary Console and enable **Allow delivery of PDF and ZIP files**.

Seed the default categories (`Contracts`, `Invoices`, `Reports`, `HR`, `Other`) and starter users:

```bash
npm run seed
```

Default seeded accounts (override admin via `SEED_ADMIN_*` in `.env`):
- **Admin:** `admin@example.com` / `ChangeMe#12345`
- **Demo Member:** `user@example.com` / `UserDemo#12345`

Start the API server:

```bash
npm run dev
```

- API base URL: `http://localhost:5000/api/v1`
- Health check: `http://localhost:5000/api/v1/health`
- Swagger UI: `http://localhost:5000/api/docs`

### 2. Frontend (`frontend/`)

```bash
cd frontend
npm install
npm start
```

Open `http://localhost:4200`.

## Environment Variables (`backend/.env`)

| Variable | Description | Example / Default |
| --- | --- | --- |
| `NODE_ENV` | Runtime environment (`development` / `test` / `production`) | `development` |
| `PORT` | Express HTTP port | `5000` |
| `API_PREFIX` | Base route prefix | `/api/v1` |
| `MONGODB_URI` | MongoDB connection URI | `mongodb://127.0.0.1:27017/spreadme_dms` |
| `JWT_SECRET` | HS256 signing secret (min 32 chars) | placeholder in `.env.example` |
| `JWT_EXPIRES_IN` | Session lifetime (`8h`, `1d`, etc.) | `8h` |
| `COOKIE_NAME` | Auth cookie name | `dms_token` |
| `COOKIE_SECURE` | Set `true` over HTTPS in production | `false` |
| `COOKIE_SAMESITE` | `lax`, `strict`, or `none` (requires `COOKIE_SECURE=true`) | `lax` |
| `BCRYPT_ROUNDS` | Bcrypt work factor | `12` |
| `CORS_ORIGIN` | Comma-separated allowed frontend origins | `http://localhost:4200` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `your_cloud_name` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `your_api_key` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `your_api_secret` |
| `CLOUDINARY_FOLDER` | Base folder prefix in Cloudinary | `spreadme-dms` |
| `MAX_FILE_SIZE_MB` | Maximum upload file size in MB | `10` |
| `RATE_LIMIT_WINDOW_MIN` | Rate limit window in minutes | `15` |
| `RATE_LIMIT_MAX` | Global requests per window | `300` |
| `AUTH_RATE_LIMIT_MAX` | Auth requests per window | `10` |
| `SEED_ADMIN_EMAIL` | Seeded admin account email | `admin@example.com` |
| `SEED_ADMIN_PASSWORD` | Seeded admin account password | `ChangeMe#12345` |

## Available Scripts

### Backend (`backend/`)
- `npm run dev` — Start development server with `tsx watch`
- `npm run build` — Compile TypeScript to `dist/`
- `npm start` — Run compiled production build (`node dist/server.js`)
- `npm run lint` — Run ESLint on `src` and `tests`
- `npm run typecheck` — Run `tsc --noEmit`
- `npm test` — Run Vitest + Supertest integration & unit suites
- `npm run test:coverage` — Run Vitest with V8 coverage report
- `npm run seed` — Idempotently seed admin, demo user, and 5 categories

### Frontend (`frontend/`)
- `npm start` — Start Angular dev server on port 4200
- `npm run build` — Production build to `dist/frontend`
- `npm run lint` — Run `ng lint`
- `npm run typecheck` — Run `tsc --noEmit`
- `npm test` — Run Karma/Jasmine unit tests

## Deployment Notes & Known Limitations

- **Production cookies**: Set `COOKIE_SECURE=true`. If the SPA and API are hosted on different domains, set `COOKIE_SAMESITE=none` with `COOKIE_SECURE=true` and update `CORS_ORIGIN` and `frontend/src/environments/environment.ts`.
- **Legacy Office formats (`.doc`, `.xls`)**: Both formats share the OLE2/CFB magic signature (`cfb`), so magic-byte sniffing verifies the CFB container when the extension is `.doc` or `.xls`.
- **Duplicate detection**: Based on exact byte-level SHA-256 hash; identical files cannot be uploaded twice even under different names or categories.
- **No antivirus scanning**: Files are validated by size, extension, and magic bytes, but not scanned with ClamAV/antivirus.
