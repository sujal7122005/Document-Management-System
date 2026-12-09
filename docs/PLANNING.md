# VaultFlow DMS — Planning & Architecture

## 1. Requirement Understanding

Build a modern, full-stack document management web application (**VaultFlow**) where authenticated users can upload, organize, search, filter, sort, bulk manage, inspect, preview, edit metadata, download, and delete documents, manage categories, audit activity logs, customize account settings, toggle Light/Dark mode, and view a dashboard summary with visual charts. File binaries are stored privately in Cloudinary; metadata and audit logs are stored in MongoDB.

### Allowed File Types
- PDF (`.pdf`)
- Word (`.doc`, `.docx`)
- Excel (`.xls`, `.xlsx`)
- Images (`.png`, `.jpg`, `.jpeg`)

## 2. Assumptions & Design Decisions

- **Authentication**: Included (`admin` and `user` roles) so `uploadedBy` maps to a real identity and endpoints are protected.
- **Shared workspace**: Every signed-in user sees all documents and categories. Only the uploader or an `admin` can delete a document. Any signed-in user can create/edit/delete categories, except the system `Other` category which is protected.
- **File size limit**: 10 MB max (`MAX_FILE_SIZE_MB=10`), enforced on client pre-check and server Multer memory limits.
- **Database**: MongoDB with Mongoose 8.
- **Duplicate detection**: SHA-256 hash of file bytes (`contentHash`) with a unique index on `documents.contentHash` returning `409 DUPLICATE_DOCUMENT`. Category names are unique case-insensitively (`nameLower` unique index).
- **Protected & in-use categories**: Deleting `Other` returns `403 CATEGORY_PROTECTED`; deleting a category referenced by one or more documents returns `409 CATEGORY_IN_USE`.
- **Time handling**: All timestamps stored in UTC. Dashboard "Uploaded this month" uses the start of the current UTC calendar month.
- **Legacy Office container limitation**: `.doc` and `.xls` share the OLE2/CFB magic bytes (`cfb` in `file-type`). Magic-byte verification accepts `cfb` only when the file extension is `.doc` or `.xls`.
- **Optional scope included**: `PATCH /documents/:id` (edit document name, description, category) and a seeded non-admin demo user (`user@example.com`) alongside the seeded admin user.

### Trade-offs
- **Memory storage vs. local disk staging**: Multer uses `memoryStorage()` (capped at 10 MB, 1 file per request) and streams directly to Cloudinary so no untrusted binaries touch the server filesystem.
- **httpOnly cookies vs. localStorage bearer tokens**: JWTs live in `httpOnly`, `SameSite` cookies to eliminate XSS token exfiltration, paired with `X-Requested-With: XMLHttpRequest` + strict CORS allowlist for CSRF protection.
- **Escaped regex search vs. MongoDB text index**: Case-insensitive regex across `name`, `description`, and `originalFileName` (via `escapeRegex`) supports partial substring matching out of the box without stemming surprises.
- **SHA-256 content hash duplicates**: Prevents storing identical file payloads twice regardless of filename, at the cost of rejecting intentional identical re-uploads across categories.

## 3. Architecture Overview

```
Angular SPA (4200) ──HTTPS / JSON + httpOnly cookie──▶ Express 5 API (5000)
                                                             │
                                       ┌─────────────────────┼─────────────────────┐
                                       ▼                     ▼                     ▼
                                   MongoDB               Cloudinary            pino logs
                                 (metadata)            (private files)      (redacted JSON)
```

### Upload Flow
1. Client validates extension & size and submits `multipart/form-data`.
2. Express runs rate limit -> auth -> Multer memory buffer -> filename sanitize -> extension & `file-type` magic-byte verification -> zod field validation -> category lookup -> SHA-256 duplicate check.
3. Buffer uploads to Cloudinary (`type: 'authenticated'`, random UUID `public_id`).
4. MongoDB document record is created; on DB write failure, the Cloudinary asset is destroyed as compensation.

### Download & Preview Flow
- `GET /documents/:id/download` (with optional `?inline=true`) generates a short-lived signed Cloudinary URL server-side, fetches the file stream with a 30s timeout, and pipes it to the client with `X-Content-Type-Options: nosniff` and `Content-Disposition`. Signed Cloudinary URLs are never exposed to the browser.

## 4. Database Schema Summary

- **`users`**: `name`, `email` (unique lowercase), `passwordHash` (`select: false`), `role` (`admin` | `user`), timestamps.
- **`categories`**: `name`, `nameLower` (unique), `description`, `color`, `isSystem`, `createdBy`, timestamps.
- **`documents`**: `name`, `description`, `category` (ref), `originalFileName`, `mimeType`, `extension`, `sizeBytes`, `contentHash` (unique), `storage` (`provider`, `publicId`, `resourceType`, `deliveryType`, `format`, `version`), `uploadedBy` (ref), timestamps.

## 5. Pages & Frontend Architecture

- **AuthLayout**: `/login`, `/register` (`guestGuard`).
- **AppShell**: `/dashboard`, `/documents`, `/documents/upload`, `/documents/:id`, `/categories` (`authGuard`).
- Standalone Angular components with `ChangeDetectionStrategy.OnPush`, signals for UI state, typed Reactive Forms, Tailwind CSS custom design tokens, Angular CDK Dialog/Overlay, and `lucide-angular` icons.
