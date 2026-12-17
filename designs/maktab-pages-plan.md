# Maktab pages migration plan

Remaining source designs that live under the `/maktab` section, split into four
phases by the role that owns each page. Source of truth for the designs is
`designs/manifest.md`; this plan only covers the rows listed below.

Scope: 13 of the 17 `proposed` rows (building panels 11–15, 17, 18, 77–80,
82, 83) plus 7 `migrated`/`done` rows that only need verification. The four
remaining proposed rows (87a, 88, 88a, 89) stay out of scope.

## Decisions taken

- **Roles:** the four phases map to the application's real roles —
  `org_admin` (admin), `team_worker`, `emtedad_admin` (emtedad), and the
  `community` active context (`community_member`, or an org role whose
  `activeContext` is `community`).
- **Routes:** every new page is nested under `/maktab`, with no extra `office`
  segment: `maktab` already means office in Arabic, so `/maktab/office/...`
  would read as "office/office/...". The manifest `Target` fields for the
  affected rows must be updated in the same change that marks them `migrated`.
- **Already-migrated rows are verification-only.** No rebuild: confirm route,
  guard, source parity, and that no `/maktab` link is broken.
- **Data:** typed route-local `data.ts` fixtures only. No backend work in this
  plan; note the endpoint each page will need.
- **Panel-87a** (`maktab/announcements/meetings/create`) is **out of scope**.
  Panels 88, 88a, 89 are also untouched by this plan.
- **Navigation:** the `/maktab` section gets one shared sub-navigation
  (`الأرصدة · المحفوظات · الفريق · الإشعارات · الرسائل`) rendered by
  `app/[lang]/(dashboard)/maktab/layout.tsx`, with items filtered by role and
  context, mirroring how `SidebarNavMenu` filters its links.
- **Guards:** each route wraps its content in the existing guard component:
  `RoleRouteGuard` for single-role pages and `CommunityRouteGuard` for the
  community phase. Do not add a new guard component.

## Route map

| Panel | Page                  | Route                        | Guard / roles                | Phase |
| ----- | --------------------- | ---------------------------- | ---------------------------- | ----- |
| —     | جذر القسم             | `/maktab`                    | role-aware gateway           | 2     |
| 11    | المكتب: الأرصدة       | `/maktab/balances`           | `org_admin`                  | 1     |
| 12    | تفاصيل رصيد شهمهم     | `/maktab/balances/shahamham` | `org_admin`                  | 1     |
| 13    | رصيد حكيمة            | `/maktab/balances/hakima`    | `org_admin`                  | 1     |
| 14    | المحفوظات             | `/maktab/favourites`         | `org_admin`                  | 1     |
| 15    | إدارة الفريق: الأعضاء | `/maktab/team`               | `org_admin`                  | 1     |
| 16    | دعوة عضو فريق         | `/maktab/team/invite`        | `org_admin` (exists)         | 1     |
| 17    | مديرو المؤسسة         | `/maktab/team/admins`        | `org_admin`                  | 1     |
| 18    | التكليفات             | `/maktab/team/assignments`   | `org_admin`                  | 1     |
| 77    | مكتب عضو الفريق       | `/maktab`                    | `team_worker` (section home) | 2     |
| 78    | عمليات                | `/maktab/operations`         | `team_worker`                | 2     |
| 79    | مسوداتي               | `/maktab/drafts`             | `team_worker`                | 2     |
| 80    | طلباتي الشخصية        | `/maktab/my-asks`            | `team_worker`                | 2     |
| 83    | مكتب الفريق           | `/maktab/teams`              | `emtedad_admin`              | 3     |
| 84    | إدارة المؤسسات        | `/management/organizations`  | `emtedad_admin` (exists)     | 3     |
| 85    | إدارة الأعضاء         | `/management/members`        | `emtedad_admin` (exists)     | 3     |
| 86    | إدارة الحكم           | `/hakima/governance`         | `emtedad_admin` (exists)     | 3     |
| 86a   | إنشاء استبيان         | `/hakima/surveys/create`     | `emtedad_admin` (exists)     | 3     |
| 81    | صفحة الجمهور العامة   | `/[lang]` landing            | public (done)                | 4     |
| 81a   | عالش: الواجهة العامة  | `/[lang]` landing            | public (done)                | 4     |
| 82    | مكتب الجمهور          | `/maktab/public`             | community context            | 4     |

