# 23. Projects, calendar आणि approvals

**थोडक्यात:** कोणाला काय करायचे, कधीपर्यंत, आणि client ने मान्य केले का.

**Status:** New. A small task list exists on the dashboard. **Rights:** `projects.read`, `projects.write` *(new)*.

## Screens

`/tools/projects` board and list, `/tools/projects/[id]`, `/tools/calendar` posts, campaigns, tasks and meetings together, `/tools/approvals`, `/a/[token]` approval page for a client without login, `/book/[name]` appointment page.

## Logic

1. A task has a client, person, date, priority, checklist, files, comments, time spent.
2. Every module can make a task: an SEO problem, a bad review, a lead without contact. The task closes when the problem is solved.
3. Templates: "New client", "Monthly SEO", "Campaign launch" with dates counted from the start.
4. **One approval system for everything:** posts, ads, pages, reports, website changes. States: Waiting, Approved, Changes wanted, Expired.
5. Approval belongs to an exact version. Edit after approval needs a new one.
6. A client link works for one item, ends after 7 days and records name, time and IP.
7. Reminder after 24 hours, then the manager.
8. Booking uses real free time from Google Calendar and prevents two people in one place.

## Data

Existing: `projects`, `task_items`. New: `task_comments`, `task_templates`, `approvals(kind, item_id, version, state, decided_by)`, `bookings`, `calendar_connections`.

## API

`GET|POST|PATCH /tasks`, `POST /approvals`, `POST /approvals/{id}/decide`, `GET /calendar`, `POST /public/bookings/{name}`.

## Done when

- [ ] Changing a post after approval blocks publishing.
- [ ] Two people cannot book the same time.
- [ ] A person sees only tasks of their own clients.

## Tool details

From the saved tools: [07-leads-booking-giveaways](../tools/07-leads-booking-giveaways.md), [08-work-and-documents](../tools/08-work-and-documents.md).
