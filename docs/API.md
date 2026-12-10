# VaultFlow DMS — API Reference

- **Base URL:** `http://localhost:5000/api/v1`
- **Interactive Swagger UI:** `GET http://localhost:5000/api/docs` (generated from [`openapi.yaml`](../backend/src/docs/openapi.yaml))
- **Authentication:** `httpOnly` cookie (`dms_token`) issued on `/auth/register` and `/auth/login`.
- **CSRF Defense:** Every `POST`, `PUT`, `PATCH`, and `DELETE` request must include `X-Requested-With: XMLHttpRequest`.

## Response Envelope

Success:
```json
{
  "success": true,
  "data": {},
  "meta": { "page": 1, "limit": 10, "total": 42, "totalPages": 5 }
}
```
(`meta` is included on paginated list responses.)

Error:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human readable error message",
    "details": [{ "field": "name", "message": "Required" }],
    "requestId": "uuid"
  }
}
```

## Endpoints

| Method | Path | Auth | Purpose | Error Codes |
| --- | --- | --- | --- | --- |
| `GET` | `/health` | No | Liveness check (`{ status: 'ok', uptime }`) | — |
| `POST` | `/auth/register` | No | Register user, set `dms_token` cookie | `400`, `409 EMAIL_TAKEN`, `429` |
| `POST` | `/auth/login` | No | Verify credentials, set `dms_token` cookie | `400`, `401 INVALID_CREDENTIALS`, `429` |
| `POST` | `/auth/logout` | Yes | Clear `dms_token` cookie | `401` |
| `GET` | `/auth/me` | Yes | Return current authenticated user | `401` |
| `GET` | `/auth/stats` | Yes | Personal upload count & storage bytes | `401` |
| `PATCH` | `/auth/profile` | Yes | Update current user's display name | `400`, `401` |
| `PATCH` | `/auth/password` | Yes | Change current user's password | `400`, `401` |
| `GET` | `/categories` | Yes | List categories with `documentCount` | `401` |
| `POST` | `/categories` | Yes | Create category | `400`, `401`, `409 CATEGORY_EXISTS` |
| `PUT` | `/categories/:id` | Yes | Edit category | `400`, `401`, `403 CATEGORY_PROTECTED`, `404`, `409 CATEGORY_EXISTS` |
| `DELETE` | `/categories/:id` | Yes | Delete category | `400`, `401`, `403 CATEGORY_PROTECTED`, `404`, `409 CATEGORY_IN_USE` |
| `POST` | `/documents` | Yes | Upload multipart file (`file`, `name`, `categoryId`, `description?`) | `400`, `401`, `404`, `409 DUPLICATE_DOCUMENT`, `413 FILE_TOO_LARGE`, `415`, `429`, `502` |
| `POST` | `/documents/bulk-move` | Yes | Move multiple documents to a category | `400`, `401`, `404` |
| `POST` | `/documents/bulk-delete` | Yes (owner/admin) | Delete multiple documents & storage assets | `400`, `401`, `403`, `404`, `502` |
| `GET` | `/documents` | Yes | Search (`search`), filter (`category`, `mine`), sort (`newest`/`oldest`), paginate (`page`, `limit`) | `400`, `401` |
| `GET` | `/documents/:id` | Yes | Document metadata detail | `400`, `401`, `404 DOCUMENT_NOT_FOUND` |
| `GET` | `/documents/:id/download` | Yes | Stream file bytes (`?inline=true` for preview) | `400`, `401`, `404`, `502 STORAGE_UNAVAILABLE` |
| `GET` | `/documents/:id/preview` | Yes | Structured JSON preview for `.doc`, `.docx`, `.xls`, `.xlsx` | `400`, `401`, `404`, `422`, `502` |
| `PATCH` | `/documents/:id` | Yes | Update `name`, `categoryId`, `description` | `400`, `401`, `404` |
| `DELETE` | `/documents/:id` | Yes (owner/admin) | Delete storage asset and DB record | `400`, `401`, `403 FORBIDDEN`, `404`, `502 STORAGE_DELETE_FAILED` |
| `GET` | `/dashboard/summary` | Yes | Totals, UTC month count, storage bytes, category & format breakdown, recent 5 | `401` |
| `GET` | `/activity` | Yes | Paginated audit log (`action`, `page`, `limit`) | `400`, `401` |

## Example `curl` Workflows

### 1. Sign in and store cookie
```bash
curl -i -c cookies.txt -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -H "X-Requested-With: XMLHttpRequest" \
  -d '{"email":"admin@example.com","password":"ChangeMe#12345"}'
```

### 2. List categories
```bash
curl -b cookies.txt http://localhost:5000/api/v1/categories
```

### 3. Upload a document
```bash
curl -b cookies.txt -X POST http://localhost:5000/api/v1/documents \
  -H "X-Requested-With: XMLHttpRequest" \
  -F "name=Q4 Vendor Agreement" \
  -F "categoryId=<CATEGORY_OBJECT_ID>" \
  -F "description=Signed MSA" \
  -F "file=@./sample.pdf"
```

### 4. Search & paginate documents
```bash
curl -b cookies.txt "http://localhost:5000/api/v1/documents?search=vendor&sort=newest&page=1&limit=10"
```

### 5. Download a document
```bash
curl -b cookies.txt -OJ http://localhost:5000/api/v1/documents/<DOCUMENT_ID>/download
```

### 6. Dashboard summary
```bash
curl -b cookies.txt http://localhost:5000/api/v1/dashboard/summary
```
