# Deployment

For the person who runs the server. Describes one Linux server with nginx in front of Node.js and PostgreSQL 15 or newer.

The build, the start in production mode, the first administrator, sign-in over a proxy header, and backup and restore
were rehearsed on macOS. The nginx and systemd files below are examples that were not run; test them before going live.

## Railway

The repository includes `railway.toml` for the backend. Create the service from `daneeq1/Civic-Lens`, set its root
directory to `civiclens-web`, add a PostgreSQL service, and configure these variables:

```ini
NODE_ENV=production
HOST=0.0.0.0
DATABASE_URL=${{Postgres.DATABASE_URL}}
APP_URL=https://<your-railway-domain>
TRUST_PROXY=1
COOKIE_SECURE=true
ENCRYPTION_KEY=<64 hexadecimal characters>
UPLOAD_DIR=/app/uploads
EVIDENCE_DIR=/app/private-evidence
```

Railway supplies `PORT`. The deployment runs `npm run db:deploy -w backend` before every release and checks
`/api/v1/health/ready`. Add a persistent Railway volume at `/app/uploads` and `/app/private-evidence` if uploaded files
and private evidence must survive restarts. Do not expose `EVIDENCE_DIR` through `FRONTEND_DIR`.

## 1. Prepare

- A domain with a certificate. The server refuses to start in production without `https://` in `APP_URL`.
- A database user of its own, without administrator rights:

```sql
CREATE ROLE civiclens LOGIN PASSWORD '<long random password>';
CREATE DATABASE civiclens OWNER civiclens;
```

- A system user, and a folder for photos outside the program folder:

```bash
sudo useradd --system --home /opt/civiclens --shell /usr/sbin/nologin civiclens
sudo install -d -o civiclens -g civiclens -m 750 /var/lib/civiclens/uploads
```

## 2. Build

In `/opt/civiclens/civiclens-web`:

```bash
npm ci
npm run build
```

`VITE_…` settings are read during the build, so build again after changing them.

## 3. Settings

Put them in `backend/.env`, readable only by the `civiclens` user (`chmod 600`). All settings are explained in
[.env.example](../backend/.env.example).

```ini
NODE_ENV=production
HOST=127.0.0.1
PORT=4000
DATABASE_URL=postgresql://civiclens:<password>@localhost:5432/civiclens
APP_URL=https://civiclens.example
TRUST_PROXY=1
COOKIE_SECURE=true
ENCRYPTION_KEY=<openssl rand -hex 32>
UPLOAD_DIR=/var/lib/civiclens/uploads
EVIDENCE_DIR=/var/lib/civiclens/evidence
FRONTEND_DIR=/opt/civiclens/civiclens-web/frontend/dist
SMTP_URL=smtps://user:password@mail.example:465
MAIL_FROM=CivicLens <no-reply@civiclens.example>
```

- `TRUST_PROXY` is the number of proxies in front. If it is too low, all visitors share one limit for sign-in attempts.
  If it is too high, visitors can fake their address.
- `EVIDENCE_DIR` holds the evidence of police and immigration reports. It must not be inside `UPLOAD_DIR` or
  `FRONTEND_DIR`, which are served to the public; the server refuses to start otherwise. Give it mode `700` and the
  service's user as owner.
- `ENCRYPTION_KEY` protects Ghana Card numbers that wait for review. Keep a copy apart from the database backup.

## 4. Database and first administrator

```bash
npm run db:deploy
npm run create-admin -- admin@civiclens.example "Full Name"
```

## 5. Service

`/etc/systemd/system/civiclens.service`:

```ini
[Unit]
Description=CivicLens
After=network.target postgresql.service

[Service]
User=civiclens
WorkingDirectory=/opt/civiclens/civiclens-web/backend
ExecStart=/usr/bin/node --env-file=.env dist/server.js
Restart=on-failure
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
ReadWritePaths=/var/lib/civiclens/uploads

[Install]
WantedBy=multi-user.target
```

## 6. nginx

```nginx
server {
    listen 443 ssl;
    server_name civiclens.example;
    ssl_certificate     /etc/letsencrypt/live/civiclens.example/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/civiclens.example/privkey.pem;

    # Five photos of 5 MB and the form.
    client_max_body_size 30m;

    # Police and immigration reports: up to 2 videos of 50 MB and 4 files of 10 MB.
    location /api/v1/agency-reports {
        client_max_body_size 150m;
        proxy_pass http://127.0.0.1:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $remote_addr;
    }

    location / {
        proxy_pass http://127.0.0.1:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        # Replaces what the visitor sent, so that the address cannot be faked.
        proxy_set_header X-Forwarded-For $remote_addr;
    }
}
server {
    listen 80;
    server_name civiclens.example;
    return 301 https://$host$request_uri;
}
```

Node.js sends the security headers, compresses and sets caching. nginx must not add a second Content-Security-Policy.

## 7. Daily work

```cron
15 2 * * * civiclens cd /opt/civiclens/civiclens-web && npm run purge -w backend
```

This deletes expired sessions and reset links, log entries older than 365 days and read notifications older than 90 days.
Set up the [backup](BACKUP.md) as well.

Monitoring: `/api/v1/health` answers while the process runs, `/api/v1/health/ready` only when the database can be reached.
The log goes to standard output as JSON (`journalctl -u civiclens`). It holds no passwords, cookies or search terms.

## 8. Update

1. Make a [backup](BACKUP.md).
2. Get the new version, then `npm ci && npm run build`.
3. `npm run db:deploy`
4. `sudo systemctl restart civiclens`
5. Check `/api/v1/health/ready` and sign in.

## 9. Going back

- Without a change of the database: build the previous version and restart.
- With a change of the database: stop the service, [restore](BACKUP.md) the backup from step 1, then start the previous
  version. What was entered after the backup is lost.
- To remove only the police and immigration reports while keeping everything entered since: follow
  [Rolling back](AGENCY_REPORTS.md#rolling-back). It deletes those reports.

Rules for future migrations:

- Read the SQL that Prisma creates before committing it.
- Never change a migration that has been used. `db:deploy` only runs new ones and never empties tables; `prisma migrate dev`
  and `migrate reset` may, so never use them in production.
- Remove or rename a column in two releases: first stop using it, then drop it in the next one.

## Before going live

- [ ] Read [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md)
- [ ] Have the terms, privacy policy and help texts reviewed by a lawyer
- [ ] Set up a map server if many visitors are expected
- [ ] Send a test e-mail with "Forgot password"
- [ ] Restore a backup once
- [ ] Try it on real phones and in Safari
