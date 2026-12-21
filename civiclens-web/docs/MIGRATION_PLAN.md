# Migration plan: from the Flutter app to the website

For developers who take over CivicLens Web. It describes the Flutter app as it was found, and what was built from it.
What was decided on the way, and why, is in [MIGRATION_REPORT.md](MIGRATION_REPORT.md).

## 1. Architecture of the Flutter app

| Layer | What was there |
| --- | --- |
| Screens | 20 screens in `lib/features/`, `Navigator` with named routes, a floating bottom bar with four tabs |
| State | `provider` with `AuthProvider` and `IssueProvider` |
| Sign-in | Firebase |
| Issues, comments, votes | `SharedPreferences` on the device. Nobody else could see a report |
| Points, badges, activity log, language | `SharedPreferences` or memory |
| Forums, analytics, service requests, civic activity | Example data written into the screens |
| REST client | `IssueService`, all of it marked "mock"; it made no requests |
| Maps and location | Google Maps, `geolocator`, `geocoding` |

The app had no server, no shared database and no permission checks outside the screens. So this was not a port of a
backend: the API, the database and the authorization rules are new. The business rules in Dart were the specification.

## 2. Features

- Accounts: citizen, MP, regional minister, cabinet minister and local assembly registration, sign-in, password reset
- Issues: report with photos and position, list, filter, detail, vote, comment, share, agency progress
- Routing of an issue to its ministers, MP, local office, department, priority and deadline
- Community feed and forums
- Civic hub: points, levels, badges, streaks, challenges, leaderboard, learning modules with quizzes
- Service requests and tracking by number
- Analytics dashboard with report export
- Open data catalogue and downloads
- Profile, privacy dashboard, activity log, Ghana Card check
- Seven languages for the menus

The state of every feature is listed in [FEATURE_PARITY.md](FEATURE_PARITY.md).

## 3. Screens and their addresses

| Flutter screen | Website | Code in `frontend/src/features/` |
| --- | --- | --- |
| Splash | Loading screen | `app/Splash.tsx` |
| Login | `/login` | `auth/LoginPage` |
| Register | `/register` | `auth/RegisterPage` |
| MP, regional minister, cabinet minister, local assembly registration | `/mp-register`, `/regional-minister-register`, `/cabinet-minister-register`, `/local-assembly-register` | `auth/OfficialRegisterPage` |
| Reset password dialog | Dialog, then `/reset-password` from the e-mail | `auth/` |
| Dashboard | `/` | `dashboard/` |
| Report issue | `/report` | `issues/ReportPage` |
| My issues | `/issues` | `issues/IssuesPage` |
| Issue details | `/issues/:id` | `issues/IssueDetailPage` |
| Map widget | `/map` | `issues/MapPage` |
| Community | `/community` | `community/CommunityPage` |
| Forums, topic | `/forums`, `/forums/:id` | `community/` |
| Gamification | `/civic`, `/civic/learn/:id` | `civic/` |
| Service tracking | `/services` | `services/` |
| Analytics dashboard | `/analytics` | `analytics/` |
| Open data | `/open-data` | `openData/` |
| Profile | `/profile` | `profile/ProfilePage` |
| Privacy dashboard | `/privacy` | `profile/PrivacyPage` |
| Verification | `/verification` | `profile/VerificationPage` |
| Menu entries without a screen (settings, notifications, activity, help, privacy policy) | `/settings`, `/notifications`, `/activity`, `/help`, `/terms`, `/privacy-policy` | `profile/`, `info/` |
| None | `/admin`, `/admin/users`, `/admin/verifications`, `/admin/requests`, `/admin/audit` | `admin/` |

The administration is new. The Flutter app promised that officials are approved and cards are checked, but had no place to do it.

## 4. Database

Nothing could be carried over: issues lived on single phones and accounts in Firebase. The website starts empty and no
data was deleted. The schema is in [schema.prisma](../backend/prisma/schema.prisma).

| Group | Tables |
| --- | --- |
| Accounts | User, Session, PasswordResetToken, Verification, AuditLog, Notification |
| Issues | Issue, IssueImage, Vote, Comment, IssueAction, AgencyUpdate, Counter |
| Forums | Topic, TopicLike, TopicFollow, Reply, ReplyLike |
| Services | ServiceRequest, ServiceEvent |
| Civic hub | PointEntry, UserBadge, QuizAttempt |
| Open data | DatasetDownload |

- Reference data (constituencies, MPs, ministers, badges, lessons, translations) was exported from the Dart code into
  `shared/src/data/` and ships with the program. A change of minister is a code change, as before.
- Votes, likes, badges and points have unique keys, so clicking twice or at the same moment counts once.
- When an account is deleted, its reports, comments and topics stay without a name; everything private is deleted with it.
- Times are stored with their zone. Statistics use UTC, which is Ghana's time.

## 5. Business rules

The rules live in `shared/src/domain/` and are used by both the API and the website.

| Rule | Source in Dart | Check |
| --- | --- | --- |
| Constituencies, regions, MPs, search | `ghana_constituencies.dart` | Compared with Dart output |
| Ministers, MP and local office for an issue | `ghana_constituencies.dart` | Compared with Dart output |
| Department, priority, response time | `workflow_service.dart` | Compared with Dart output |
| Levels, titles, quiz points, badges | `gamification_service.dart` | Compared with Dart output |
| Ghana Card format, display helpers | `ghana_card_service.dart` and others | Compared with Dart output |
| Field lengths, photo size and number | `app_constants.dart` | Own tests |
| Who may change an issue | `user_model.dart` | Own tests, in the API as well |

`scripts/flutter-parity/run.sh` runs the original Dart code and writes its results to `shared/tests/golden.json`;
the TypeScript tests compare against that file. Only this script needs Flutter.

## 6. Architecture of the website

```
Browser  ── HTTPS ──  reverse proxy  ──  Node.js (Express)  ──  PostgreSQL
React + TanStack Query                    sessions, rules,        all data
                                          permissions, files ──  UPLOAD_DIR (photos)
```

| Folder | Content |
| --- | --- |
| `shared/` | Rules, validation schemas (Zod) and the types of the API |
| `backend/src/modules/` | One folder per area: routes, service (rules and permissions), repository (database) |
| `frontend/src/features/` | One folder per area; loaded when first opened |
| `e2e/` | Browser tests against the real build |

- The server decides about every permission. The website hides what a person may not do, but does not protect it.
- Sign-in is a random session in an HttpOnly cookie; the database holds only its hash. Browsers store no token.
- Server data is kept by TanStack Query, filters in the address, and Zustand holds only the short messages.
- There is no offline mode, service worker or local database, as requested.

## 7. Implementation plan

| Stage | Result |
| --- | --- |
| 1. Rules | `shared/`, checked against Dart |
| 2. Database and API | 81 endpoints, authorization, audit log, documentation |
| 3. Website | All screens, administration, accessibility |
| 4. Verification | Unit, API and browser tests, reviews, rehearsal of installation and backup |
| 5. Documentation | This folder |
