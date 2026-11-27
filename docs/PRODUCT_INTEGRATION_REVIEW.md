# Product integration review — 27 November 2026

Reviewed upstream commits `552e7f4` and `1b0c8ac` against `52a7335` and the existing typography/privacy changes. The incoming change adds 46 frontend files or modifications, with no backend implementation or database migration.

## Merge decision

Preserve the incoming screens and assets for local design review. Retain the production account, onboarding, dashboard, calculation and XP flows. Merge the new landing copy alongside the existing readability and privacy improvements. Do not replace server data with the incoming sample data.

The development server exposes the screen review at `/?review=product`. Its banner identifies sample data and links back to the working app. Vite removes the review import from production builds. The new screen components are not reachable through the production application.

## Findings that block releasing the new screens

| Area | Observed behavior | Required integration |
| --- | --- | --- |
| Routing | Incoming App defaults to Games and displays a development navigator on authentication screens. | Keep production routing and account recovery. Mount each approved module behind the authenticated workspace. |
| Signup | OnboardingFlow keeps account details in React state; completion triggers an alert instead of registration. | Use registration and persisted onboarding APIs, their validation, consent and failure handling. Never award a signup bonus only in the browser. |
| Track / Manage | Sample purchases and account balances populate the screens. | Read user-owned dashboard data and use existing mutation APIs. Keep sandbox bank balances separate. |
| Plan | Templates and envelope changes live in component state. | Map templates to validated saved planning inputs and category budgets. Clearly distinguish monthly templates from weekly limits. |
| XP | xpStore starts at 284 weekly XP, stores awards in localStorage and awards 10/2 XP for manual logging. | Use the server ledger: 6 XP for the first eligible daily purchase and 0.5 thereafter, including duplicate, backdating and deletion corrections. No client premium toggles or arbitrary XP awards. |
| Games | Random opponents/results, sample standings and locally generated invitation URLs. | Implement authoritative matchmaking, membership, eligibility, settlement and invitation routes before enabling competition or sharing. |
| Grow | Lessons and market simulations are browser interactions without durable progress or authoritative awards. | Persist completion and attempts; define licensed market data and simulation rules before making live-market claims. |
| Accessibility | Heavy animation and compact inline text in the incoming screens. | Reduced-motion guard added to the shared celebration effect. Complete keyboard, contrast, overflow and text-size review before promoting screens. |

This is a source integration and design preview, not completion of the Grow/Games backend. The production financial engine, account data and XP ledger remain authoritative. Current hosting and database plans are unchanged.

## Validation

- Full frontend/backend build passed; the final frontend rebuild passed after layout corrections.
- 90 backend tests passed with one worker and a 30-second test timeout. The first parallel run hit the default five-second timeout in four authentication/database cases; no assertions failed in the sequential run.
- 12 browser checks passed across desktop, 390px mobile and 320px mobile, covering real onboarding and persisted planning, policy pages, readable XP guidance, and exclusion of the prototype from the production entry.
- All six review screens opened at 1440px and 390px without page errors, API requests or horizontal page overflow. Fixed the Grow status header wrapping discovered during that review. Deep lesson/game interactions still need their own acceptance review.
- Incoming font declarations now use system fonts. Preview invitation sharing is disabled to avoid distributing inactive links.

## Next implementation sequence

1. Bind Plan, Track and Manage views to existing account APIs and server calculations; verify persistence and account isolation.
2. Connect the revised onboarding layout to real registration, saved planning inputs and the existing bank flow.
3. Add durable learning progress and server-issued Grow XP with abuse controls.
4. Resolve competitive rules and implement server-owned Games, invitations and standings.

SR
