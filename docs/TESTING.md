# Spreadme DMS — Testing Report

## 1. Test Commands

### Backend (`backend/`)
- `npm run lint`
- `npm run typecheck`
- `npm test`
- `npm run build`

### Frontend (`frontend/`)
- `npm run lint` (`ng lint`)
- `npm test` (`ng test`)
- `npm run build` (`ng build`)

## 2. Automated Test Summary
*(Populated as tasks are implemented and verified.)*

## 3. Manual End-to-End Matrix

| # | Scenario | Expected | Status | Date | Notes |
| --- | --- | --- | --- | --- | --- |
| 1 | Register, log out, log in | Session works, refresh keeps session | Pending | | |
| 2 | Upload a valid PDF, DOCX, XLSX, PNG, JPG | Each succeeds and appears in the list | Pending | | |
| 3 | Upload a 12 MB file | Rejected on client and server (413) | Pending | | |
| 4 | Rename an `.exe` or `.txt` to `.pdf` and upload | Rejected (415) | Pending | | |
| 5 | Upload the same file twice | Second rejected with link to the first (409) | Pending | | |
| 6 | Submit the upload form empty | Field errors shown, no request sent | Pending | | |
| 7 | Search by part of a name or description | Matching rows only; clear restores all | Pending | | |
| 8 | Filter by category, sort oldest, go to page 2 | Combined state correct; URL reflects it | Pending | | |
| 9 | Download a file | Same bytes and original filename | Pending | | |
| 10 | Preview an image and a PDF | Shown inline | Pending | | |
| 11 | Delete a document | Gone from list, dashboard counts drop, asset removed in Cloudinary | Pending | | |
| 12 | Add, edit, delete a category; delete one in use | Last one blocked with message | Pending | | |
| 13 | Dashboard after actions | Totals, this month, categories, recent list correct | Pending | | |
| 14 | Second user tries to delete the first user's document | No button; API returns 403 | Pending | | |
| 15 | Mobile width 360 px | No horizontal scroll, usable navigation | Pending | | |
| 16 | Keyboard only navigation through upload and delete flows | All actions reachable, focus visible | Pending | | |
