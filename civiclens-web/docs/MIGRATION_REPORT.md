# Migration report

For the product owner and developers. Records what was decided while the Flutter app became a website, and what was checked.
The analysis is in [MIGRATION_PLAN.md](MIGRATION_PLAN.md), the state of each feature in [FEATURE_PARITY.md](FEATURE_PARITY.md).

## Decisions

### Kept on purpose

- **Points to the next level** name a number that is too high (300 at 0 points, although level 2 starts at 100), as in
  the original. Correcting it is one line in `shared/src/domain/gamification.ts`. The progress bar, which always stood at
  60 %, now matches that number.
- **"Submitted"** as a filter also shows acknowledged issues.
- **Open a page, see my issues.** "Issues" starts with the person's own reports; "All" and "In My Area" were added.

### Changed, because the original was wrong

- Regions were written in two ways ("Ashanti" and "Ashanti Region"), so filters and ministers missed issues. They now count as one.
- Officials could act without the approval that their sign-up screens promise. Now an administrator has to approve them.
- Nobody can register as administrator, government official or NGO. An administrator assigns these roles.
- A quiz can be repeated, but pays only for improvement. A vote pays points once, even if it is taken back and repeated.
- Statements about end-to-end encryption, ISO certification and GDPR were removed, because nothing supported them.
- "AI insights" are rules over real figures and are no longer called AI.
- Example issues, topics, requests, activities and figures were removed. Empty lists say that they are empty.

### Rules that had to be invented

| Rule | Value |
| --- | --- |
| A lesson counts as completed | 60 % right answers |
| "Quiz master" badge | Five quizzes without a mistake |
| "Early adopter" badge | Joined within 30 days of `PLATFORM_LAUNCH_DATE`; off while that is empty |
| Withdrawing a report | By the reporter until work starts, then only by administrators |
| Deleted accounts | Reports, comments and topics stay without a name |
| Analytics | Approved officials, NGOs and administrators; everybody else has open data |
| Ghana Card | An administrator compares the details; the number is erased after the decision |

### Technology

- **Leaflet with OpenStreetMap** instead of Google Maps: no key, no billing account, and no visitor data for Google.
- **Sessions in a cookie** instead of tokens: scripts cannot read them, and they can be ended at once.
- **Photos on the server's disk** outside the program, visible to signed-in people. They are made smaller in the browser first.
- **Rules in one package** used by the API and the website, so both always decide alike.

### Redesign

On 20 December 2026 every page received a new design. The server, the database, the addresses and the permissions stayed
the same. New are a launch screen, a welcome page, an introduction after registration, a search over everything, a dark
theme and settings in nine parts. [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) describes the result and the reasons.

### Firebase

At the owner's request, Firebase and the unused API classes were removed from the Flutter app. Its sign-in, registration
and photo upload therefore no longer work. The online Firebase project was not touched.

## What was checked

On 21 December 2026, after adding the police and immigration reports, on macOS with Node.js 26.7 and PostgreSQL 15.
Rows marked with a date were not repeated then.

| Check | Result |
| --- | --- |
| TypeScript (strict) and ESLint | No errors |
| Rules, including the comparison with Dart | 117 of 117 tests passed |
| API with a real database | 83 of 83 passed |
| Components | 106 of 106 passed |
| Browser tests in Chromium | 33 of 33 passed |
| Browser tests in Firefox | 33 of 33 passed |
| Browser tests in WebKit (Safari) | Not run: the test browser is not installed |
| All pages at 320, 375, 768, 1024, 1440 and 1920 pixels, light and dark, including the new report pages | Nothing wider than the screen |
| Accessibility (axe, WCAG 2.2 AA) at 375 and 1440 pixels, light and dark | No violations, except that map pins may overlap |
| `npm audit` | No known vulnerabilities (20 December) |
| Rollback of the police and immigration migration, on a throwaway database | Worked; see [AGENCY_REPORTS.md](AGENCY_REPORTS.md#rolling-back) |
| Production build | Worked; 140 kB of scripts (compressed) for the first page (measured 20 December) |
| Clean installation and start in a separate copy | Worked on 19 December, before the redesign |
| Backup and restore | Every row of every table was the same afterwards (19 December) |
| Code reviews of API and website (automated) | Two serious and several smaller defects in the website, two leaks of anonymous names in the API; all of these fixed |
| Code review of the police and immigration reports | Not done yet |
| Code review of the redesign (automated) | Nothing serious, eleven smaller defects; all fixed, most with a test of their own |

Lines covered by unit and API tests: rules 87 %, API 92 % (both measured on 19 December), website 49 %. The pages of the website are covered mainly by the browser tests, which do not count here. The target of 80 %
is therefore missed for the website.

The browser tests replace the map pictures by a stand-in, so that they do not depend on a foreign server.

### Not checked

- Safari, and real phones
- A screen reader, and people who use one
- Loading times on a slow connection
- The public map server in a browser, real e-mails and a real geocoder
- The nginx and systemd examples, and Linux in general
- Behaviour with many visitors at the same time
- A security test by an independent person

### Small defects left open

- If a vote fails while another one is being sent, the second can show the old number until the next refresh.

## Final checklist of the brief

| Item | State |
| --- | --- |
| All screens migrated, navigation works | Yes |
| Functions preserved | Yes, with the exceptions in [FEATURE_PARITY.md](FEATURE_PARITY.md) |
| Sign-in and permissions | Yes, tested |
| API, PostgreSQL, data stays after a restart | Yes, tested |
| Calculations match the Dart results | Yes, compared |
| Forms, dashboard, reports and exports | Yes, tested |
| TypeScript, website build, API build, automatic tests | Yes |
| Modern browsers | Partly: Chromium and Firefox, not Safari |
| Small and large screens | Yes, in the browser's simulated sizes |
| Critical security findings fixed | Yes, all that were found |
| No Flutter at run time, no desktop installation | Yes |
| Ready for real personal data | Not yet, see below |

## Status

The functions of the original are implemented and tested. The website should not hold real personal data before the list
"Before going live" in [DEPLOYMENT.md](DEPLOYMENT.md) has been worked through.
