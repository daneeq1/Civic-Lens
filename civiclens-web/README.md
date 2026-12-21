# CivicLens Web

The website of CivicLens, *Your Voice in Local Governance*: people in Ghana report problems in their area, follow what
happens, and reach the officials who are responsible. It replaces the Flutter app and needs neither Flutter nor Firebase.

| Folder | Content |
| --- | --- |
| `shared/` | Business rules and validation, checked against results of the original Dart code |
| `backend/` | API (Node.js, Express, Prisma) for PostgreSQL |
| `frontend/` | Website (React, TypeScript, Vite, Tailwind CSS) |
| `e2e/` | Browser tests (Playwright) |
| `mobile/` | iOS and Android apps (Capacitor) that open the website; see [mobile/README.md](mobile/README.md) |

## Start

Needs Node.js 22.18 or newer and PostgreSQL 15 or newer.

```bash
npm install
createdb civiclens
cp backend/.env.example backend/.env      # set DATABASE_URL and ENCRYPTION_KEY
npm run db:generate
npm run db:deploy
npm run create-admin -- you@example.com "Your Name"
npm run dev                               # http://localhost:5173
```

Officials who register can act only after an administrator has approved them.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | API and website with automatic reload |
| `npm run build`, `npm start` | Production build; start the API, which can also serve the website |
| `npm test` | Tests of rules, API and components |
| `npm run test:e2e` | Browser tests against the build |
| `npm run typecheck`, `npm run lint` | Static checks |
| `npm run db:deploy` | Apply new migrations |
| `npm run purge -w backend` | Daily clean-up of expired data |
| `npm run sync:dev -w mobile` | Point the iOS and Android projects at the local website |

The tests need their own databases; see [Installation](docs/INSTALLATION.md#tests).

## Documentation

| Document | For |
| --- | --- |
| [Installation](docs/INSTALLATION.md) | Development, tests, troubleshooting |
| [Deployment](docs/DEPLOYMENT.md) | Running it on a server, updating, going back |
| [Backup and restore](docs/BACKUP.md) | Running it on a server |
| [API](docs/API.md) | All endpoints |
| [Security](docs/SECURITY.md) | Protection and remaining risks |
| [Known limitations](docs/KNOWN_LIMITATIONS.md) | What to decide or know before going live |
| [Design system](docs/DESIGN_SYSTEM.md) | Colours, type, components, navigation, screens |
| [Police and immigration reports](docs/AGENCY_REPORTS.md) | Who sees what, evidence, rolling back |
| [Mobile apps](mobile/README.md) | iOS and Android: how they work, simulators, before the app stores |
| [Feature parity](docs/FEATURE_PARITY.md) | Comparison with the Flutter app |
| [Migration plan](docs/MIGRATION_PLAN.md) | Analysis of the Flutter app, architecture of the website |
| [Migration report](docs/MIGRATION_REPORT.md) | Decisions, and what was checked |
