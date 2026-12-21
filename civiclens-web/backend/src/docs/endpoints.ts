/** One line per endpoint. tests/docs.test.ts fails when this and the routers disagree. */
import type { z } from 'zod'
import * as s from '@civiclens/shared'

/** "reporter or handler": the report's reporter, or an approved officer of its agency or an administrator. */
export type Access = 'public' | 'signed in' | 'official' | 'analytics' | 'staff' | 'admin' | 'reporter or handler' | 'handler'
export interface Endpoint {
  method: 'get' | 'post' | 'put' | 'patch' | 'delete'
  path: string
  tag: string
  access: Access
  summary: string
  query?: z.ZodType
  body?: z.ZodType
  multipart?: boolean
}

type Extra = Pick<Endpoint, 'query' | 'body' | 'multipart'>
const group =
  (tag: string, prefix: string, access: Access) =>
  (method: Endpoint['method'], path: string, summary: string, extra: Extra & { access?: Access } = {}): Endpoint => ({
    method,
    path: `${prefix}${path}`,
    tag,
    access,
    summary,
    ...extra,
  })

const system = group('System', '', 'public')
const auth = group('Authentication', '/auth', 'public')
const me = group('My account', '/me', 'signed in')
const issue = group('Issues', '/issues', 'signed in')
const note = group('Notifications', '/notifications', 'signed in')
const forum = group('Forums', '/forums', 'signed in')
const request = group('Service requests', '/service-requests', 'signed in')
const track = group('Tracking', '/tracking', 'signed in')
const civic = group('Civic hub', '/civic', 'signed in')
const analytics = group('Analytics', '/analytics', 'analytics')
const open = group('Open data', '/open-data', 'public')
const identity = group('Verification', '/verification', 'signed in')
const admin = group('Administration', '/admin', 'admin')
const agency = group('Police and immigration reports', '/agency-reports', 'reporter or handler')

