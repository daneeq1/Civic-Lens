# Installation for development

For developers. To put the website on a server, see [DEPLOYMENT.md](DEPLOYMENT.md).

## Requirements

- Node.js 22.18 or newer
- PostgreSQL 15 or newer
- Flutter is not needed

## Steps

```bash
cd civiclens-web
npm install
createdb civiclens
cp backend/.env.example backend/.env
```

In `backend/.env` set:

- `DATABASE_URL`, for example `postgresql://you:password@localhost:5432/civiclens`
- `ENCRYPTION_KEY`, made with `openssl rand -hex 32`

Then:

```bash
npm run db:generate
npm run db:deploy
npm run create-admin -- you@example.com "Your Name"   # asks for a password
npm run dev
```

The website is at http://localhost:5173 and the API at http://localhost:4000/api/v1. The database starts empty; there is no example data.

The website needs no settings in development. To change the map server or call an API on another address, copy
`frontend/.env.example` to `frontend/.env`. Everything in that file ends up in the browser, so never put a secret there.

## Tests

The API and browser tests empty their databases before they start. They only accept databases whose name ends in `_test`.

```bash
createdb civiclens_test
npm run typecheck
npm run lint
npm test                        # rules, API and components

createdb civiclens_e2e_test
npx playwright install chromium
npm run build                   # the browser tests use the built website
npm run test:e2e
```

- All browsers: `npx playwright install`, then `E2E_BROWSERS=all npm run test:e2e`
- Other database server: `TEST_DATABASE_URL` and `E2E_DATABASE_URL`
- Pictures of all pages, in light and dark: `SCREENSHOTS=/some/folder npm run test:e2e`
- After changing an endpoint: `npm run api-docs -w backend`

## Troubleshooting

| Problem | Cause and solution |
| --- | --- |
| "Invalid configuration" at start | The message names the setting in `backend/.env` that is missing or wrong |
| "Cannot find module …/generated/prisma" | Run `npm run db:generate` |
| `ECONNREFUSED` on port 5432 | PostgreSQL is not running, or `DATABASE_URL` names another server |
| "This request did not come from the CivicLens website" | `APP_URL` is not the address in the browser. `localhost` and `127.0.0.1` are different. Scripts must send `X-Requested-With: CivicLens` |
| Sign-in works, but the next page asks again | `COOKIE_SECURE=true` without https. Use `false` in development |
| The map stays grey | `MAP_TILE_ORIGIN` (API) does not match the host in `VITE_MAP_TILE_URL` (website), or the network blocks the map server |
| No position | Browsers give the position only on https or localhost, and only with permission |
| No reset e-mail | `SMTP_URL` is empty. The API log says so at each attempt |
| An official cannot do anything | An administrator has to approve the account under Administration, Users |
| "Too many attempts" | Wait 15 minutes, or raise `RATE_LIMIT_…` in development |
| Port 4000 or 5173 in use | Set `PORT` in `backend/.env` and start the website with `API_PROXY=http://127.0.0.1:<port>` |
