# Hotels: Notes tab — Backend Change

**Date:** 2026-12-02 · **Applies to:** Hotel detail page, new "Notes" tab beside Contacts and Documents · **Builds on:** `HOTEL_BACKEND.md` (same folder)
**Frontend:** `src/Dashboard/Hotels/detail/NotesTab.jsx`, `NoteDialog.jsx`, `noteRules.js`

This is **purely additive**: one new collection and four new endpoints. No existing endpoint, field or record changes, so nothing already saved is affected. Do **not** add notes to `GET /hotel/hotels/:id`; the app loads them from their own endpoint.

## 1. What a note is

A dated, free-text entry about one hotel, for example a call summary or something to remember. Many notes per hotel.

### Collection `hotelnotes`

| Field | Type | Rule |
|---|---|---|
| `hotelId` | ObjectId | required, must be an existing hotel |
| `text` | string | required, **no maximum length** (see 2) |
| `createdAt` | Date | **set by the server** when the note is created; never taken from the request; never changed afterwards |
| `createdBy` | `{ userId, name }` | server, from the token's user |
| `updatedAt` | Date | server; set to the same instant as `createdAt` on create, changed on every edit |
| `updatedBy` | `{ userId, name }` | server; set on create too |

The app shows "Edited" only when `updatedAt` is more than one second after `createdAt`, so set both from the same value on create.

## 2. Text rules
- Required. Trim spaces at both ends, then reject an empty result with `400 { "message": "Write the note." }`.
- **No length limit.** Do not put `maxlength` in the schema or validation. Make sure the request body limit for these two routes allows large notes (at least 5 MB).
- Keep line breaks and inner spacing exactly as sent. It is plain text: never interpret it as HTML (the app also shows it as plain text).

## 3. Who can do what

Same access value as the rest of Hotels (`MEMBER`, `VIEWER`, `NONE`; see `HOTEL_BACKEND.md` section 1).

| Action | MEMBER | VIEWER (Owner) | ADMIN / others |
|---|:-:|:-:|:-:|
| Read notes | yes | yes | 403 |
| Add a note | yes | 403 | 403 |
| Edit a note | **any MEMBER** | 403 | 403 |
| Delete a note | **creator only** | 403 | 403 |

Deleting someone else's note returns `403 { "message": "Only the person who wrote this note can delete it." }`, including for the Owner. On edit, change only `text`, `updatedAt` and `updatedBy`; ignore `createdAt`, `createdBy` and `hotelId` if they are sent.

(If you later want edit to be creator-only as well, it is one check in the `PUT` handler and one line in the app; tell the frontend.)

## 4. Endpoints

| Endpoint | Body | Reply |
|---|---|---|
| `GET /hotel/hotels/:hotelId/notes` | | `{ "notes": [ … ] }` all notes of the hotel, any order (the app sorts and filters by date itself) |
| `POST /hotel/hotels/:hotelId/notes` | `{ "text": "…" }` | `{ "note": { … } }` |
| `PUT /hotel/notes/:noteId` | `{ "text": "…" }` | `{ "note": { … } }` |
| `DELETE /hotel/notes/:noteId` | | `{ "message": "…" }` |

Unknown hotel or note → `404`. Each note in a reply:

```json
{
  "_id": "…",
  "hotelId": "…",
  "text": "Spoke to the GM.\nRates fixed for March.",
  "createdAt": "2026-12-02T09:30:00.000Z",
  "createdBy": { "userId": "u1", "name": "Asha" },
  "updatedAt": "2026-12-02T09:30:00.000Z",
  "updatedBy": { "userId": "u1", "name": "Asha" }
}
```

## 5. Hotel deletion
- Deleting a hotel also deletes its notes (as it does for contacts and its own documents).
- Notes do **not** make a hotel "in use": the existing `409 IN_USE` rule (meetings, calendar entries, leads) is unchanged.

## 6. Existing data
- Every existing hotel simply has no notes yet: `GET …/notes` returns `{ "notes": [] }`. No migration.
- Existing endpoints and their replies stay exactly as they are.
- Release order is free. If the frontend goes out first, only the Notes tab shows "Failed to load notes" with a Retry button; Contacts, Documents and everything else keep working.

## 7. Worked example (acceptance test)

Asha and Ravi are MEMBERs. Meera is the Owner. Grand Palace has no notes.

| # | Action | Result |
|---|---|---|
| 1 | Asha `GET /hotel/hotels/<GP>/notes` | `{ "notes": [] }` |
| 2 | Asha `POST` `{ "text": "  Spoke to the GM.\nRates fixed.  " }` | `201`; text saved as `Spoke to the GM.\nRates fixed.`; `createdAt` = `updatedAt` = server time |
| 3 | Asha `POST` `{ "text": "   " }` | `400` |
| 4 | Asha `POST` a 400 000-character text | `201`, saved in full |
| 5 | Ravi `PUT` Asha's note | `200`; `text` changes, `updatedBy` = Ravi, `updatedAt` later, `createdAt` and `createdBy` still Asha |
| 6 | Ravi `PUT` with `createdAt` in the body | `200`; `createdAt` is unchanged |
| 7 | Ravi `DELETE` Asha's note | `403` |
| 8 | Meera `GET` notes | `200`, sees both notes |
| 9 | Meera `POST`, `PUT` or `DELETE` | `403` |
| 10 | Asha `DELETE` her own note | `200`; it no longer lists |
| 11 | Asha deletes Grand Palace (no meetings, calendar entries or leads) | `200`; its remaining notes are gone too |
| 12 | A user without Hotels access `GET` notes | `403` |

## 8. Checklist
- [ ] Collection `hotelnotes` with the fields above
- [ ] `createdAt` set by the server and immutable; `updatedAt` equals it on create
- [ ] No maximum length on `text`; request body limit at least 5 MB on these routes
- [ ] Text trimmed at the ends; blank rejected; line breaks kept
- [ ] Read: MEMBER and VIEWER. Add and edit: MEMBER. Delete: creator only
- [ ] The four endpoints with the replies above
- [ ] Hotel delete removes its notes and is not blocked by them
- [ ] `GET /hotel/hotels/:id` is unchanged
