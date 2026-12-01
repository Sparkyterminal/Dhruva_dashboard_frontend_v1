# Hotels Section and Admin Improvements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. The owner does not want subagents. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Add a Hotels menu section for selected staff, and let Admin manage users and that access easily.

**Architecture:** A new `src/Dashboard/Hotels/` area talks to a new `hotel/*` API. One access value (`MEMBER` / `VIEWER` / `NONE`) decides menu, routes and buttons. Admin screens gain client-side search, filter and sort, and a Hotel access page.

**Tech Stack:** React 19, existing kits (PageKit, FormKit, AdminKit), FullCalendar, exceljs layer, Univer; no new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-01-hotels-and-admin-design.md` · **API:** `docs/api/hotel/HOTEL_BACKEND.md`

## Global Constraints
- All HTTP through `src/api/axiosClient.js` with `{ headers: { Authorization: user?.access_token } }`; the S3 `PUT` carries no auth header.
- Own-code kits and lucide icons; no new antd screens in Admin; no logo or brand name; usable at 390, 768 and 1280px.
- Every request has loading, error and empty states; show the server's `message`.
- Track Leads, Venue master data and Personal Calendar stay unchanged.
- No test framework. Pure logic is proved with throwaway `node` scripts in the session scratchpad; pure modules use relative imports only so Node can load them.
- Each task ends with `npm run lint` (0 errors, no more than the 26 existing warnings), a scratch build, and one commit. No push, no `dist/` change.
- Browser testing only when the owner asks.

## Review Focus
- A user whose access was removed while the app is open: the next call returns 403 → show "You no longer have access", not an empty list.
- Same hotel name with different case or spacing: refused with the duplicate message beside the name field.
- A failed or half-finished upload: the record is not saved with a missing file, and the typed text is kept.
- A non-creator: no delete button for meetings, no edit or delete for calendar entries; a 403 from the server is still shown.
- A user with no department or a missing name in Admin lists: sorts last and does not crash search.

---

### Task 1: Access, menu and routes
**Files:** Create `src/utils/hotelAccess.js`, `src/Dashboard/Hotels/useHotelAccess.js`, `src/Dashboard/Hotels/HotelAccessGate.jsx`, `src/Dashboard/Hotels/hotelRoutes.jsx` · Modify `src/reducers/users.js`, `src/Login/Login.jsx`, `src/config/roleNav.js`, `src/App.jsx`
**Produces:**
- `getHotelAccess(user): "MEMBER"|"VIEWER"|"NONE"` — `ADMIN` → `NONE`; `OWNER` → `VIEWER`; else `user.hotelAccess === "MEMBER" ? "MEMBER" : "NONE"`
- `isCreator(record, user): boolean` — compares `record.createdBy.userId` with `user.id`
- reducer `setHotelAccess(value)`; `useHotelAccess()` refreshes from `GET hotel/me` once per app load and keeps the stored value if the call fails
- `hotelRoutes` — a route fragment rendered in every non-admin tree
- menu section `"Hotels"`: Hotel List, Meetings, Shared Calendar (`MEMBER`, `VIEWER`), Hotel Leads (`MEMBER`)

Routes: `/user/hotels`, `/user/hotels/:id`, `/user/hotel-meetings`, `/user/hotel-calendar`, `/user/hotel-leads`, `/user/hotel-leads/excel`.

- [ ] Node script: the five access cases (admin with flag → `NONE`, owner → `VIEWER`, member, flag missing → `NONE`, logged out → `NONE`); run, see it fail
- [ ] Implement; run until it passes
- [ ] Lint, build, commit `feat(hotels): access rule, menu section and routes`

### Task 2: Admin — Users search, filter, sort and password reset
**Files:** Create `src/Dashboard/Admin/Users/userListUtils.js`, `UsersToolbar.jsx`, `ResetPasswordDialog.jsx` · Modify `ViewUsers.jsx`
**Produces:**
- `fetchAllUsers(config)` — pages `GET user?page=&limit=100` until `totalItems`
- `filterAndSortUsers(users, { search, role, department, sort }): users` — `sort` in `name-asc | name-desc | department | role`; `localeCompare` ignoring case; blank department last
- `groupByDepartment(users): [{ department, users }]` — A–Z, "No department" last; a user in two departments appears in both

Paging moves to the browser (10/20/50). Reset password: dialog with new and confirm (minimum 6), sends `PATCH user/:id { password }`.

- [ ] Node script: search by name, e-mail, mobile and designation; both name orders; blank department last; two-department grouping; run, see it fail
- [ ] Implement; run until it passes
- [ ] Lint, build, commit `feat(admin): search, filter, sort and password reset for users`

### Task 3: Admin — Hotel access page, Departments and Coordinators
**Files:** Create `src/Dashboard/Admin/HotelAccess/HotelAccessPage.jsx`, `hotelAccessApi.js` · Modify `src/Layout/AdminLayout.jsx`, `src/App.jsx` (`/dashboard/hotelaccess`), `ViewUsers.jsx` ("Hotels" tag), `ViewDepartment.jsx`, `ViewPC.jsx`
**Consumes:** Task 2 search and sort helpers. **Produces:** `fetchHotelAccess(config)`, `saveHotelAccess({ userIds, access }, config)`

Page: all users except `ADMIN` and `OWNER`; search, department filter, "with access / without"; switch per row; tick rows → "Give access" / "Remove access" with a confirmation. A failed save restores the switch. If `hotel/access` fails on the Users page, the list still shows without tags.

- [ ] Implement; add search and A–Z to Departments and Project coordinators
- [ ] Lint, build, commit `feat(admin): hotel access page and sorted master lists`

### Task 4: Hotel List, contacts and documents
**Files:** Create under `src/Dashboard/Hotels/`: `hotelApi.js`, `hotelRules.js`, `files/uploadHotelFile.js`, `files/FileUploader.jsx`, `files/FileList.jsx`, `Hotels.css`, `list/HotelListPage.jsx`, `list/HotelDialog.jsx`, `detail/HotelDetailPage.jsx`, `detail/ContactsTab.jsx`, `detail/DocumentsTab.jsx`, `detail/ContactDialog.jsx`
**Produces:**
- `normaliseHotelName(name): string` — trim, collapse spaces, lower-case
- `isWebLink(value): boolean` — http or https only
- `checkFile(file, kind): string | null` — types and limits from contract section 5
- `uploadHotelFile({ file, kind, authHeaders, onProgress }): Promise<{ key, name, size, contentType, kind }>`
- `openHotelFile({ key, authHeaders })`

- [ ] Node script: `"grand  palace " === "Grand Palace"` after normalising; `javascript:` link refused; 21 MB pdf refused, 150 MB m4a accepted, `.exe` refused; run, see it fail
- [ ] Implement rules; run until it passes
- [ ] Build the screens
- [ ] Lint, build, commit `feat(hotels): hotel master list with contacts and documents`

### Task 5: Meetings
**Files:** Create `src/Dashboard/Hotels/meetings/MeetingsPage.jsx`, `MeetingDialog.jsx`, `MeetingDrawer.jsx`
**Consumes:** Task 1 `isCreator`, Task 4 upload and file components. Delete only when `isCreator`; a file's remove button only for its uploader. Filters: hotel, date range, search; server paging.

- [ ] Implement; Save stays disabled while an upload runs
- [ ] Lint, build, commit `feat(hotels): meetings with summary, transcript and audio files`

### Task 6: Shared Calendar
**Files:** Create `src/Dashboard/Hotels/calendar/HotelCalendarPage.jsx`, `CalendarEntryDialog.jsx`, `calendarDates.js`
**Produces:** `toStartAt(date, time): isoString` (reads as IST), `dayKeyIST(iso): "YYYY-MM-DD"`
Month view with a hotel filter; tap a day to list and add. Edit and delete only when `isCreator`.

- [ ] Node script: `toStartAt("2027-01-10","00:15")` → `2027-01-09T18:45:00.000Z`, and `dayKeyIST` of it → `2027-01-10`; run, see it fail
- [ ] Implement; run until it passes
- [ ] Lint, build, commit `feat(hotels): shared calendar`

### Task 7: Hotel Leads
**Files:** Create `src/Dashboard/Hotels/leads/HotelLeadsPage.jsx`, `HotelLeadDrawer.jsx`, `HotelLeadView.jsx`, `hotelLeadsExcel.js`, `HotelLeadsSheetPage.jsx`, `leadTotals.js` · Modify `spreadsheetWorkbooksApi.js` (add `SPREADSHEET_MODULE_HOTEL_LEADS = "hotel-leads"`)
**Consumes:** `LeadsCalendar` (`leads`, `loading`), `downloadExcel`, `UniverSheets`.
**Produces:** `leadTotals(leads)` returning the four summary fields of contract section 3.7; used only when the response has no `summary`.
Excel columns follow Track Leads with a **Hotel** column after Status.

- [ ] Node script: the contract's four-lead example (675000/3 and 250000/1); run, see it fail
- [ ] Implement; run until it passes
- [ ] Lint, build, commit `feat(hotels): hotel leads with calendar, Excel and spreadsheet`

### Task 8: Guide and contract wrap-up
**Files:** Modify `AGENTS.md` (structure, section 5 routing, section 8 exports, section 9 backend notes), `docs/api/hotel/HOTEL_BACKEND.md` (status "final", any field that changed while building), the spec status

- [ ] Compare every request path and body in `src/Dashboard/Hotels` and the Admin files with the contract
- [ ] Run all node scripts, lint, scratch build
- [ ] Commit `docs: record the Hotels section and its backend contract`
