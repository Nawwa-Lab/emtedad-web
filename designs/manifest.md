# UI migration manifest

`status`: `done` = completed/out of scope, `existing` = a matching Next route exists but needs visual comparison, `proposed` = dashboard route requires approval before creation, `migrated` = implemented and linted.

## Migration progress

**Status: In progress** — `███████████████████░` **98% (106/108)**

| Work status                         | Rows |
| ----------------------------------- | ---: |
| Completed (`migrated` + `done`)     |  106 |
| Awaiting visual review (`existing`) |    0 |
| Not started (`proposed`)            |    2 |

| Family          | Progress          | Complete | Review | Proposed | Total |
| --------------- | ----------------- | -------: | -----: | -------: | ----: |
| account         | `██████████` 100% |        1 |      0 |        0 |     1 |
| agreements      | `██████████` 100% |        2 |      0 |        0 |     2 |
| alaesh          | `██████████` 100% |        4 |      0 |        0 |     4 |
| announcements   | `█████░░░░░` 50%  |        1 |      0 |        1 |     2 |
| balances        | `██████████` 100% |        3 |      0 |        0 |     3 |
| communication   | `██████████` 100% |        4 |      0 |        0 |     4 |
| dashboard shell | `██████████` 100% |        2 |      0 |        0 |     2 |
| entry           | `██████████` 100% |        5 |      0 |        0 |     5 |
| etabat          | `██████████` 100% |        7 |      0 |        0 |     7 |
| fahs-mahs       | `██████████` 100% |       10 |      0 |        0 |    10 |
| genny           | `██████████` 100% |        3 |      0 |        0 |     3 |
| hakima          | `██████████` 100% |       11 |      0 |        0 |    11 |
| khalli-khales   | `██████████` 100% |       17 |      0 |        0 |    17 |
| landing         | `██████████` 100% |        4 |      0 |        0 |     4 |
| management      | `██████████` 100% |        2 |      0 |        0 |     2 |
| member          | `██████████` 100% |        1 |      0 |        0 |     1 |
| namliya         | `██████████` 100% |        9 |      0 |        0 |     9 |
| office          | `██████████` 100% |        6 |      0 |        0 |     6 |
| organization    | `██████████` 100% |        4 |      0 |        0 |     4 |
| ratings         | `██████████` 100% |        2 |      0 |        0 |     2 |
| search          | `██████████` 100% |        1 |      0 |        0 |     1 |
| shared states   | `██████████` 100% |        1 |      0 |        0 |     1 |
| shbeik          | `██████████` 100% |        2 |      0 |        0 |     2 |
| team            | `██████████` 100% |        4 |      0 |        0 |     4 |
| transfers       | `░░░░░░░░░░` 0%   |        0 |      0 |        1 |     1 |

## Agent workflow

For one migration batch, read only the selected entries and their source HTML. Convert source CSS to element-level Tailwind utilities, implement the `Target Next.js file`, reuse the modules in `Reuse first`, and use `components/ui/*` for the appropriate existing primitive. Use the applicable dashboard layout before creating a new layout. Inspect `icons/` before using an SVG; reuse a matching `@/icons/*.svg` asset or request approval if none matches. Put feature copy in its domain locale JSON and cross-domain business copy in `global.json`; keep dynamic states in typed route-local `data.ts` fixtures. Do not create a shared component unless at least two approved entries need it; record that component in both entries when created. Update the entry to `migrated` only after the route is implemented and linted. Whenever an entry status changes, update both progress summaries above in the same change.

