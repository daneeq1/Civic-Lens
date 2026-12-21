# Security

For developers and the person who runs the server.

## How it is protected

| Topic | Measure |
| --- | --- |
| Passwords | Argon2id. Five wrong ones lock the account for 15 minutes |
| Sign-in | Random session in an HttpOnly, Secure, SameSite cookie; the database stores only a hash. No token is readable by scripts |
| Forged requests | Changes need an own header and a known origin |
| Permissions | Checked by the API for every endpoint. A test calls each one without signing in |
| Officials | Can do nothing before an administrator approves them, and then only inside their own area |
| Anonymous reports | The name is removed by the server, also for officials and administrators and in the audit log |
| Ghana Card numbers | Encrypted until the review (AES-256-GCM), then erased. Only a keyed hash stays, so that one card serves one account |
| Input | Checked against the same schemas in the website and the API; database queries are parameterised |
| Photos | Re-encoded, which removes hidden data such as the position; visible to signed-in people only |
| Police and immigration reports | Only approved officers of that agency, and administrators, can read them. Officers never see an anonymous reporter; an administrator can reveal one only with a legal reason, logged as critical. Every view is logged. See [AGENCY_REPORTS.md](AGENCY_REPORTS.md) |
| Evidence | Kept in a separate private folder, sent only to people who may read the report, as a download with `no-store` and a sandboxing policy. File types are checked by content |
| Exports | Formulas in CSV cells are disarmed |
| Limits | Per address: sign-in, changes, exports and all requests |
| Browser | Content-Security-Policy without foreign or inline scripts, no embedding in other sites, HSTS in production |
| Logs | No passwords, cookies, tokens or search terms |
| Mistakes | Outside development, errors show no internals. The server refuses to start in production with unsafe settings |

Password reset answers the same whether an account exists or not. Links work once and end all sessions.

## Remaining risks

- **Leaderboard and anonymity.** Anonymous reports earn points. Somebody who watches the leaderboard closely could guess who filed one.
- **Locked accounts.** Whoever knows an e-mail address can lock that account for 15 minutes at a time.
- **No second factor**, also for administrators. Give them long passwords and few accounts.
- **E-mail addresses are not confirmed** at registration.
- **Limits are counted in memory** and start again when the server restarts.
- **Videos and PDFs keep their hidden data**, for example the position in a phone video. Only photos are re-encoded.
- **Evidence is not scanned for viruses.** Officers should open PDFs and videos with care.
- **Revealing a reporter** depends on the administrator stating a true legal reason. The log records it, but cannot check it.
- **Administrators see personal data.** Their actions are in the audit log, which is kept for 365 days.
- **Old Firebase keys.** The keys of the former Firebase project were in the working folder of the Flutter app. If that
  project is still online, its owner should restrict or delete it.

Two automated code reviews (API and website) were done during development, and the defects they found were fixed.
That does not replace a penetration test by an independent person before the website holds real personal data.