Two routes are named to avoid collisions after dropping the `office` segment:
`/maktab` itself is the team worker's office home (panel 77), and panel 83's
team office uses the plural `/maktab/teams` so it does not clash with panel
15's `/maktab/team` roster.

## Shared groundwork (do inside Phase 1, before the first page)

1. **`/maktab` root** — today `next.config.ts` redirects `/maktab` to
   `/maktab/balances`, so no `page.tsx` exists at the section root. Phase 1 keeps
   that redirect; Phase 2 (`team_worker`) replaces it with panel 77 and a
   role-aware gateway (`org_admin` → `/maktab/balances`, `emtedad_admin` →
   `/maktab/teams`, `community_member` → `/maktab/public`). Keep the
   guard-based redirect behaviour intact.
2. **Shared sub-nav components, not `layout.tsx`** — the designs place the tab
   row _below_ each page's own head, so a layout-level nav cannot match them.
   Phase 1 ships `components/MaktabOfficeNav.tsx` (أرصدة/مفضلة/فريق/رسائل/إشعارات,
   with `active` and optional `className`) and `components/MaktabTeamNav.tsx`
   (أعضاء/مديرين/تكليفات, with `active`, counts, and `showDrafts`). Each page
   renders the nav itself. Phases 2 and 4 reuse `MaktabOfficeNav` with their own
   active tab.
3. **Locale domain** — add `i18n/dictionary/{ar,en}/maktab.json` and register it
   in `i18n/dictionary/*/index.ts`. Phase 1 added one namespace per panel
   (`maktabNav`, `maktabBalances`, `maktabBalanceDetails`, `maktabHakima`,
   `maktabFavourites`, `maktabTeam`, `maktabAdmins`, `maktabAssignments`); reuse
   `communication.json` for notifications/messages and `global.json` for brand,
   currency, month names, and shared badges.
4. **Manifest hygiene** — each landing change updates the row's `Target`, its
   status badge, and both progress summaries at the top of `manifest.md`.

Shared conventions for every page below:

- Read only the listed design HTML; convert its CSS to element-level Tailwind
  utilities. No page-specific CSS files.
- Reuse the listed `components/` modules and `components/ui/*` primitives
  before creating anything. Create a shared component only when a second page
  in this plan needs it, then name it in both manifest rows.
- Inspect `icons/` first and reuse a matching `@/icons/*.svg`; stop and ask if
  none matches.
- Dynamic content goes in a typed route-local `data.ts`; static visible copy
  goes in the locale JSON.
- Source copy is Arabic RTL. Keep both locales in sync.
- Verify each phase with `bun run lint:check` and a manual walk of every route
  with the matching role; run `bun run build` once at the end of the phase.

---

## Phase 1 — `org_admin` (panels 11–18)

The organization management office: balances, saved items, and the team area.
This phase also lands the shared sub-nav components and the `maktab` locale
domain, so it must merge before Phases 2 and 4 reuse them. Panel 16 is
verification only; its team links were retargeted to `/maktab/team/admins` and
`/maktab/team/assignments`.

