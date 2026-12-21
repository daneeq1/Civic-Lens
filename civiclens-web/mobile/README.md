# CivicLens for iOS and Android

The iOS and Android apps are native shells, built with [Capacitor](https://capacitorjs.com) 9, around the CivicLens
website. Each app opens the website from its own server, so pages, API and sign-in cookie share one address, exactly
as in a browser. Every screen, permission check and test of the website applies unchanged, and the apps show a new
version of the website as soon as it is deployed.

| | iOS | Android |
|---|---|---|
| Project | `ios/App/App.xcodeproj` | `android/` (Gradle) |
| App ID | `com.veritasdan.civicLens` | `com.veritasdan.civic_lens` |
| Lowest version | iOS 16 | Android 8 (API 26) |

The app IDs are the ones the earlier Flutter app used, so these apps replace it on a phone and in the stores.

## What the apps add to the website

- **Sharing**: Share buttons open the phone's share sheet (Android WebViews have no `navigator.share`).
- **Downloads**: a WebView cannot save files, so exports ("Download My Data", the audit log, open data, analytics)
  go to the share sheet, where people choose "Save to Files", Drive, e-mail and so on.
- **Status bar**: light or dark text to match the theme chosen in Settings → Appearance.
  On Android phones whose WebView is older than Chrome 140, the page starts below the status bar instead of behind it.
  There the bar keeps the phone's own colours, so in the dark theme it can show as a light strip. Phones update the
  WebView through Google Play, so this fades out. Only the older case was seen, in the emulator.
- **Screen edges**: the website keeps clear of the notch, camera cut-out and home indicator (`viewport-fit=cover`
  and `env(safe-area-inset-*)`; zero on computers, so the website looks the same there).
- **Launch screen and icon**: the coat of arms from the original app, on white, in light and dark.
- **"Can't be reached" page**: shown when the server cannot be reached, with a Try again link. The apps keep no data
  for use without a connection.

Camera, photo library and location go through the website's normal file and location inputs. Both apps ask for
permission only when somebody taps "Take a photo" or "Use my location".

Both sharing and downloads use the app's own small plugin, `NativeShare` (`ios/App/App/NativeSharePlugin.swift`,
`android/app/src/main/java/com/veritasdan/civicLens/NativeSharePlugin.java`). It can only write the latest export into
the app's own temporary folder and hand it to the share sheet. It accepts CSV, JSON, text, PDF and Excel files of up to
25 MB, and it cannot read files. The website uses it through `frontend/src/services/native.ts`.

## Security

- The address comes from `CIVICLENS_APP_URL` at build time. `scripts/appUrl.ts` accepts only a bare `https://`
  address, or plain `http://` for `localhost`/`127.0.0.1`. Plain http is allowed (`cleartext`) only in that case.
- The WebView can only show the CivicLens site. Links to other sites, `tel:` and `mailto:` open in the phone's own
  apps.
- The session cookie stays where the website puts it: `HttpOnly`, inside the WebView's cookie store. The apps keep no
  token of their own, and the native plugin cannot read files, cookies included.
- Android: `allowBackup="false"` plus data extraction rules, so the cookie is never copied to a backup or another
  phone. The file provider exposes only the exports folder.
- Web inspection (Safari Web Inspector, `chrome://inspect`) is on in debug builds only.

## Running in the simulators

You need Xcode 26 with an iOS simulator, Android Studio with an emulator (give it at least 4 GB of memory), Node 22.18 or
later and ImageMagick (only to remake the images).

1. Start the website and API from `civiclens-web/` with `npm run dev`. The site runs at http://localhost:5173.
2. From `civiclens-web/mobile/`, write the address into both projects:

   ```sh
   npm run sync:dev        # CIVICLENS_APP_URL=http://localhost:5173
   ```

3. iOS: `npm run open:ios`, choose an iPhone simulator, press Run. The simulator reaches this computer's
   `localhost` directly.
4. Android: start an emulator, forward its `localhost:5173` to this computer, then run from Android Studio
   (`npm run open:android`) or build on the command line:

   ```sh
   adb reverse tcp:5173 tcp:5173
   cd android && ./gradlew installDebug
   ```

To try the apps on a phone, the phone must reach the server over https. Use a deployed test server, then run
`CIVICLENS_APP_URL=https://… npm run sync` and install from Xcode or Android Studio.

## Changing things

- **Website changes** need nothing here: the apps load the website from the server.
- **Server address, app name, plugins**: edit `capacitor.config.ts`, then run `npm run sync` (with `CIVICLENS_APP_URL` set).
- **Icons and launch images**: replace `resources/coat-of-arms.png` and run `./scripts/makeImages.sh`.
- **Tests**: `npm test` checks the address rules and the error page. The website's tests cover `native.ts`.

## Before the app stores

The apps are built and tested in simulators only. Before submitting:

1. Deploy CivicLens to its https address and build with `CIVICLENS_APP_URL` set to it.
2. Sign the apps: an Apple Developer account (signing team in Xcode) and a Google Play upload key. Keep the key out of
   the repository.
3. Set version numbers (`MARKETING_VERSION`/`CURRENT_PROJECT_VERSION` in Xcode, `versionName`/`versionCode` in
   `android/app/build.gradle`).
4. Fill in the stores' privacy questions: account details, photos and location that people choose to send.
5. Test on real phones, with VoiceOver and TalkBack.

Two store review risks to settle before submitting:

- Apple's guideline 4.2 rejects apps that only show a website. Capacitor also notes that loading a remote address
  (`server.url`) is meant for development. These apps add native sharing, saving of exports, launch screen and system
  bars, but Apple may still ask for more native features. The alternative is to package the pages inside the app,
  which needs the server to support signing in from a different address.
- The icon uses Ghana's coat of arms, as the original app did. Both stores may ask for proof of permission to use a
  national emblem, or reject an app that could pass as an official government app.
