# Hotels: meeting type (Client meeting / Hotel meeting) — Backend Change

**Date:** 2026-12-01 · **Applies to:** Hotels meetings and Shared Calendar entries · **Builds on:** `HOTEL_BACKEND.md` (same folder)
**Release order: deploy the backend first, then the frontend.** If the current API rejects unknown fields, the new app could not save until this is live.

## 1. New field

Add `meetingType` to `hotelmeetings` and `hotelcalendarentries`.

| Value | Shown as |
|---|---|
| `"CLIENT"` | Client meeting |
| `"HOTEL"` | Hotel meeting |

These are the only two values. `hotelId` stays required for both types.

## 2. Existing records must keep working
- Records saved before this have **no** `meetingType`. Do **not** reject, hide or auto-fill them, and run **no migration**.
- Do not make the schema field `required` with a default: a default would silently label old records.
- Reads, delete and file handling of an old record work exactly as before.
- Users classify an old record by opening **Edit** and choosing a type.

## 3. Validation

| Request | Rule |
|---|---|
| `POST /hotel/meetings`, `POST /hotel/calendar` | `meetingType` required, `CLIENT` or `HOTEL`, else `400 { "message": "Choose client meeting or hotel meeting." }` |
| `PUT /hotel/meetings/:id`, `PUT /hotel/calendar/:id` | if `meetingType` is sent it must be `CLIENT` or `HOTEL`; if it is **not** sent, keep the stored value (or none) |

If an old, cached copy of the app could still be creating records, treat a missing value on `POST` as "no type" for one release instead of rejecting it.

**Permissions are unchanged:** any member may edit a meeting; only its creator may edit a calendar entry. So an old calendar entry can only be classified by the person who added it.

## 4. Reading and filtering

- Return `meetingType` in `GET /hotel/meetings`, `GET /hotel/meetings/:id` and `GET /hotel/calendar` (omit it or send `null` when not set).
- `GET /hotel/meetings` takes a new optional `meetingType=CLIENT|HOTEL`:
  - filter **before** paging, so `totalItems` counts only matching meetings;
  - without the parameter, return all meetings including those with no type;
  - combines with `hotelId`, `from`, `to`, `search`.
- The calendar needs no new parameter: the app filters the month it already loaded.

## 5. Worked example (acceptance test)

| Meeting | `meetingType` |
|---|---|
| M1 | `CLIENT` |
| M2 | `HOTEL` |
| M3 | `HOTEL` |
| M4 | (added before this change) |

| Request | `totalItems` | Meetings returned |
|---|---:|---|
| `GET /hotel/meetings` | 4 | M1, M2, M3, M4 |
| `GET /hotel/meetings?meetingType=CLIENT` | 1 | M1 |
| `GET /hotel/meetings?meetingType=HOTEL` | 2 | M2, M3 |
| `GET /hotel/meetings?meetingType=HOTEL&limit=1&page=2` | 2 | one of M2 / M3 |

Then: `PUT /hotel/meetings/<M4>` with `meetingType: "CLIENT"` → the `CLIENT` filter returns 2. A `PUT` to M1 without `meetingType` leaves it `CLIENT`. `POST` with `meetingType: "OTHER"` → `400`.

## 6. Checklist
- [ ] Optional `meetingType` on both collections, no default, no migration
- [ ] Validation on create and update
- [ ] Returned in all three reads
- [ ] `meetingType` filter on `GET /hotel/meetings`, applied before paging
- [ ] Old records still list, open, edit and delete
