# Hotels section and Admin improvements — design

**Date:** 2026-12-01 · **Status:** approved and built 2026-12-01 · **Size:** project

## Intent
The same client wanted a second portal. It is built inside this dashboard instead: a **Hotels** menu section that selected staff run themselves. Admin gets a faster way to manage users and to choose who has that section.

## Not included (owner decision, 2026-12-01)
Client folders, personal or shared task lists (Personal Calendar already exists), custom roles, per-hotel assignment, audit log, transcription, Google Calendar, a separate portal or new look.

## Access
| Who | Hotels, Meetings, Shared Calendar | Hotel Leads |
|---|---|---|
| **Hotel member** (switched on by Admin) | view, add, edit; delete per the rules below | view, add, edit, delete |
| **Owner** | view only | no access (open question 1) |
| **Admin** | no Hotels screens; only switches access on and off | no |
| Everyone else | no menu entry; the server refuses | no |

Access is one yes/no per user. Admin and Owner accounts cannot be switched on, so neither ever creates content. A change applies the next time that person opens or reloads the dashboard.

## Screens (menu section "Hotels")
1. **Hotel List** — search, A–Z; add/edit hotel: **name** (required, unique ignoring case and extra spaces), **address** (required), **location link** (optional, http/https).
   A hotel opens to **Contacts** (name required; designation, phone, email; phone or email required) and **Documents** (its own uploads plus files attached to its meetings, each showing who added it and when).
2. **Meetings** — list with hotel, date and search filters; view, add, edit, delete. Fields: hotel, "what meeting", date and time, summary (text), transcription (text), files (documents, transcript files, audio).
3. **Shared Calendar** — month view plus the day's list. Entry: hotel (dropdown), what meeting, short description (optional), date and time. Everyone with access sees all entries and who added each.
4. **Hotel Leads** — same features as Track Leads: summary cards, list and calendar views, status/assignee/month/date-range filters, view/add/edit/delete, Excel download, spreadsheet page. Extra field: **hotel**.

## Edit and delete rules
| Item | Edit | Delete |
|---|---|---|
| Hotel | any member | its creator, and only while it has no meetings, calendar entries or leads |
| Contact | any member | its creator |
| Document / meeting file | — | the person who uploaded it |
| Meeting | any member | **its creator only** |
| Calendar entry | **its creator only** | **its creator only** |
| Hotel lead | any member | any member |

The server enforces every rule; hiding a button is only convenience.

## Admin
- **Users:** search (name, e-mail, mobile, designation); filter by role and department; sort by name A–Z / Z–A, department or role; optional grouping by department; **Reset password** button; a "Hotels" tag on people who have access.
- **Hotel access** (new page): every existing user with department and role, search and department filter, a switch per person, and "give / remove access" for several ticked people.
- **Departments** and **Project coordinators:** search and A–Z order.

## Constraints
- No backend in this repo. Contract: `docs/api/hotel/HOTEL_BACKEND.md`. Screens show errors until it is built.
- Existing look, kits and axios client; no new dependencies; no logo or brand name; usable at 390px.
- Track Leads, Venue master data and Personal Calendar are not changed.
- Files go straight to a private S3 bucket with signed links. Documents up to 20 MB; audio up to 200 MB.
- The data cutoff does not apply: everything here is new data.

## Approaches
**Access**
- **A. One yes/no per user (chosen).** Matches "give access to an existing list of users". Small to build and to run.
- B. Levels or custom roles. More control, but the owner dropped it.
- C. A "HOTEL" department. No backend field, but a user's department also decides their home screen and menu.

**Hotel Leads**
- **A. Separate screen with the same features (chosen).** Reuses the leads calendar, Excel layer and spreadsheet component. Track Leads, used by five roles, cannot break.
- B. Make Track Leads configurable. Less repetition, but changes a 763-line screen people rely on.

## Calls made by Claude — please correct any
1. Address required, location link optional; two hotels cannot share a name.
2. Every member sees every hotel.
3. Meetings can be edited by any member; only delete is limited to the creator.
4. A hotel's Documents tab also lists its meeting files.
5. A calendar entry is separate from a meeting record.
6. A lead is assigned to a hotel member (Track Leads uses project coordinators).
7. If a creator loses access, their meetings and calendar entries stay and cannot be deleted from the app.

## Open questions
1. Should the Owner also **see** Hotel Leads? Assumed no ("only these staffs can use and see it").
2. Should Admin see any Hotels data? Assumed no.
