# CivicLens API

Generated from `backend/src/docs/endpoints.ts` by `npm run api-docs -w backend`; do not edit by hand.
Field-level schemas are served as OpenAPI 3.1 at `/api/v1/docs.json`.

- Base path: `/api/v1`
- Success: `{ "success": true, "data": ..., "meta": { "total", "page", "limit", "pages" } }` (`meta` on lists only)
- Failure: `{ "success": false, "error": { "code", "message", "fields" } }`
- Sign-in is an HttpOnly session cookie. Every request except GET needs the header `X-Requested-With: CivicLens`.
- Access: **official** = approved official responsible for the issue, **analytics** = approved official or NGO,
  **staff** = administrator or approved government official, **admin** = approved administrator.

## System

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | public | The process is running |
| GET | `/health/ready` | public | The database can be reached; 503 otherwise |
| GET | `/docs.json` | public | This documentation as OpenAPI 3.1 |
| GET | `/geocode/reverse` | signed in | Address for a point in Ghana, when a geocoder is configured |

## Authentication

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/auth/session` | public | The signed-in user, or null |
| POST | `/auth/register` | public | Create an account and sign in |
| POST | `/auth/login` | public | Sign in; five failures lock the account for 15 minutes |
| POST | `/auth/logout` | public | Sign out |
| POST | `/auth/forgot-password` | public | Send a reset link; the answer never reveals whether the account exists |
| POST | `/auth/reset-password` | public | Choose a new password with the link; ends all sessions |
| POST | `/auth/change-password` | signed in | Change the password; ends all other sessions |

## My account

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/me` | signed in | My profile |
| PATCH | `/me` | signed in | Change my profile |
| DELETE | `/me` | signed in | Delete my account; public contributions stay without a name |
| PUT | `/me/photo` | signed in | Replace my photo (form field "photo") |
| PATCH | `/me/preferences` | signed in | Change notification, privacy and language settings |
| GET | `/me/export` | signed in | Download everything stored about me |
| GET | `/me/activity` | signed in | My activity log |
| GET | `/me/sessions` | signed in | Where I am signed in |
| DELETE | `/me/sessions/:id` | signed in | End one of my sessions |

## Issues

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/issues` | signed in | List, search, filter and sort issues |
| GET | `/issues/trending` | signed in | The ten most upvoted issues |
| GET | `/issues/map` | signed in | Positions of the newest 2000 issues |
| GET | `/issues/stats` | signed in | Totals by status and category |
| POST | `/issues` | signed in | Report an issue with up to five photos (form field "images") |
| GET | `/issues/:id` | signed in | One issue with its history and agency updates |
| DELETE | `/issues/:id` | signed in | Withdraw my report before work starts; administrators at any time |
| POST | `/issues/:id/vote` | signed in | Upvote, or take the upvote back |
| PATCH | `/issues/:id/status` | official | Change status, assignment or department inside my area |
| GET | `/issues/:id/comments` | signed in | Comments, oldest first |
| POST | `/issues/:id/comments` | signed in | Add a comment |
| PATCH | `/issues/:id/comments/:commentId` | signed in | Edit my comment |
| DELETE | `/issues/:id/comments/:commentId` | signed in | Delete my comment; administrators any comment |
| POST | `/issues/:id/agency-updates` | official | Publish progress inside my area |
| PATCH | `/issues/:id/agency-updates/:updateId` | official | Edit my progress update |
| DELETE | `/issues/:id/agency-updates/:updateId` | official | Delete my progress update |

## Notifications

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/notifications` | signed in | My notifications, newest first |
| GET | `/notifications/unread-count` | signed in | Number of unread notifications |
| POST | `/notifications/read-all` | signed in | Mark all as read |
| POST | `/notifications/:id/read` | signed in | Mark one as read |
| DELETE | `/notifications/:id` | signed in | Delete a notification |