| #   | Source                                    | Route                        | Reuse                                                             | Status   | Notes / fixture shape                                                                                                                                                     |
| --- | ----------------------------------------- | ---------------------------- | ----------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 11  | `panel-11-maktab-balances.html`           | `/maktab/balances`           | `AnimatedNumber`, `ProgressMeter`, `RoleRouteGuard`               | ✅ Done  | API-integrated: `getOffice` + `getTeam`; hakima card disabled; no `data.ts`.                                                                                              |
| 12  | `panel-12-shahamham-balance-details.html` | `/maktab/balances/shahamham` | `AnimatedNumber`, `ProgressMeter`, `RoleRouteGuard`, `EmptyState` | ✅ Done  | API-integrated: `getOffice` + `getTeam` + `getShahamhamDetails`; EmptyState fallbacks; backend endpoint added. `data.ts` retains `lastMovementFixture`/`joinedAtFixture`. |
| 13  | `panel-13-hakima-balance.html`            | `/maktab/balances/hakima`    | `AnimatedNumber`, `ProgressMeter`, `RoleRouteGuard`               | ✅ Done  | Fixture data only (`data.ts`); hakima endpoint not wired yet.                                                                                                             |
| 14  | `panel-14-favourites.html`                | `/maktab/favourites`         | `ui/card`, `ui/badge`, `ui/button`, `ui/toggle-group`             | ⏳       | Saved offers/members with type + market filters, empty state.                                                                                                             |
| 15  | `panel-15-team-management.html`           | `/maktab/team`               | `EntityCard`, `ui/avatar`, `ui/button`, `ui/dialog`               | ✅ Prior | Member roster with role/status badges and links to invite, admins, assignments.                                                                                           |
| 16  | `panel-16-invite-worker.html`             | `/maktab/team/invite`        | `InvitationIssueForm`, `RoleRouteGuard`, `ui/*`                   | ✅ Prior | **Verification only** — route already exists; confirm guard, copy parity, and back link to `/maktab/team`.                                                                |
| 17  | `panel-17-admins.html`                    | `/maktab/team/admins`        | `EntityCard`, `ui/avatar`, `ui/button`, `ui/dialog`               | ✅ Prior | Admin list, add/remove dialog, last-admin protection notice.                                                                                                              |
| 18  | `panel-18-assignments.html`               | `/maktab/team/assignments`   | `EntityCard`, `ui/avatar`, `ui/button`, `ui/dialog`               | ⏳       | Assignment rows with assignee picker, search/filter, and empty state.                                                                                                     |

Phase exit criteria:

- `/maktab` still resolves for all four roles (via the `next.config.ts`
  redirect) and never 404s; the role-aware gateway lands in Phase 2.
- Each page's sub-nav highlights the active tab; `الفريق` renders only on
  `org_admin` pages, and `الإشعارات`/`الرسائل` keep pointing at the existing
  routes.
- All panels 11–18 are reachable, guarded, and lint-clean; manifest rows for
  11–15, 17, 18 are `migrated`, and row 16 stays `migrated`.

## Phase 2 — `team_worker` (panels 77–80)

The worker's own office hub and its three sub-pages. The hub is the `/maktab`
root itself, so this phase replaces the Phase 1 stub instead of adding an
`office` branch, and it reuses the `khalli-khales/my-offers` precedent for
role-scoped content.

| #   | Source                           | Route                | Reuse                                                         | Notes / fixture shape                                                                                                                                                        |
| --- | -------------------------------- | -------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 77  | `panel-77-worker-office.html`    | `/maktab`            | `InfoCard`, `ui/card`, `ui/badge`, `ui/button`, `EntityCard`  | Office hub with an in-page tab row (الأرصدة/رسايلي/إشعاراتي/تقييماتي/المفضلة). Tabs switch client-side state; deep links to operations/drafts/my-asks live in the page head. |
| 78  | `panel-78-operations.html`       | `/maktab/operations` | `EntityCard`, `ui/card`, `ui/badge`, `ui/button`, `ui/dialog` | Assigned work queue; the design's assignment link stays inside the worker's office and must not point at the `org_admin` `/maktab/team/assignments` route.                   |
| 79  | `panel-79-my-drafts.html`        | `/maktab/drafts`     | `EntityCard`, `ui/card`, `ui/badge`, `ui/button`              | Draft offers/services/activities with edit links into the existing `namliya/*` and `khalli-khales/*` create routes.                                                          |
| 80  | `panel-80-my-personal-asks.html` | `/maktab/my-asks`    | `EntityCard`, `ui/card`, `ui/badge`, `ui/button`, `ui/dialog` | Personal asks with status chips, action dialog, and a link to the exchange complaint route (panel-63).                                                                       |

Phase exit criteria:

- `team_worker` sees the panel-77 hub at `/maktab` itself; `org_admin` still
  lands on `/maktab/balances` and cannot open the worker routes by URL.
- The hub tab row is keyboard-operable and preserves the design's per-tab
  content; drafts/ask links point at real existing routes only.
- Manifest rows 77–80 are `migrated`; the count of proposed rows drops by four.

## Phase 3 — `emtedad_admin` (panels 83–86a)