export const ENDPOINTS: readonly Endpoint[] = [
  system('get', '/health', 'The process is running'),
  system('get', '/health/ready', 'The database can be reached; 503 otherwise'),
  system('get', '/docs.json', 'This documentation as OpenAPI 3.1'),
  system('get', '/geocode/reverse', 'Address for a point in Ghana, when a geocoder is configured', { access: 'signed in' }),

  auth('get', '/session', 'The signed-in user, or null'),
  auth('post', '/register', 'Create an account and sign in', { body: s.registerSchema }),
  auth('post', '/login', 'Sign in; five failures lock the account for 15 minutes', { body: s.loginSchema }),
  auth('post', '/logout', 'Sign out'),
  auth('post', '/forgot-password', 'Send a reset link; the answer never reveals whether the account exists', { body: s.forgotPasswordSchema }),
  auth('post', '/reset-password', 'Choose a new password with the link; ends all sessions', { body: s.resetPasswordSchema }),
  auth('post', '/change-password', 'Change the password; ends all other sessions', { access: 'signed in', body: s.changePasswordSchema }),

  me('get', '', 'My profile'),
  me('patch', '', 'Change my profile', { body: s.updateProfileSchema }),
  me('delete', '', 'Delete my account; public contributions stay without a name', { body: s.deleteAccountSchema }),
  me('put', '/photo', 'Replace my photo (form field "photo")', { multipart: true }),
  me('patch', '/preferences', 'Change notification, privacy and language settings', { body: s.preferencesSchema }),
  me('get', '/export', 'Download everything stored about me'),
  me('get', '/activity', 'My activity log', { query: s.pageQuery }),
  me('get', '/sessions', 'Where I am signed in'),
  me('delete', '/sessions/:id', 'End one of my sessions'),

  issue('get', '', 'List, search, filter and sort issues', { query: s.issueListQuery }),
  issue('get', '/trending', 'The ten most upvoted issues'),
  issue('get', '/map', 'Positions of the newest 2000 issues', { query: s.mapQuery }),
  issue('get', '/stats', 'Totals by status and category'),
  issue('post', '', 'Report an issue with up to five photos (form field "images")', { body: s.createIssueSchema, multipart: true }),
  issue('get', '/:id', 'One issue with its history and agency updates'),
  issue('delete', '/:id', 'Withdraw my report before work starts; administrators at any time'),
  issue('post', '/:id/vote', 'Upvote, or take the upvote back'),
  issue('patch', '/:id/status', 'Change status, assignment or department inside my area', { access: 'official', body: s.updateStatusSchema }),
  issue('get', '/:id/comments', 'Comments, oldest first', { query: s.pageQuery }),
  issue('post', '/:id/comments', 'Add a comment', { body: s.commentSchema }),
  issue('patch', '/:id/comments/:commentId', 'Edit my comment', { body: s.commentSchema }),
  issue('delete', '/:id/comments/:commentId', 'Delete my comment; administrators any comment'),
  issue('post', '/:id/agency-updates', 'Publish progress inside my area', { access: 'official', body: s.agencyUpdateSchema }),
  issue('patch', '/:id/agency-updates/:updateId', 'Edit my progress update', { access: 'official', body: s.agencyUpdatePatchSchema }),
  issue('delete', '/:id/agency-updates/:updateId', 'Delete my progress update', { access: 'official' }),

  note('get', '', 'My notifications, newest first', { query: s.pageQuery }),
  note('get', '/unread-count', 'Number of unread notifications'),
  note('post', '/read-all', 'Mark all as read'),
  note('post', '/:id/read', 'Mark one as read'),
  note('delete', '/:id', 'Delete a notification'),

  forum('get', '', 'List topics', { query: s.topicListQuery }),
  forum('post', '', 'Start a topic', { body: s.createTopicSchema }),
  forum('get', '/:id', 'One topic; counts a view'),
  forum('delete', '/:id', 'Delete my topic; administrators any topic'),
  forum('post', '/:id/like', 'Like, or take the like back'),
  forum('post', '/:id/follow', 'Follow or unfollow'),
  forum('post', '/:id/pin', 'Pin or unpin', { access: 'admin' }),
  forum('get', '/:id/replies', 'Replies, oldest first', { query: s.pageQuery }),
  forum('post', '/:id/replies', 'Reply to a topic or to another reply', { body: s.replySchema }),
  forum('post', '/:id/replies/:replyId/like', 'Like a reply, or take the like back'),
  forum('delete', '/:id/replies/:replyId', 'Delete my reply; administrators any reply'),

  request('get', '', 'My requests; staff may ask for all', { query: s.serviceRequestQuery }),
  request('post', '', 'Request a service', { body: s.createServiceRequestSchema }),
  request('get', '/:id', 'One request with its events'),
  request('patch', '/:id', 'Process a request', { access: 'staff', body: s.updateServiceRequestSchema }),
  request('post', '/:id/messages', 'Message between requester and staff', { body: s.serviceMessageSchema }),
  track('get', '', 'My issues and requests, last changed first'),
  track('get', '/:code', 'Look up a tracking number'),

  civic('get', '/progress', 'My points, level, streak and badges'),
  civic('get', '/challenges', 'Current challenges and my progress'),
  civic('get', '/leaderboard', 'The best twenty and my own place'),
  civic('get', '/modules', 'Learning modules without quiz answers'),
  civic('get', '/modules/:moduleId', 'One learning module'),
  civic('post', '/modules/:moduleId/quiz', 'Hand in a quiz; only now are answers revealed', { body: s.submitQuizSchema }),

  analytics('get', '', 'Figures, trends, hotspots and departments', { query: s.analyticsQuery }),
  analytics('get', '/export', 'Download as ?format=csv|xlsx, and for csv ?report=summary|issues', { query: s.analyticsQuery }),

  open('get', '/datasets', 'Dataset catalogue'),
  open('get', '/issues', 'Issues without personal data'),
  open('get', '/issues/download', 'All issues as ?format=csv|json'),
  open('get', '/statistics', 'Totals by status and category'),
  open('get', '/trends', 'Reported and resolved per month, for twelve months'),

  agency('get', '/places', 'Active stations, offices and checkpoints; ?all=true adds retired ones for administrators', { access: 'signed in', query: s.agencyPlaceQuery }),
  agency('post', '/places', 'Add a station, office or checkpoint', { access: 'admin', body: s.agencyPlaceSchema }),
  agency('patch', '/places/:id', 'Rename, re-address, retire or restore a place', { access: 'admin', body: s.agencyPlaceUpdateSchema }),
  agency('get', '/mine', 'My confidential reports', { access: 'signed in', query: s.agencyReportListQuery }),
  agency('get', '', 'Reports for approved officers (their agency) and administrators (all)', { access: 'handler', query: s.agencyReportListQuery }),
  agency('post', '', 'Submit a confidential report with up to 6 evidence files (form field "evidence")', { access: 'signed in', body: s.createAgencyReportSchema(), multipart: true }),
  agency('get', '/:id', 'A report; anonymous reporters are never shown to handlers'),
  agency('get', '/:id/evidence/:evidenceId', 'Download one evidence file'),
  agency('patch', '/:id/status', 'Move a report to its next status', { access: 'handler', body: s.agencyReportStatusSchema }),
  agency('post', '/:id/messages', 'Write to the reporter or to the agency', { body: s.agencyMessageSchema }),
  agency('post', '/:id/escalate', 'Escalate once, after a week without resolution'),
  agency('post', '/:id/reveal', 'Look up an anonymous reporter when the law requires it; audited', { access: 'admin', body: s.revealIdentitySchema }),

  identity('get', '', 'State of my identity check'),
  identity('post', '', 'Submit my Ghana Card details for review', { body: s.ghanaCardSchema }),

  admin('get', '/overview', 'Key figures and open work'),
  admin('get', '/users', 'List and search accounts', { query: s.userListQuery }),
  admin('patch', '/users/:id', 'Change role, approval or status', { body: s.updateUserSchema }),
  admin('get', '/audit-logs', 'Audit log', { query: s.auditQuery }),
  admin('get', '/audit-logs/export', 'Audit log as CSV', { query: s.auditQuery }),
  admin('get', '/verifications', 'Identity checks', { query: s.verificationQuery }),
  admin('post', '/verifications/:id/review', 'Decide an identity check; erases the card number', { body: s.reviewVerificationSchema }),
]