## Forums

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/forums` | signed in | List topics |
| POST | `/forums` | signed in | Start a topic |
| GET | `/forums/:id` | signed in | One topic; counts a view |
| DELETE | `/forums/:id` | signed in | Delete my topic; administrators any topic |
| POST | `/forums/:id/like` | signed in | Like, or take the like back |
| POST | `/forums/:id/follow` | signed in | Follow or unfollow |
| POST | `/forums/:id/pin` | admin | Pin or unpin |
| GET | `/forums/:id/replies` | signed in | Replies, oldest first |
| POST | `/forums/:id/replies` | signed in | Reply to a topic or to another reply |
| POST | `/forums/:id/replies/:replyId/like` | signed in | Like a reply, or take the like back |
| DELETE | `/forums/:id/replies/:replyId` | signed in | Delete my reply; administrators any reply |

## Service requests

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/service-requests` | signed in | My requests; staff may ask for all |
| POST | `/service-requests` | signed in | Request a service |
| GET | `/service-requests/:id` | signed in | One request with its events |
| PATCH | `/service-requests/:id` | staff | Process a request |
| POST | `/service-requests/:id/messages` | signed in | Message between requester and staff |

## Tracking

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/tracking` | signed in | My issues and requests, last changed first |
| GET | `/tracking/:code` | signed in | Look up a tracking number |

## Civic hub

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/civic/progress` | signed in | My points, level, streak and badges |
| GET | `/civic/challenges` | signed in | Current challenges and my progress |
| GET | `/civic/leaderboard` | signed in | The best twenty and my own place |
| GET | `/civic/modules` | signed in | Learning modules without quiz answers |
| GET | `/civic/modules/:moduleId` | signed in | One learning module |
| POST | `/civic/modules/:moduleId/quiz` | signed in | Hand in a quiz; only now are answers revealed |

## Analytics

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/analytics` | analytics | Figures, trends, hotspots and departments |
| GET | `/analytics/export` | analytics | Download as ?format=csv\|xlsx, and for csv ?report=summary\|issues |

## Open data

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/open-data/datasets` | public | Dataset catalogue |
| GET | `/open-data/issues` | public | Issues without personal data |
| GET | `/open-data/issues/download` | public | All issues as ?format=csv\|json |
| GET | `/open-data/statistics` | public | Totals by status and category |
| GET | `/open-data/trends` | public | Reported and resolved per month, for twelve months |

## Police and immigration reports

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/agency-reports/places` | signed in | Active stations, offices and checkpoints; ?all=true adds retired ones for administrators |
| POST | `/agency-reports/places` | admin | Add a station, office or checkpoint |
| PATCH | `/agency-reports/places/:id` | admin | Rename, re-address, retire or restore a place |
| GET | `/agency-reports/mine` | signed in | My confidential reports |
| GET | `/agency-reports` | handler | Reports for approved officers (their agency) and administrators (all) |
| POST | `/agency-reports` | signed in | Submit a confidential report with up to 6 evidence files (form field "evidence") |
| GET | `/agency-reports/:id` | reporter or handler | A report; anonymous reporters are never shown to handlers |
| GET | `/agency-reports/:id/evidence/:evidenceId` | reporter or handler | Download one evidence file |
| PATCH | `/agency-reports/:id/status` | handler | Move a report to its next status |
| POST | `/agency-reports/:id/messages` | reporter or handler | Write to the reporter or to the agency |
| POST | `/agency-reports/:id/escalate` | reporter or handler | Escalate once, after a week without resolution |
| POST | `/agency-reports/:id/reveal` | admin | Look up an anonymous reporter when the law requires it; audited |

## Verification

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/verification` | signed in | State of my identity check |
| POST | `/verification` | signed in | Submit my Ghana Card details for review |

## Administration

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/admin/overview` | admin | Key figures and open work |
| GET | `/admin/users` | admin | List and search accounts |
| PATCH | `/admin/users/:id` | admin | Change role, approval or status |
| GET | `/admin/audit-logs` | admin | Audit log |
| GET | `/admin/audit-logs/export` | admin | Audit log as CSV |
| GET | `/admin/verifications` | admin | Identity checks |
| POST | `/admin/verifications/:id/review` | admin | Decide an identity check; erases the card number |
