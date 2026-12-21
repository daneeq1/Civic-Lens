# Feature parity

Compares CivicLens Web with the Flutter app, for the product owner and developers.

- **Same**: works like the original.
- **Completed**: the original showed it, but a button did nothing or the content was an example. It now works with real data.
- **Changed**: works differently, for the reason given.
- **Dropped**: not on the website.

"Tested" names the automatic tests that cover it: rules (`shared/tests`), API (`backend/tests`), component (`frontend/tests`) or browser (`e2e`).

| Feature | State | Remarks | Tested |
| --- | --- | --- | --- |
| **Accounts** | | | |
| Citizen registration and sign-in | Same | Own server instead of Firebase | API, component, browser |
| Registration of the four kinds of officials | Completed | An administrator must approve them, as the original texts promised | API, component, browser |
| Password reset | Same | Needs a mail server (`SMTP_URL`) | API, component |
| Sign out, stay signed in | Same | 7 days; devices can be signed out in Settings | API, browser |
| Edit profile, photo | Completed | The original menu entry was empty | API, browser |
| **Issues** | | | |
| Report with category, place and photos | Same | Same limits: 5 photos of 5 MB, title 10–100, description 20–1000 characters | Rules, API, browser |
| Photo from the camera | Changed | The browser's file dialog offers the camera on phones | – |
| Position by GPS | Same | The browser asks for permission. The place can also be tapped on the map or typed | Component, browser |
| Address from the position | Changed | Only when a geocoder is configured; otherwise typed | API |
| Responsible ministers, MP and office | Same | | Rules, component |
| Anonymous reports | Same | Hidden on the server too, not only on the screen | API |
| My issues, search, filters | Same | Also "All" and "In My Area"; filters stay in the address | API, component, browser |
| Details, progress, history | Same | | Browser |
| Votes and comments | Same | Comments can also be edited and deleted | API, component, browser |
| Agency progress updates | Completed | Officials publish them; the original only displayed them | API, browser |
| Change of status by officials | Completed | Only inside their own area | Rules, API, browser |
| Share | Same | Share menu of the device, or copies the link | – |
| Map of issues | Changed | Leaflet with OpenStreetMap instead of Google Maps: no key or billing account. Pins are not grouped | Browser |
| **Community** | | | |
| Community feed | Same | | Browser |
| Forums: topics, replies, likes, follow, share | Completed | Example topics removed | API, browser |
| **Civic hub** | | | |
| Points, levels, badges, streaks | Same | Calculated on the server | Rules, API |
| Challenges, leaderboard, recent activity | Completed | Example entries removed | API, browser |
| Lessons and quizzes | Same | Answers are checked on the server | API, browser |
| **Services** | | | |
| New request, tracking by number | Completed | The original always showed the same number | API, browser |
| Messages, processing by staff | Completed | | API, browser |
| **Analytics** | | | |
| Figures, trend, hotspots, export | Completed | Real figures; CSV and Excel. Only approved officials, NGOs and administrators | API, browser |
| "AI insights" | Changed | Plain rules over the real figures, and no longer called AI | API |
| **Open data** | | | |
| Catalogue, search, preview, download | Completed | CivicLens data can be downloaded; other publishers' data sets are only linked | API, browser |
| **Privacy and identity** | | | |
| Privacy dashboard, export, delete account | Completed | Public contributions stay without a name | API, browser |
| Activity log | Completed | | API |
| Ghana Card check | Changed | An administrator compares the details. There is no connection to the National Identification Authority | API, component, browser |
| Card by QR code or NFC | Dropped | The original said "coming soon"; browsers can read cards only on few devices | – |
| Code by SMS | Dropped | Announced beside the phone field, but never built | – |
| **General** | | | |
| Seven languages | Same | As in the original only the menus are translated | Rules, component, browser |
| Logo, name, tagline | Same | | Browser |
| Colours, font, layout | Redesigned | Same blue, green and gold; light and dark theme; font Onest instead of Poppins, which lacks letters of the menu languages. See [Design system](DESIGN_SYSTEM.md) | Component, browser |
| Bottom bar | Same, on phones and tablets | A sidebar on large screens, and a drawer with all pages | Component, browser |
| Notifications | Completed | In the website and optionally by e-mail. No push messages | API, browser |
| Offline use | Dropped | Excluded by the brief | – |
| Administration | New | Approvals, users, identity checks, requests, audit log | API, browser |
| Police and immigration reports | New | Confidential reports with evidence, tracking number, messages, escalation, emergency numbers. Read by approved officers on CivicLens; not forwarded to the agencies. See [AGENCY_REPORTS.md](AGENCY_REPORTS.md) | Rules, API, component, browser |
| Police and immigration officer accounts | New | Approved by an administrator; no other powers | API, browser |
| Stations, offices, checkpoints | New | Kept by administrators | API, browser |
