# Known limitations

For the product owner and the person who runs the server. Security risks are in [SECURITY.md](SECURITY.md).

## Needs a decision or work before going live

- **Legal texts.** The terms, the privacy policy and the help page are drafts and need a legal review.
- **Coat of Arms.** The app shows Ghana's Coat of Arms as its logo, like the original. Using it may need permission.
- **MPs without a name.** For 168 constituencies the original data has no MP. The website shows "Not listed".
- **Ministers and MPs change.** They are part of the program, as before: edit `shared/src/data/` and build again.
- **Points to the next level.** The original names a number that is too high: at 0 points it says 300, although level 2
  starts at 100. It was kept on purpose, because calculations should not change silently.
- **Police and immigration reports are not forwarded.** Officers read them on CivicLens. Sending them to the agencies
  needs an official arrangement first. Until then the pages must not suggest that the agencies receive them, and they don't.
- **Officer accounts are checked by a person.** The service number is not compared with the agencies' records.
- **E-mail.** Without `SMTP_URL` nobody can reset a forgotten password.

## Map

- The map comes from OpenStreetMap's public server, which is meant for light use. For many visitors, rent or run a map
  server and set `VITE_MAP_TILE_URL` and `MAP_TILE_ORIGIN`.
- The map shows the newest 2000 issues as single pins, which are not grouped.
- Addresses are filled in only with a geocoder (`GEOCODER_URL`).

## Browser instead of phone app

- No push messages, no offline use. Both would need a service worker, which the brief excludes.
- No Ghana Card scan by NFC or QR code.
- The position needs https and the visitor's permission, and is less exact on computers.
- HEIC photos may be refused in browsers that cannot read them.

## Running it

- **One server process only.** Limits are counted in memory and photos are stored on the local disk. Several processes
  would need a shared store for both.
- E-mails are sent once. If the mail server is down, they are lost, but the notification on the website stays.

## Design

- Theme, density and the narrow sidebar are kept in the browser, not in the account.
- Tables have no actions for several rows at once and are sorted with a menu, not by their headings. The API offers neither.
- In the dark theme the map is the light one with changed colours. A map server with a real dark style would look better.
- No test with a screen reader or with Safari has been made.

## Function

- Only the menus are translated, as in the original. The translations were copied and not checked by native speakers.
- The switches for analytics, marketing and third-party sharing are stored, but there is nothing of that kind to switch yet.
  The page says so.
- Data sets of other publishers are links to their websites.
- Evidence cannot be added to a report after it was sent, and videos are not shortened or compressed.
- Stations, offices and checkpoints start empty; administrators have to enter them.
- A Ghana Card is checked by a person. There is no connection to the National Identification Authority.