**`designs/panel-00-landing.html`** — landing · ![done](https://img.shields.io/badge/done-green)

- **Target:** `app/[lang]/(landing)/page.tsx`
- **Reuse first:** `components/landing/LandingPage.tsx`
- **Notes:** Completed landing scope.

**`designs/panel-00a-landing-logged-in.html`** — landing · ![done](https://img.shields.io/badge/done-green)

- **Target:** `app/[lang]/(landing)/page.tsx`
- **Reuse first:** `components/landing/LandingPage.tsx`
- **Notes:** Completed landing scope.

**`designs/panel-01-login.html`** — entry · ![done](https://img.shields.io/badge/done-green)

- **Target:** `app/[lang]/(entry)/login/page.tsx`
- **Reuse first:** Existing completed page; no migration work
- **Notes:** Completed entry scope.

**`designs/panel-02-password-reset.html`** — entry · ![done](https://img.shields.io/badge/done-green)

- **Target:** `app/[lang]/(entry)/reset-password/page.tsx`
- **Reuse first:** Existing completed page; no migration work
- **Notes:** Completed entry scope.

**`designs/panel-03-invite-signup.html`** — entry · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(entry)/invitation/[type]/page.tsx`
- **Reuse first:** `components/Form.tsx`, `components/ui/*`
- **Notes:** Member invitations use token preview and acceptance APIs; locked email is never submitted.

**`designs/panel-03a-invite-signup-company.html`** — entry · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(entry)/invitation/[type]/page.tsx`
- **Reuse first:** `components/Form.tsx`, `components/ui/*`
- **Notes:** Organization invitations use the contract-backed two-step registration and pending-approval state.

**`designs/panel-04-context-selection.html`** — entry · ![done](https://img.shields.io/badge/done-green)

- **Target:** `app/[lang]/(entry)/context-selection/page.tsx`
- **Reuse first:** Existing completed page; no migration work
- **Notes:** Completed entry scope.

**`designs/panel-05-app-shell.html`** — dashboard shell · ![done](https://img.shields.io/badge/done-green)

- **Target:** `app/[lang]/(dashboard)/layout.tsx`
- **Reuse first:** `components/Header.tsx`, `components/SidebarNavMenu.tsx`
- **Notes:** Existing shared shell approved as completed.

**`designs/panel-06-quick-action.html`** — dashboard shell · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `components/QuickAction.tsx`
- **Reuse first:** `components/ui/dialog.tsx`, `app/[lang]/(dashboard)/layout.tsx`
- **Notes:** Header-triggered overlay contained inside the dashboard content region; no standalone route.

**`designs/panel-07-search-results.html`** — search · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/search/[term]/[filter]/page.tsx`
- **Reuse first:** `components/ui/dialog.tsx`, `components/ui/empty-state.tsx`, `components/ui/button.tsx`
- **Notes:** Rebuilt search results, URL-driven header search, filters, offer details, saved state, and empty results.

**`designs/panel-08-org-public-profile.html`** — organization · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/organization/[id]/page.tsx`
- **Reuse first:** `components/OrganizationProfileHeader.tsx`, `components/OrganizationOfferCarousel.tsx`, `components/OrganizationTeam.tsx`, `components/ui/*`
- **Notes:** Public organization API drives identity, organization details, links, and team; offer content remains typed mock data.

**`designs/panel-08a-org-human-services.html`** — organization · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/organization/[id]/human-services/page.tsx`
- **Reuse first:** `components/OrganizationProfileHeader.tsx`, `components/OrganizationListings.tsx`, `components/OrganizationOfferCard.tsx`, `components/ui/*`
- **Notes:** Marketplace sections, source copy, counts, prices, ratings, and actions matched; listings await a backend endpoint.

**`designs/panel-08b-org-material-resources.html`** — organization · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/organization/[id]/material-resources/page.tsx`
- **Reuse first:** `components/OrganizationProfileHeader.tsx`, `components/OrganizationListings.tsx`, `components/OrganizationOfferCard.tsx`, `components/ui/*`
- **Notes:** Marketplace sections, source copy, counts, prices, ratings, and actions matched; listings await a backend endpoint.

**`designs/panel-09-satisfaction-breakdown.html`** — organization · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/organization/[id]/satisfaction/page.tsx`
- **Reuse first:** `components/OrganizationSatisfaction.tsx`, `components/StatusBadge.tsx`, `components/ui/card.tsx`
- **Notes:** API-backed organization identity with source-matched tabbed satisfaction fixtures until ratings endpoints exist.

**`designs/panel-10-member-public-profile.html`** — member · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/member/[id]/page.tsx`
- **Reuse first:** `components/OrganizationOfferCarousel.tsx`, `components/StatusBadge.tsx`, `components/ui/*`
- **Notes:** Public member API drives identity, bio, skills, and organization; service and review content remains typed mock data.

**`designs/panel-11-maktab-balances.html`** — balances · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/maktab/balances/page.tsx`
- **Reuse first:** `components/MaktabOfficeNav.tsx`, `components/AnimatedNumber.tsx`, `components/ProgressMeter.tsx`, `components/RoleRouteGuard.tsx`
- **Notes:** API-integrated: fetches `workspaceApi.getOffice('organization')` and `workspaceApi.getTeam(orgId)` in parallel. Shahamham, credit, and services cards use real balance data; hakima card disabled pending endpoint. Member caps derived from team API. No `data.ts`.

**`designs/panel-12-shahamham-balance-details.html`** — balances · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/maktab/balances/shahamham/page.tsx`
- **Reuse first:** `components/AnimatedNumber.tsx`, `components/ProgressMeter.tsx`, `components/RoleRouteGuard.tsx`, `components/ui/empty-state.tsx`, `icons/wave.svg`, `icons/dna.svg`
- **Notes:** API-integrated: fetches `getOffice`, `getTeam`, and `getShahamhamDetails` in parallel. Summary strip, monthly chart, decay rows, and activity list all from API with `EmptyState` fallbacks. Backend endpoint `GET /views/offices/shahamham` added to identity service. `data.ts` retains only `lastMovementFixture` and `joinedAtFixture` (no ledger API yet).

**`designs/panel-13-hakima-balance.html`** — balances · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/maktab/balances/hakima/page.tsx`
- **Reuse first:** `components/AnimatedNumber.tsx`, `components/ProgressMeter.tsx`, `components/RoleRouteGuard.tsx`
- **Notes:** Implemented with typed fixture data (`data.ts`). Point pools, share/decay figures, and cycle history all render from fixtures. Hakima card on the balances overview is disabled pending a backend endpoint. The page itself is fully functional and navigable.

**`designs/panel-14-favourites.html`** — account · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/maktab/saved/page.tsx`
- **Reuse first:** `components/MaktabOfficeNav.tsx`, `@/icons/circles.svg`, `@/icons/plant.svg`, `@/icons/star.svg`, `@/icons/target.svg`
- **Notes:** Saved/favourites page with market filter chips, 2-col card grid, and detail overlay dialog. All roles. Fixture data in `maktab/saved/data.ts`. Locale namespace `maktabSaved`.

**`designs/panel-15-team-management.html`** — team · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/maktab/team/page.tsx`
- **Reuse first:** `components/MaktabTeamNav.tsx`, `components/StatusBadge.tsx`, `components/ui/avatar.tsx`, `components/ui/button.tsx`, `components/ui/dialog.tsx`, `components/RoleRouteGuard.tsx`
- **Notes:** Member roster, per-member stats, expandable options, and the removal confirmation are client-side over the identity workspace API (`/views/organizations/:id/team`); remove action calls the organizations API. Logged-in user's card renders first with a "You" badge. Avatars use the shared `Avatar` component; rating badges use `StatusBadge` pill shape.

**`designs/panel-16-invite-worker.html`** — team · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/maktab/team/invite/page.tsx`
- **Reuse first:** `components/InvitationIssueForm.tsx`, `components/RoleRouteGuard.tsx`, `components/ui/*`
- **Notes:** Name/email invitation form integrated with the identity API; pending invitations remain typed fixtures. Team links now target `/maktab/team/admins` and `/maktab/team/tasks`.

**`designs/panel-17-admins.html`** — team · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/maktab/team/admins/page.tsx`
- **Reuse first:** `components/MaktabTeamNav.tsx`, `components/StatusBadge.tsx`, `components/ui/avatar.tsx`, `components/ui/button.tsx`, `components/RoleRouteGuard.tsx`
- **Notes:** Current admins and promotable members fetched from the identity workspace API (`/views/organizations/:id/admins` and `/team`); promote/demote call the organizations API; last-admin protection is client-side. Logged-in admin renders first with a "You" badge. Avatars use the shared `Avatar` component; rating badges use `StatusBadge` pill shape.

**`designs/panel-18-assignments.html`** — team · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/maktab/team/tasks/page.tsx`
- **Reuse first:** `components/MaktabOfficeNav.tsx`, `components/MaktabTeamNav.tsx`, `components/RoleRouteGuard.tsx`
- **Notes:** Task/assignment page with status filter chips, task cards with approval flow. `org_admin` only. Fixture data in `maktab/team/tasks/data.ts`. Locale namespace `maktabTasks`.

**`designs/panel-19-notifications.html`** — communication · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/maktab/notifications/page.tsx`
- **Reuse first:** `components/NotificationBell.tsx`, `components/NotificationText.tsx`, `components/ui/*`

**`designs/panel-20-messages-list.html`** — communication · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/maktab/messages/page.tsx`
- **Reuse first:** `components/ui/avatar.tsx`, `app/[lang]/(dashboard)/maktab/messages/tag-badge.tsx`
- **Notes:** Market sections, unread corner badges, gold note block, and typed conversation fixtures.

**`designs/panel-21-conversation.html`** — communication · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/exchange/[id]/layout.tsx` + `app/[lang]/(dashboard)/exchange/[id]/conversation/page.tsx`
- **Reuse first:** `components/ui/avatar.tsx`, `components/ui/card.tsx`, `components/ui/button.tsx`, `app/[lang]/(dashboard)/exchange/[id]/_components/exchange-header.tsx`, `app/[lang]/(dashboard)/exchange/[id]/_components/helpers.ts`
- **Notes:** Decomposed into exchange-centric layout with tab navigation and three child routes (conversation, agreement, files).

**`designs/panel-21a-conversation-create-contract.html`** — communication · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/exchange/[id]/agreement/create/page.tsx`
- **Reuse first:** `components/ui/button.tsx`, `components/ui/dialog.tsx`, `components/ui/input.tsx`, `components/ui/textarea.tsx`
- **Notes:** Agreement creation dialog inside the exchange layout; uses exchange ID directly via `useExchange()` context.

**`designs/panel-22-agreement.html`** — agreements · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/exchange/[id]/agreement/page.tsx`
- **Reuse first:** `components/ui/card.tsx`, `components/ui/badge.tsx`, `components/ui/button.tsx`, `app/[lang]/(dashboard)/exchange/[id]/_components/diff-box.tsx`
- **Notes:** Agreement terms and lock notice inside the exchange layout; amendments card links to the amendments sub-route.

**`designs/panel-22_1-agreement-amendments.html`** — agreements · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/exchange/[id]/agreement/amendments/page.tsx`
- **Reuse first:** `components/ui/card.tsx`, `components/ui/badge.tsx`, `components/ui/button.tsx`, `app/[lang]/(dashboard)/exchange/[id]/_components/diff-box.tsx`, `app/[lang]/(dashboard)/exchange/[id]/_components/fixture-data.ts`
- **Notes:** Shared DiffBox; per-row/all settle state machine swaps to the empty state after 700ms. Uses fixture data until backend amendments endpoint is ready.

**`designs/panel-23-namliya-browse.html`** — namliya · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/namliya/service-offers/page.tsx`
- **Reuse first:** `components/ServicesCard.tsx`, `components/ui/toggle-group.tsx`
- **Notes:** Resource offers have a separate existing route.

**`designs/panel-24-service-offer-detail.html`** — namliya · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/namliya/service-offers/detail/[id]/page.tsx`
- **Reuse first:** `components/EntityCard.tsx`, `components/RequestActionCard.tsx`, `components/ui/*`

**`designs/panel-25-resource-offer-detail.html`** — namliya · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/namliya/resource-offers/detail/[id]/page.tsx`
- **Reuse first:** `components/EntityCard.tsx`, `components/RequestActionCard.tsx`, `components/ui/*`

**`designs/panel-26-request-form.html`** — namliya · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/exchange/create/page.tsx`
- **Reuse first:** `components/Form.tsx`, `components/ImageDropzone.tsx`, `components/ui/*`
- **Notes:** Exchange request form accepting `offerId` query param. API-integrated: fetches offer detail and balance, calls `exchangesApi.createRequest()` on submit.

**`designs/panel-27-post-service.html`** — namliya · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/namliya/service-offers/create/page.tsx`
- **Reuse first:** `components/Form.tsx`, `components/ImageDropzone.tsx`, `components/ui/*`

**`designs/panel-28-post-resource.html`** — namliya · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/namliya/resource-offers/create/page.tsx`
- **Reuse first:** `components/Form.tsx`, `components/ImageDropzone.tsx`, `components/ui/*`

**`designs/panel-29-my-offers-namliya.html`** — namliya · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/namliya/my-offers/page.tsx`
- **Reuse first:** `components/ServicesCard.tsx`, `components/ui/toggle-group.tsx`

**`designs/panel-30-my-asks-namliya.html`** — namliya · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/namliya/my-asks/page.tsx`
- **Reuse first:** `components/DataCard.tsx`, `components/SubLinks.tsx`, `components/ui/button.tsx`, `components/ui/card.tsx`
- **Notes:** My-asks board with type/status filters, result line, ask cards with details dialog, and typed fixtures.

**`designs/panel-31-drafts.html`** — namliya · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/namliya/drafts/page.tsx`
- **Reuse first:** `components/SubLinks.tsx`, `components/ui/card.tsx`, `components/ui/badge.tsx`, `components/ui/button.tsx`

**`designs/panel-32-khalli-khales-browse.html`** — khalli-khales · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/khalli-khales/browse/page.tsx`
- **Reuse first:** `components/ServicesCard.tsx`, `components/ui/carousel.tsx`, `components/SubLinks.tsx`, `components/ui/*`
- **Notes:** Three carousel rails of service cards, section heads, view-only notices, and spending-cap banner.

**`designs/panel-32a-from-public-to-orgs.html`** — khalli-khales · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/khalli-khales/public-to-organizations/page.tsx`
- **Reuse first:** `components/ServicesCard.tsx`, `components/EntityCard.tsx`, `components/ui/*`
- **Notes:** Two-column service grid, search, back link, section head, rich note, and card detail dialogs from typed fixtures.

**`designs/panel-32b-from-public-to-members.html`** — khalli-khales · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/khalli-khales/public-to-members/page.tsx`
- **Reuse first:** `components/ServicesCard.tsx`, `components/EntityCard.tsx`, `components/ui/*`
- **Notes:** Two-column member-offer grid, view-only pill, rich note, search, share actions, and spending-cap banner from typed fixtures.

**`designs/panel-32c-gift-shop.html`** — khalli-khales · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/khalli-khales/gift-shop/page.tsx`
- **Reuse first:** `components/ServicesCard.tsx`, `components/EntityCard.tsx`, `components/ui/*`
- **Notes:** Gift-shop grid with view-only pill, rich note, search, seat/date note pills, detail dialogs, and spending-cap banner from typed fixtures.

**`designs/panel-33-activity-detail.html`** — khalli-khales · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/khalli-khales/activities/[id]/page.tsx`
- **Reuse first:** `components/ServicesCard.tsx`, `components/EntityCard.tsx`, `components/ui/*`
- **Notes:** Activity detail with program, facts, pricing formula, provider satisfaction, save toggle, and monthly allowance from typed fixtures.

**`designs/panel-34-khalli-khales-offer-detail.html`** — khalli-khales · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/khalli-khales/offers/[id]/page.tsx`
- **Reuse first:** `components/ServicesCard.tsx`, `components/EntityCard.tsx`, `components/ui/*`
- **Notes:** Offer detail with source tag, facts, deliverables, pricing formula, provider, satisfaction, and source note from typed fixtures.

**`designs/panel-35-registration-confirm.html`** — khalli-khales · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/khalli-khales/activities/[id]/registration-confirmation/page.tsx`
- **Reuse first:** `components/ServicesCard.tsx`, `components/EntityCard.tsx`, `components/ui/*`
- **Notes:** Advance-spending confirmation with month breakdown, budget alert, and in-page registered state from typed fixtures.

**`designs/panel-35a-registration-confirm-within-budget.html`** — khalli-khales · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/khalli-khales/activities/[id]/registration-confirmation/page.tsx`
- **Reuse first:** `components/ServicesCard.tsx`, `components/EntityCard.tsx`, `components/ui/*`
- **Notes:** Same route as panel 35; within-budget activity shows the calm allowance bar and September ledger instead of the advance breakdown.

**`designs/panel-36-post-khalli-khales-org.html`** — khalli-khales · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/khalli-khales/offers/create/page.tsx`
- **Reuse first:** `components/ServicesCard.tsx`, `components/EntityCard.tsx`, `components/ui/*`

**`designs/panel-37-post-community.html`** — khalli-khales · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/khalli-khales/posts/create/page.tsx`
- **Reuse first:** `components/ServicesCard.tsx`, `components/EntityCard.tsx`, `components/ui/*`
- **Notes:** Moved from community family; khalli-khales program for community-member role; form modeled on offers/create with two-col grid-cols-1 min-[981px]:grid-cols-[1.5fr_1fr], audience .ty 2-col radios, availability .sqrow + condwrap, unit pills, paytoggle, rate buttons, live calc/guide/summary kv/note; panel-37 calc formula unit word static `ساعات`; design38 hidden status opts behavior replicated by status-set reset.

**`designs/panel-38-my-offers-org-community.html`** — khalli-khales · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/khalli-khales/my-offers/page.tsx`
- **Reuse first:** `components/ServicesCard.tsx`, `components/EntityCard.tsx`, `components/ui/*`
- **Notes:** Shared role-aware route with panel 41: organization roles (org_admin, team_worker, emtedad_admin outside community context) get the org variant in `my-offers/org-view.tsx`; filter+grid pages with FilterBar + ResLine + EmptyState + ServiceCard grid `gap-5 min-[761px]:grid-cols-2`; status set = act→[open,closed,done] else [none,ask,doing,done] reset on type change.

**`designs/panel-39-participants-attendance.html`** — khalli-khales · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/khalli-khales/participants-attendance/page.tsx`
- **Reuse first:** `components/ServicesCard.tsx`, `components/EntityCard.tsx`, `components/ui/*`
- **Notes:** Moved from community family; khalli-khales program for community-member role; roster stats, 10 letter-avatar rows with two literal `.tag off` spans, and closebar `dna.svg` rebuilt with inline Tailwind (no page CSS); `PageHead spaced={false}`.

**`designs/panel-40-my-asks-org-community.html`** — khalli-khales · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/khalli-khales/my-asks/page.tsx`
- **Reuse first:** `components/ServicesCard.tsx`, `components/EntityCard.tsx`, `components/ui/*`
- **Notes:** Shared role-aware route with panel 42: organization roles (org_admin, team_worker) get the org variant in `my-asks/org-view.tsx`; filter+grid pages with FilterBar + ResLine + EmptyState + ServiceCard grid `gap-5 min-[761px]:grid-cols-2`; status only [ask,doing,done] init ask; resline `<b>n</b> في «{label}»`/`مفيش حاجة في «{label}»`; empty h3 `مفيش طلبات في «{label}»`; LBL={ask:'هتحصل؟',doing:'بتحصل',done:'حصلت'}.

**`designs/panel-41-my-offers-community.html`** — khalli-khales · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/khalli-khales/my-offers/page.tsx`
- **Reuse first:** `components/ServicesCard.tsx`, `components/EntityCard.tsx`, `components/ui/*`
- **Notes:** Shared role-aware route with panel 38: community members, and org roles whose active context is `community`, get the community variant in `my-offers/community-view.tsx`; filter+grid pages with FilterBar + ResLine + EmptyState + ServiceCard grid `gap-5 min-[761px]:grid-cols-2`; type org | mem init org + status [none,ask,doing,done] init none; resline/empty carry ` — TLBL` suffix; empty h3 `مفيش حاجة في «LBL»` (no suffix); TLBL={org:'المؤسسات',mem:'أعضاء الفرق'}; LBL={none:'بلا طلبات',…done:'حصلت'}.

**`designs/panel-42-my-asks-community.html`** — khalli-khales · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/khalli-khales/my-asks/page.tsx`
- **Reuse first:** `components/ServicesCard.tsx`, `components/EntityCard.tsx`, `components/ui/*`
- **Notes:** Shared role-aware route with panel 40: community members, and org roles whose active context is `community`, get the community variant in `my-asks/community-view.tsx`; filter+grid pages with FilterBar + ResLine + EmptyState + ServiceCard grid `gap-5 min-[761px]:grid-cols-2`; type svc | res init svc + status [ask,doing,done] init ask + `.allow` banner; resline/empty carry ` — TLBL` suffix; empty h3 `مفيش حاجة في «LBL»` (no suffix); TLBL={svc:'خدمات',res:'موارد'}; LBL={ask:'هتحصل؟',doing:'بتحصل',done:'حصلت'}.

**`designs/panel-43-my-registrations.html`** — khalli-khales · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/khalli-khales/my-registrations/page.tsx`
- **Reuse first:** `components/ServicesCard.tsx`, `components/EntityCard.tsx`, `components/ui/*`
- **Notes:** Moved from community family; khalli-khales program for community-member role; status reg | wait | att | cx init reg; LBL={reg:'مسجَّلة',wait:'على قائمة الانتظار',att:'حضرتِ',cx:'ملغي'}; empty h3 `مفيش تسجيلات في «{label}»`; every card has statepill (`tag ok` gold / `tag off` dashed); deadline pills (red / `.soft`) as standalone pill rows; actions شوف النشاط → `/khalli-khales/activities/[id]`.

**`designs/panel-44-my-history.html`** — khalli-khales · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/khalli-khales/history/page.tsx`
- **Reuse first:** `components/ServicesCard.tsx`, `components/EntityCard.tsx`, `components/ui/*`
- **Notes:** Moved from community family; khalli-khales program for community-member role; custom sum4/hgroup/hitem/ratings/hactions layout converted to inline Tailwind (no page CSS). statDone/Earned/Spent/Rating, ratingMine/Theirs, notRatedMine/Theirs, noComment, kindServed/Requested/Attended/Borrowed, withLabel; month groups؛ dual rating boxes with star seal or dashed `tag off`; agreement/conversation outline buttons; amounts red with `.out`.

**`designs/panel-45-alaesh-browse.html`** — alaesh · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/alaesh-andak/browse/page.tsx`
- **Reuse first:** `components/AlaeshRequestCard.tsx`, `components/ui/dialog.tsx`
- **Notes:** Nine-request board, market and text filtering, source cards, dialogs, and empty state rebuilt.

**`designs/panel-46-request-detail.html`** — alaesh · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/alaesh-andak/request/[id]/page.tsx`
- **Reuse first:** `components/ui/button.tsx`, `components/ui/toast.tsx`
- **Notes:** Dynamic request detail, provider profile, pricing, requirements, saved state, and mock reply added.

**`designs/panel-47-post-request.html`** — alaesh · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/alaesh-andak/request/create/page.tsx`
- **Reuse first:** `components/AlaeshRequestForm.tsx`, `components/Form.tsx`, `components/ui/*`
- **Notes:** Validated conditional request form, live pricing, summary, guidance, and mock submission rebuilt.

**`designs/panel-48-my-requests.html`** — alaesh · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/alaesh-andak/my-posts/page.tsx`
- **Reuse first:** `components/AlaeshRequestCard.tsx`, `components/ui/dialog.tsx`
- **Notes:** Open/history fixtures, combined status and market filters, action states, dialog, and empty state rebuilt.

**`designs/panel-49-genny-browse.html`** — genny · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/genny/browse/page.tsx`
- **Reuse first:** `components/WishBoard.tsx`, `components/WishCard.tsx`, `components/ui/dialog.tsx`, `components/ui/empty-state.tsx`
- **Notes:** Shared wish board with working filters, sorting, endorsement state, supporter dialog, and empty state.

**`designs/panel-50-add-wish.html`** — genny · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/genny/wish/create/page.tsx`
- **Reuse first:** `components/WishForm.tsx`, `components/WishSearch.tsx`, `components/Form.tsx`, `components/ui/*`
- **Notes:** Shared validated search-first wish flow with mock results, edit reuse, and completion state.

**`designs/panel-51-my-wishes.html`** — genny · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/genny/my-wishes/page.tsx`
- **Reuse first:** `components/WishBoard.tsx`, `components/WishCard.tsx`, `components/ui/dialog.tsx`
- **Notes:** Source statistics and editable/locked wish actions share the common card behavior.

**`designs/panel-52-shobeik-lobeik.html`** — shbeik · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/shbeik-lbeik/browse/page.tsx`
- **Reuse first:** `components/WishBoard.tsx`, `components/WishCard.tsx`, `components/ui/dialog.tsx`, `components/ui/empty-state.tsx`
- **Notes:** Reuses the wish board functionality with community-specific authors, categories, copy, and routes.

**`designs/panel-52a-add-community-wish.html`** — shbeik · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/shbeik-lbeik/wish/create/page.tsx`
- **Reuse first:** `components/WishForm.tsx`, `components/WishSearch.tsx`, `components/Form.tsx`, `components/ui/*`
- **Notes:** Reuses the validated search-first flow with community-specific fields, author notice, fixtures, and success copy.

**`designs/panel-53-hakima-browse.html`** — hakima · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/hakima/browse/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/hakima/components.tsx`
- **Notes:** Browse groups, cycle summary, search, proposal cards, and localized fixtures added.

**`designs/panel-54-proposal-detail.html`** — hakima · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/hakima/proposals/[id]/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/hakima/components.tsx`
- **Notes:** Proposal content, documents, discussion, voting, threshold, and information panel added.

**`designs/panel-55-submit-proposal.html`** — hakima · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/hakima/proposals/create/page.tsx`
- **Reuse first:** `components/Form.tsx`, `components/ui/radio-group.tsx`
- **Notes:** Validated proposal form, supporting files, draft feedback, and mock submission added.

**`designs/panel-56-my-proposals.html`** — hakima · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/hakima/my-proposals/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/hakima/components.tsx`
- **Notes:** Organization proposal stats, editable, locked, approved, and rejected states added.

**`designs/panel-57-support-phase.html`** — hakima · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/hakima/support/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/hakima/components.tsx`
- **Notes:** Support-phase summary, qualification progress, carry-over notice, and support controls added.

**`designs/panel-58-voting-phase.html`** — hakima · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/hakima/voting/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/hakima/components.tsx`
- **Notes:** Hidden-vote notice, cycle thresholds, proposal voting controls, and mock vote state added.

**`designs/panel-59-membership.html`** — hakima · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/hakima/membership/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/hakima/components.tsx`, `components/ui/button.tsx`
- **Notes:** Full-list voting, candidate files, nomination reasons, proposal actions, and Etabat guidance added.

**`designs/panel-60-annual-review.html`** — hakima · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/hakima/annual-review/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/hakima/components.tsx`, `components/Form.tsx`, `components/ui/radio-group.tsx`
- **Notes:** Validated annual survey, live completion progress, reward calculation, and localized mock persistence added.

**`designs/panel-61-governance-log.html`** — hakima · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/hakima/log/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/hakima/components.tsx`, `components/ui/button.tsx`
- **Notes:** Cycle selector, governance summaries, proposal tallies, membership outcomes, and participation record added.

**`designs/panel-62-etabat-home.html`** — etabat · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/etabat/page.tsx`
- **Reuse first:** `components/EntityCard.tsx`, `components/ui/card.tsx`, `components/ui/badge.tsx`, `components/ui/button.tsx`, `components/ui/dialog.tsx`
- **Notes:** Etabat home route, typed fixtures, and locale domain added.

**`designs/panel-63-file-exchange-complaint.html`** — etabat · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/etabat/complaints/exchange/create/page.tsx`
- **Reuse first:** `components/EntityCard.tsx`, `components/ui/card.tsx`, `components/ui/badge.tsx`, `components/ui/button.tsx`, `components/ui/dialog.tsx`
- **Notes:** Three-step exchange complaint fixture, validation, and locale copy added.

**`designs/panel-64-file-general-complaint.html`** — etabat · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/etabat/complaints/general/create/page.tsx`
- **Reuse first:** `components/Form.tsx`, `components/ui/radio-group.tsx`, `components/ui/input.tsx`, `components/ui/textarea.tsx`, `components/ui/button.tsx`
- **Notes:** General complaint form, typed mock submission, validation, icons, and locale copy added.

**`designs/panel-65-case-page.html`** — etabat · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/etabat/cases/[id]/page.tsx`
- **Reuse first:** `components/EntityCard.tsx`, `components/ui/card.tsx`, `components/ui/badge.tsx`, `components/ui/button.tsx`, `components/ui/dialog.tsx`
- **Notes:** Pending-response case fixture, local draft/submit mock, and locale copy added.

**`designs/panel-66-mediation-space.html`** — fahs-mahs · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/fahs-mahs/mediations/[id]/page.tsx`
- **Reuse first:** `components/Form.tsx`, `app/[lang]/(dashboard)/fahs-mahs/components.tsx`
- **Notes:** Mediator workspace, timeline, settlements, discussion, locked file, and validated report.

**`designs/panel-67-start-arbitration.html`** — etabat · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/etabat/arbitrations/create/page.tsx`
- **Reuse first:** `components/Form.tsx`, `components/ui/checkbox.tsx`, `app/[lang]/(dashboard)/etabat/arbitrations/components.tsx`
- **Notes:** Deposit, lending consent, outcomes, schedule, and mock submission added. Back link goes to Etabat until case #1047 has its own detail fixture.

**`designs/panel-68-arbitration-space.html`** — fahs-mahs · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/fahs-mahs/arbitrations/[id]/page.tsx`
- **Reuse first:** `components/Form.tsx`, `components/ui/radio-group.tsx`, `app/[lang]/(dashboard)/fahs-mahs/components.tsx`
- **Notes:** Anonymous arbitrator workspace with validated independent decision and gated review.

**`designs/panel-69-arbitration-result.html`** — etabat · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/etabat/arbitrations/[id]/result/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/etabat/arbitrations/components.tsx`, `components/ui/button.tsx`
- **Notes:** Verdict, deposit settlement, appeal window, and next steps added for mock case #1047.

**`designs/panel-70-appeal.html`** — etabat · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/etabat/arbitrations/[id]/appeal/page.tsx`
- **Reuse first:** `components/Form.tsx`, `components/ui/checkbox.tsx`, `components/ui/textarea.tsx`, `app/[lang]/(dashboard)/etabat/arbitrations/components.tsx`
- **Notes:** Appeal form, evidence upload, outcomes, validation, and mock submission added.

**`designs/panel-71-fahs-mahs-home.html`** — fahs-mahs · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/fahs-mahs/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/layout.tsx`, `app/[lang]/(dashboard)/fahs-mahs/components.tsx`
- **Notes:** Home, earnings, role guidance, and shared section navigation.

**`designs/panel-71-invitations.html`** — fahs-mahs · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/fahs-mahs/invitations/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/fahs-mahs/components.tsx`, `components/ui/dialog.tsx`
- **Notes:** Consolidated with the dedicated panel-71a invitation layout on one route.

**`designs/panel-71a-invitations.html`** — fahs-mahs · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/fahs-mahs/invitations/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/fahs-mahs/components.tsx`, `components/ui/dialog.tsx`
- **Notes:** Canonical invitation layout, session mock responses, and arbitration deposit dialog.

**`designs/panel-72-my-mediations.html`** — fahs-mahs · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/fahs-mahs/my-mediations/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/fahs-mahs/components.tsx`
- **Notes:** Active mediation assignments linked to matching typed fixtures.

**`designs/panel-73-closed-mediations.html`** — fahs-mahs · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/fahs-mahs/closed-mediations/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/fahs-mahs/components.tsx`
- **Notes:** Closed mediation filters and pending report entry.

**`designs/panel-74-my-arbitrations.html`** — fahs-mahs · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/fahs-mahs/my-arbitrations/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/fahs-mahs/components.tsx`
- **Notes:** Anonymous arbitration assignments; result cards stay in the arbitrator workspace.

**`designs/panel-75-appeal-panels.html`** — fahs-mahs · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/fahs-mahs/appeals/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/fahs-mahs/components.tsx`
- **Notes:** Anonymous appeal assignments and privacy notice.

**`designs/panel-76-participation-log.html`** — fahs-mahs · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/fahs-mahs/participation-log/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/fahs-mahs/components.tsx`
- **Notes:** Filterable mediator and arbitrator history.

**`designs/panel-77-worker-office.html`** — office · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/maktab/page.tsx` (gateway) + `app/[lang]/(dashboard)/maktab/worker-office.tsx`
- **Reuse first:** `components/RoleRouteGuard.tsx`
- **Notes:** Role-aware gateway redirects org_admin → /maktab/balances, emtedad_admin → /maktab/teams, community → /maktab/public; team_worker renders inline WorkerOffice with 5 in-page tabs and 3 quick-link cards. Balance tab fetches from the identity workspace API (`/views/offices/worker`); the messages, notifications, reviews and favourites tabs are API-integrated. Locale namespace `maktabWorker`.

**`designs/panel-78-operations.html`** — office · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/maktab/exchanges/page.tsx`
- **Reuse first:** `components/RoleRouteGuard.tsx`
- **Notes:** Worker exchanges page with offers/asks tabs, market filter chips, operation cards with status and exchange links. `team_worker` only. Fixture data in `maktab/exchanges/data.ts`. Locale namespace `maktabExchanges`.

**`designs/panel-79-my-drafts.html`** — office · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/maktab/listing-drafts/page.tsx`
- **Reuse first:** `components/RoleRouteGuard.tsx`
- **Notes:** Listing drafts page with status filter tabs (all/draft/published/rejected), draft cards with edit/resubmit/unpublish actions. `team_worker` only. Fixture data in `maktab/listing-drafts/data.ts`. Locale namespace `maktabDrafts`.

**`designs/panel-80-my-personal-asks.html`** — office · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/maktab/personal-requests/page.tsx`
- **Reuse first:** `components/RoleRouteGuard.tsx`
- **Notes:** Personal exchange requests page with status filter tabs, request cards with provider info, conversation links, withdraw/rate actions. `team_worker` only. Fixture data in `maktab/personal-requests/data.ts`. Locale namespace `maktabPersonal`.

**`designs/panel-81-public-landing.html`** — landing · ![done](https://img.shields.io/badge/done-green)

- **Target:** `app/[lang]/(landing)/page.tsx`
- **Reuse first:** Existing completed page; no migration work
- **Notes:** Completed landing scope.

**`designs/panel-81a-alaesh-public.html`** — landing · ![done](https://img.shields.io/badge/done-green)

- **Target:** `app/[lang]/(landing)/page.tsx`
- **Reuse first:** Existing completed page; no migration work
- **Notes:** Completed landing scope.

**`designs/panel-82-public-office.html`** — office · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/maktab/community/page.tsx`
- **Reuse first:** `components/CommunityRouteGuard.tsx`
- **Notes:** Community member office hub with profile card, 5 inline tabs (balances/messages/notifications/reviews/saved). All tabs are API-integrated. `CommunityRouteGuard`. Locale namespace `maktabCommunity`.

**`designs/panel-83-team-office.html`** — office · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/maktab/network/page.tsx`
- **Reuse first:** `components/RoleRouteGuard.tsx`
- **Notes:** Emtedad admin network overview with 4 tabs (network/budget/inbox/messages). Network stats grid, impact stats, support tickets, member feedback. `emtedad_admin` only. Fixture data in `maktab/network/data.ts`. Locale namespace `maktabNetwork`.

**`designs/panel-84-org-management.html`** — management · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/management/organizations/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/management/components.tsx`, `components/InvitationIssueForm.tsx`, `components/ui/*`
- **Notes:** Organization directory fetched from the identity workspace API (`/views/management/organizations`); invitation form is API-backed. Status filter, search, and row actions (resend, withdraw, suspend, activate) surface mock toasts until management endpoints are wired.

**`designs/panel-85-member-management.html`** — management · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/management/members/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/management/components.tsx`, `components/RoleRouteGuard.tsx`, `components/ui/*`
- **Notes:** Member directory fetched from the identity workspace API (`/views/management/members`); suspend/reactivate call the management decision API. Search and status filters are client-side.

**`designs/panel-86-governance-management.html`** — hakima · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/hakima/governance/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/hakima/components.tsx`
- **Notes:** Four hash-synced tabs: current cycle phases, team-vote rows, draft survey with build link, closed-cycle results.

**`designs/panel-86a-create-survey.html`** — hakima · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/hakima/surveys/create/page.tsx`
- **Reuse first:** `app/[lang]/(dashboard)/hakima/components.tsx`, `components/ui/button.tsx`, `components/ui/input.tsx`
- **Notes:** Three sheets: fixed weight grid, add/remove question list, publish dates with reward note; back link targets #srv.

**`designs/panel-87-announcements.html`** — announcements · ![proposed](https://img.shields.io/badge/proposed-yellow)

- **Target:** `app/[lang]/(dashboard)/maktab/announcements/page.tsx`
- **Reuse first:** `components/RoleRouteGuard.tsx`, `components/ui/button.tsx`, `components/ui/input.tsx`, `components/ui/textarea.tsx`, `components/ui/toast.tsx`
- **Notes:** Not implemented: no announcements list page exists (only the `[id]` detail route). Create form with draft/publish, history list, and 2025 hosting order; tabs sync to hashes.

**`designs/panel-87a-host-network-meeting.html`** — announcements · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/maktab/meetings/[id]/page.tsx` + `app/[lang]/(dashboard)/maktab/meetings/[id]/create/page.tsx`
- **Reuse first:** `components/RoleRouteGuard.tsx`, `components/ui/button.tsx`, `components/ui/input.tsx`, `components/ui/textarea.tsx`, `components/ui/toast.tsx`
- **Notes:** Three design states split across two routes: invitation turn with accept/defer and "how it works" chain on the meeting page, publish form with validation on the create sub-route, and deferred state inline. Locale namespace `announcements.meetingHost`.

**`designs/panel-88-rate-exchange.html`** — ratings · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/exchange/[id]/rating/page.tsx`
- **Reuse first:** `components/ui/button.tsx`, `components/ui/textarea.tsx`, `components/ui/toast.tsx`
- **Notes:** Combined with panel-88a into a single parameterized page. API-integrated via `GET /ratings/pending` + `GET /ratings/exchange/:id`; subject and direction come from the pending row. Provider variant uses 5 criteria. Overall seal, optional breakdown, text prompts, and submit logic. Locale namespace `exchangeRating`.

**`designs/panel-88a-rate-recipient.html`** — ratings · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `app/[lang]/(dashboard)/exchange/[id]/rating/page.tsx`
- **Reuse first:** `components/ui/button.tsx`, `components/ui/textarea.tsx`, `components/ui/toast.tsx`
- **Notes:** Combined with panel-88 into a single parameterized page. API-integrated via `GET /ratings/pending` + `GET /ratings/exchange/:id`; subject and direction come from the pending row. Recipient variant uses 3 criteria. Shares `rating-form.tsx` component with provider variant.

**`designs/panel-89-complete-and-transfer.html`** — transfers · ![proposed](https://img.shields.io/badge/proposed-yellow)

- **Target:** `app/[lang]/(dashboard)/transfers/[id]/complete/page.tsx`
- **Reuse first:** `components/EntityCard.tsx`, `components/ui/card.tsx`, `components/ui/badge.tsx`, `components/ui/button.tsx`, `components/ui/dialog.tsx`

**`designs/panel-90-empty-states-system-messages.html`** — shared states · ![migrated](https://img.shields.io/badge/migrated-green)

- **Target:** `components/ui/empty-state.tsx`
- **Reuse first:** `components/ui/system-warning.tsx`, `components/ui/system-celebration.tsx`, `components/ui/toast.tsx`
- **Notes:** Shared empty, warning, confirmation, and celebration primitives; no standalone route.
