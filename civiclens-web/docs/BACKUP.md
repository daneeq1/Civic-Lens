# Backup and restore

For the person who runs the server. Four things belong together:

| What | Where |
| --- | --- |
| Database | PostgreSQL |
| Photos | `UPLOAD_DIR` |
| Evidence of police and immigration reports | `EVIDENCE_DIR` |
| `ENCRYPTION_KEY` | `backend/.env`. Keep it somewhere else than the other two |

Without the key everything can be restored except the Ghana Card numbers that were waiting for review.

## Back up

```bash
#!/usr/bin/env bash
set -euo pipefail
umask 077
TARGET=/var/backups/civiclens/$(date +%F)
mkdir -p "$TARGET"
pg_dump --format=custom --no-owner --file="$TARGET/database.dump" civiclens
tar -czf "$TARGET/uploads.tgz" -C /var/lib/civiclens uploads
tar -czf "$TARGET/evidence.tgz" -C /var/lib/civiclens evidence
```

- Dump the database first. Photos added in between are then in the archive without an entry, which does no harm.
- `pg_dump` must not be older than the server. If it reports a "server version mismatch", use the one from the server's
  version, for example `/usr/lib/postgresql/15/bin/pg_dump`.
- Run it daily, and copy the result to another machine. It contains personal data, so encrypt it there.
- Delete old backups after a fixed time. People who delete their account are still contained in them.

## Restore

Restore into a new database, so that the old one stays until everything has been checked.

```bash
sudo systemctl stop civiclens
createdb --owner=civiclens civiclens_restored
pg_restore --no-owner --role=civiclens --exit-on-error --dbname=civiclens_restored database.dump
tar -xzf uploads.tgz -C /var/lib/civiclens
tar -xzf evidence.tgz -C /var/lib/civiclens
```

1. Set `DATABASE_URL` in `backend/.env` to `civiclens_restored`.
2. `npm run db:deploy` adds what a newer program version needs.
3. Start the service, sign in, and open an issue with photos and, as an officer or administrator, a report with evidence.

Practise this once before going live, and from time to time afterwards.
