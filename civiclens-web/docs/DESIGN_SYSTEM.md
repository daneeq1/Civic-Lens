# Design system

For people who design or build pages of the website. It explains how CivicLens looks, why, and which parts to use.
Everything lives in `frontend/src`.

- [What was there before](#what-was-there-before)
- [Principles](#principles)
- [Colour](#colour), [type](#type), [space and shape](#space-and-shape), [motion](#motion)
- [Components](#components)
- [Navigation](#navigation)
- [Screens](#screens)
- [Small screens](#small-screens), [accessibility](#accessibility)
- [Assumptions](#assumptions)

## What was there before

The audit before the redesign found a sound structure and complete functions, but:

- every page opened with the same blue banner, so no page had a clear focus;
- colours were written directly into about 40 places, which made a dark theme impossible;
- navigation showed four links, and everything else was hidden in the profile;
- nothing explained CivicLens to somebody who opened it for the first time;
- settings were one long page, and tables did not fit on phones.

## Principles

1. **Say the state in words first.** The home page says "37.5% of all reported issues are resolved"; the figures follow.
2. **One track everywhere.** A report moves through four steps. The same four-part bar shows them on cards, in lists and
   on the report itself.
3. **The lens.** Rings around what is in focus: launch screen, sign-in, empty pages, level. It is used nowhere else.
4. **Every colour has a job.** See below. Colour never carries a meaning alone; a word or an icon stands beside it.
5. **Nothing pretends.** No example figures, no buttons without a function, no claims the server cannot keep.

## Colour

All colours are tokens in `styles/tokens.css`. Components use only their names (`bg-surface`, `text-muted`). The dark
theme has its own value for every token; it is not the light one turned around.

| Group | Tokens | Job |
| --- | --- | --- |
| Surfaces | `sunken`, `page`, `surface`, `raised`, `hover` | From the lowest to the highest layer |
| Lines | `line`, `control` | Separation; outline of inputs (at least 3:1) |
| Text | `ink`, `ink-2`, `muted` | Main, supporting, secondary text |
| Blue | `primary`, `primary-soft`, `primary-ink` | Navigation, links, the main action |
| Green | `secondary` | Taking part: report, approve, resolve |
| Gold | `accent`, `accent-soft`, `accent-ink` | Points, levels, badges |
| Meaning | `neutral`, `info`, `success`, `warning`, `danger` | Status, messages; each with `-soft` (behind) and `-ink` (text) |
| Issue categories | `roads`, `sanitation`, `utilities`, `safety`, `other` | Icons of the five categories |
| Charts | `chart-1`, `chart-2`, `chart-grid` | Checked for colour blindness in both themes |

Blue, green and gold are the hues of the original app; some steps are darker so that they can be read.

A colour and a text size must not share a name. `text-page` once meant both, and the colour won.

## Type

One typeface, **Onest**, in two files of about 30 kB. Of 30 typefaces that were checked, only Onest, Inter and Noto Sans
contain every letter of the menu languages (ɛ ɔ ŋ ɖ ƒ ɣ ʋ). Poppins, used before, does not.

| Class | Use |
| --- | --- |
| `text-display` | Welcome and sign-in |
| `text-title` | Title of a page |
| `text-section`, `text-card` | Titles of sections and cards |
| `text-body`, `text-small`, `text-caption`, `text-label` | Text, from 15 to 12 pixels |
| `text-figure` | Large numbers, together with `tabular-nums` |

## Space and shape

- Spaces are multiples of 4 pixels. The compact density (Settings, Appearance) makes every step 10 % smaller.
- Corners: `rounded-control` (10 px), `rounded-card` (16 px), `rounded-panel` (24 px, dialogs).
- Shadows: `shadow-card` at rest, `shadow-lift` under the pointer, `shadow-float` for dialogs and menus.
- Utilities in `styles/utilities.css`: `card`, `lift` (can be opened), `rows` (list inside a card), `lens`.

## Motion

Motion shows where something comes from; it never makes anybody wait. Only opacity and position (transform) move.

| Class | Use | Length |
| --- | --- | --- |
| `animate-page` | A page appears | 240 ms |
| `animate-rise` | Dialogs, steps, results | 360 ms |
| `animate-drop` | Menus, field errors, answers in Help | 180 ms |
| `animate-drawer` | The menu on phones | 320 ms |
| `animate-grow` | Bars of a chart | 700 ms |
| `animate-shimmer` | Placeholders while loading | repeats |

With "reduce motion" switched on in the operating system, everything appears at once.

The launch screen is part of `index.html` and leaves as soon as the session is known. It has no minimum time, and does not
return when changing pages. After 12 seconds it says that the connection is slow.

## Components

In `components/ui`, unless stated otherwise. Use these before writing a new one.

| Component | Use |
| --- | --- |
| `Page`, `Section`, `Facts`, `Tabs`, `Pagination` | Frame of a page. `Tabs` has two looks: `line` for views, `chips` for filters |
| `Button`, `ButtonLink`, `ButtonAnchor`, `IconButton` | One `primary` per view; `secondary` (green) for taking part; `tertiary`, `outline`, `ghost`, `danger` |
| `TextField`, `TextArea`, `SelectField`, `Checkbox`, `Switch`, `RadioCards`, `SearchField` | Forms. A label ending in ` *` marks a required field |
| `FormError`, `Notice` | Messages that stay on the page |
| `Toasts` with `toast.success/error/warning/info` | Messages that pass. Inside an open dialog they appear there |
| `Badge`, `Count`, `Track`, `Progress` | Status and progress |
| `DataTable` | A table from 768 pixels, a list of cards below |
| `Dialog`, `Modal`, `Confirm`, `LeaveDialog`, `Menu`, `Tooltip` | Layers. Built on the browser's own dialog, which keeps the focus inside |
| `QueryView` | Loading, error and content of everything that comes from the API |
| `ListSkeleton`, `CardSkeleton`, `DetailSkeleton`, `EmptyState`, `ErrorDisplay` | States of a page |
| `AuthPage`, `LensRings` (`layouts/AuthLayout`) | Pages before sign-in |
| `SettingsPage` (`features/settings/SettingsLayout`) | A page of the settings |

Three rules that keep the keyboard focus where it is:

- A button that has nothing to do right now gets `aria-disabled`, not `disabled`. `Button` and `IconButton` then ignore clicks.
- A dialog with a form marks its first field with `data-autofocus`. `Confirm` starts at "Cancel".
- `DataTable` with `onRow` opens a row with the mouse. One cell also needs a button that does the same, for the keyboard.

A form that can lose work calls `useUnsavedWarning(isDirty)` and renders `<LeaveDialog>`; it then asks before the page
is left.

## Navigation

`app/navigation.ts` is the single list behind the sidebar, the menu on phones, the search and the breadcrumbs.

| Group | Pages | Visible to |
| --- | --- | --- |
| Report and follow | Home, Issues, Issue Map, Service Tracking | Everybody signed in |
| Take part | Community, Community Forums, Civic Hub | Everybody signed in |
| Understand | Open Data Portal | Everybody signed in |
| | Analytics | Approved officials, NGOs, administrators |
| Administration | Service Requests | Staff |
| | Overview, Users, Verifications, Audit Log | Administrators |
| Below | Settings, Help & Support | Everybody signed in |

- **From 1024 pixels:** sidebar, which can be reduced to icons with tooltips. The choice is remembered.
- **Below:** a bar with the five most used places, and the whole list in a drawer.
- **Top bar:** breadcrumbs, search (Ctrl K or ⌘ K), notifications, account menu with theme and sign-out.
- **Search:** pages, issues and discussions. It asks the same API addresses as the pages, so it finds nothing a person may
  not see.
- **Back** returns to the page before, or to Home if the page was opened from a link.
- **After sign-in** a person returns to the page that was asked for or was open when the session ended. After signing out
  by choice, the next person starts at Home.

Hiding a link is only a convenience. The route guards and, above all, the server check every permission.

### Adding a page

1. Add the route in `app/router.tsx`, inside the right guard.
2. Add the link in `app/navigation.ts`, with `allow` if not everybody may see it. A test fails if a page has no breadcrumb.
3. Build it from `Page`, `Section` and `QueryView`.
4. Add its address to `e2e/layout.spec.ts`. It is then checked at six widths, in both themes, for accessibility.

## Screens

| Area | Addresses |
| --- | --- |
| Entry | Launch screen, `/welcome`, `/login` (with "Forgot password"), `/register`, `/mp-register`, `/regional-minister-register`, `/cabinet-minister-register`, `/local-assembly-register`, `/reset-password`, `/onboarding` |
| Home | `/` |
| Issues | `/issues`, `/issues/:id`, `/report`, `/map` |
| Community | `/community`, `/forums`, `/forums/:id` |
| Civic Hub | `/civic` (progress, learn, challenges, leaderboard), `/civic/learn/:id` |
| Services | `/services` (my requests, issue status, services) |
| Data | `/open-data`, `/analytics` |
| Administration | `/admin`, `/admin/users`, `/admin/verifications`, `/admin/requests`, `/admin/audit` |
| Account | `/profile`, `/notifications` |
| Settings | `/settings` (general), `/settings/account`, `/settings/appearance`, `/settings/notifications`, `/settings/security`, `/privacy`, `/verification`, `/activity`, `/settings/about` |
| Information | `/help`, `/terms`, `/privacy-policy` |
| States | Page not found, no access, session ended, service not available, could not be loaded, unexpected error |

New are the welcome page, the introduction after registration, and the division of the settings. All other addresses are
unchanged.

## Small screens

Checked at 320, 375, 768, 1024, 1440 and 1920 pixels. Nothing is wider than the screen.

- Sidebar from 1024 pixels; bottom bar and drawer below.
- Tables become lists of cards below 768 pixels.
- The settings list moves from beside the page to a row above it.
- Sign-in pages have two halves from 1024 pixels and one column below.

## Accessibility

Target: WCAG 2.2, level AA.

- Contrast of at least 4.5:1 for text and 3:1 for controls, in both themes.
- Everything works with the keyboard. The first Tab shows "Skip to content".
- Opening a page moves the focus to its title. Closing a dialog moves it back.
- Errors stand beside their field and are read out.
- Charts can be opened as a table.

Automatic checks find only a part of all problems. A test with a screen reader and with people who use one is still open.

## Assumptions

- **Theme, density and sidebar belong to the device**, not to the account. They are kept in the browser
  (`civiclens.display`); the server has no field for them.
- **The introduction is shown after registration only**, in the browser where the registration took place. It can be opened
  again in Settings, General.
- **Functions the server does not have were not drawn**: two-factor sign-in, confirming an e-mail address, choosing a
  notification type, actions on several table rows at once, sorting by a table column.
- **Logo, name and tagline are unchanged.** The coat of arms always stands on white.
