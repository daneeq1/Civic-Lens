# Police and immigration reports

For the product owner, developers and the person who runs the server.

Anyone signed in can send a confidential report to the Ghana Police Service or the Ghana Immigration Service. The path
is: Submit Report → agency → category → what happened and evidence → place → anonymous or named → review → tracking
number (`POL-2026-000001`, `GIS-2026-000001`) → follow it under "Confidential Reports".

**Nothing is forwarded to the police or the immigration service.** Reports are read only by officers who registered on
CivicLens and whom an administrator approved. Sending them on needs an official arrangement with the agency first. The
pages say so before a report is sent.

## Who sees what

| Person | Sees |
| --- | --- |
| Reporter | Their own reports, the replies (signed with the agency's name, not the officer's), the progress |
| Police officer / immigration officer, approved | All reports of their own agency, never the other one. The name and contact details only when the reporter chose to give them |
| Administrator | Reports of both agencies. For an anonymous report the reporter can be revealed, with a legal reason of at least 20 characters. Each reveal is a critical entry in the audit log |
| Everybody else, and officers waiting for approval | Nothing. A report of somebody else answers "not found", so its existence is not given away |

Officers have no other powers: they cannot manage issues, see analytics or open staff pages. Their reports never appear in
the public issue lists, the map, the open data or the leaderboard. An officer who files a report sees it as a reporter
and cannot handle it.

Each view of a report by an officer or administrator is written to the audit log, as are changes of status, escalations
and changes to the stations list. Notifications and e-mails only say that something changed, never what the report says.

## Evidence

- Up to 6 files: photos (JPEG, PNG, WebP, 5 MB), PDFs (10 MB), videos (MP4, MOV, WebM, 50 MB, at most 2).
- Photos are re-encoded, which removes hidden data such as the position. PDFs and videos are checked by their first
  bytes, so a renamed file is refused. Videos and PDFs are stored as they are; their own hidden data stays.
- Files are kept in `EVIDENCE_DIR`, apart from the public `UPLOAD_DIR`, and are sent only to the reporter and to the
  people who may read the report. They are downloaded as attachments with `Cache-Control: no-store`.
- Evidence cannot be added after sending.

## Stations, offices and checkpoints

Administrators keep the list under Administration → Stations & Offices. A place can be switched off but not deleted, so
older reports keep it. As long as an agency has no places, the reporter skips that question.

## Escalation and statuses

Submitted → Under review → Investigating → Resolved or Closed. Closing needs a note to the reporter; a closed or resolved
report can be opened again. A reporter can escalate once, 7 days after sending, while the report is still open. The
administrators and the agency's officers are told.

## Personal data

The account export contains the person's reports, messages and history. When an account is deleted its reports stay, as
anonymous reports without a reporter, so that a case is not lost.

## Rolling back

Migration `20261221090323_agency_reports` only adds things. Removing it again is destructive: all reports, evidence
records, messages and places are deleted. The script is
[`backend/prisma/rollback/20261221090323_agency_reports.sql`](../backend/prisma/rollback/20261221090323_agency_reports.sql).

1. Make a backup as in [BACKUP.md](BACKUP.md), including `EVIDENCE_DIR`, and check that it can be read.
2. Deploy the previous program version first. The current one needs the new tables.
3. Decide what happens to officer accounts: change their role or delete them. The script refuses to run while any exist,
   because PostgreSQL can only drop the officer roles by recreating the role type.
4. `sudo systemctl stop civiclens`
5. `psql --single-transaction -v ON_ERROR_STOP=1 -f backend/prisma/rollback/20261221090323_agency_reports.sql civiclens`.
   It runs as one transaction: if anything fails, nothing is changed.
6. Move `EVIDENCE_DIR` away; delete it only after the retention time of the backups.
7. Start the service.

The script was tried on 21 December 2026 on an empty copy of the database. It refused while an officer account existed.
After that account's role was changed, it removed the tables and kept the users, and `prisma migrate deploy` applied the
migration again afterwards.