The platform-operator view: one team office, then the existing organization,
member, and governance consoles. Only panel 83 is new work.

| #   | Source                                | Route                       | Status      | Verification / notes                                                                                                                                                          |
| --- | ------------------------------------- | --------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 83  | `panel-83-team-office.html`           | `/maktab/teams`             | Build       | Network/budget/inbox/messages tab row for a chosen office; `EntityCard` + `ui/*`, typed fixture for the selected office. Reuse the Phase 2 sub-nav shell with different tabs. |
| 84  | `panel-84-org-management.html`        | `/management/organizations` | Verify only | Confirm `emtedad_admin` guard, invite link to `management/organizations/invite`, and that the shared `/maktab` nav components do not shadow it.                               |
| 85  | `panel-85-member-management.html`     | `/management/members`       | Verify only | Confirm guard and member profile links open `/member/[id]`.                                                                                                                   |
| 86  | `panel-86-governance-management.html` | `/hakima/governance`        | Verify only | Confirm hash-tab sync and the `#srv` back-link target used by 86a.                                                                                                            |
| 86a | `panel-86a-create-survey.html`        | `/hakima/surveys/create`    | Verify only | Confirm back link lands on `/hakima/governance#srv` and that the sidebar rewrites `/hakima` → `/hakima/governance` for `emtedad_admin`.                                       |

Phase exit criteria:

- `/maktab/teams` is guarded to `emtedad_admin` and linked from the `/maktab`
  sub-nav.
- The four verification rows are checked against their designs; note any visual
  drift as a separate follow-up rather than editing them in this phase.
- Manifest row 83 is `migrated`; the four existing rows keep their status.

## Phase 4 — community context (panels 81, 81a, 82)

The public/community-facing surface. Panels 81 and 81a are already complete;
this phase only builds the public office and closes the loop between the three.

| #   | Source                         | Route             | Status      | Verification / notes                                                                                                                                                                                          |
| --- | ------------------------------ | ----------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 81  | `panel-81-public-landing.html` | `/[lang]` landing | Verify only | Confirm the logged-out landing links to `/maktab/public` and to the community boards.                                                                                                                         |
| 81a | `panel-81a-alaesh-public.html` | `/[lang]` landing | Verify only | Confirm the عالش section renders on the landing for signed-out visitors.                                                                                                                                      |
| 82  | `panel-82-public-office.html`  | `/maktab/public`  | Build       | Public office page: balances/messages/notifications/ratings/favourites tab row, office header, links to member profile and offer detail. `CommunityRouteGuard`; typed fixtures for the office and its people. |

Phase exit criteria:

- A `community`-context user reaches `/maktab/public` from `/maktab`; an
  `org`-context user is redirected away by the guard.
- Landing links from 81/81a resolve; no anonymous route leaks a dashboard
  component that assumes a session.
- Manifest rows 81/81a stay `done`; row 82 becomes `migrated` and its `Target`
  is updated.

## Open decision to confirm before Phase 4

Panel 82 is titled “مكتب الجمهور” and is reached from the public landing, but the
manifest and this plan place it inside the authenticated `(dashboard)` group at
`/maktab/public`.
If it must be viewable while signed out, it should instead live outside that
group (for example alongside the landing routes) with no guard. Confirm which
behaviour is intended before implementing it; everything else in this plan is
independent of that choice.

## Order and dependencies

1. Phase 1 first — it creates the shared nav components and the
   `maktab.json` locale domain.
2. Phase 2 depends on the nav components and replaces the `/maktab` redirect.
3. Phase 3 reuses the Phase 2 office shell for panel 83; its verification rows
   are independent and can run in parallel.
4. Phase 4 depends on the nav components and on the Phase 1 tab conventions.

## Verification checklist (per phase)

- `bun run lint:check` in `emtedad-web`.
- `bun run build` at phase end.
- Manual: sign in as each role in scope, open `/maktab`, walk every route in
  the phase, and check back links, tab state, and guard redirects to
  `/unauthorized`.
- `designs/manifest.md`: row statuses, `Target` paths, and both progress
  summaries updated in the same commit as the routes.
- Record any backend endpoint still mocked in the page's `data.ts` so the API
  follow-up is visible.
