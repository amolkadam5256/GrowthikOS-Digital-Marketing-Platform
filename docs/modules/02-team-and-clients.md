# 02. Team आणि clients

**थोडक्यात:** प्रत्येक client साठी वेगळी खोली (workspace). कोणत्या व्यक्तीने कोणता client पाहायचा हे ठरवता येते.

**Status:** Partly: people, invitations, seats, custom roles and workspaces work. Client access and workspace separation in every module are new. **Rights:** `team.manage`, `roles.manage`, `workspaces.manage`.

## Screens

- `/dashboard/team`: people, role, workspaces, last active, seats used, invite, remove.
- `/dashboard/roles`: a grid of rights per role.
- `/clients` (new): cards with logo, website, connected services, health, next deadline.
- `/clients/[id]` (new): brand kit, contacts, connections, reports, team, notes.

## Logic

1. Workspace = one client or brand. Every new module stores `workspace_id`.
2. A person sees only the workspaces given to them. Owner and Admin see all.
3. New role **Client**: read reports, approve posts and changes. Takes no seat, but has its own number limit.
4. Removing a person ends their sessions at once and asks who gets their leads and tasks.
5. Templates: a new client can copy workflows, report layout and tasks from another, never contacts or connections.
6. A role can never give more rights than the person who edits it has.

## Data

Existing: `organizations`, `organization_members`, `workspaces`, `workspace_members`, `roles`, `invitations`. New: `brand_kits(workspace_id, logo, colors, fonts, tone, banned_words)`.

## API

`GET|POST|PATCH /clients`, `PUT /clients/{id}/members`, `GET|PUT /clients/{id}/brand-kit`, `POST /team/{user_id}/transfer`.

## Speed and limits

Client list opens in 1 second with 100 clients. Counted by the plan: people, workspaces, client logins.

## Done when

- [ ] A member of client A gets 404 for client B in every module.
- [ ] Seats cannot be passed with two invitations at the same moment.
- [ ] Transfer leaves no lead or task without an owner.

## Tool details

From the saved tools: [08-work-and-documents](../tools/08-work-and-documents.md).
