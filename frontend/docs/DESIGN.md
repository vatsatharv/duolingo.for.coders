# Redcap design handoff

Look and feel: calm, plain and professional. A soft sage green on light backgrounds, with a matching dark mode.
No illustrations, characters, points or animations beyond a small loading spinner.

## Colour tokens (`src/index.css`)

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | #F5F7F2 | #1A221C | Page background |
| `--card` | #FFFFFF | #222C24 | Cards, inputs, sidebar |
| `--surface` | #EAF0E6 | #344236 | Hover, active nav, highlight blocks |
| `--primary` | #52745C | #7BA585 | Buttons, links, progress, icons |
| `--on-primary` | #FFFFFF | #10180F | Text on primary |
| `--text` | #26382C | #E8EEE8 | Body text |
| `--muted` | #69766B | #B2BFB2 | Secondary text |
| `--border` | #E1E6DE | #3B473C | Lines and outlines |
| `--success` | #3E7950 | #91C99B | Solved, done |
| `--error` | #B84F4F | #F09A91 | Errors, not solved |
| `--radius` | 12px | | Cards (buttons and inputs use 8px) |

Theme: follows the computer setting on first visit, then remembers the choice (`redcap-theme`).
An inline script in `index.html` applies it before the page paints, so dark mode never flashes light.

## Type and spacing

- Font: Inter 400/500/600, falling back to Segoe UI and system fonts. Code uses Consolas / Courier New.
- Page title (`h1`) 1.6rem / 600. Card title (`h3`) 1.05rem / 600. Body 1rem. Small text 0.875rem.
- Spacing steps: 8, 12, 16, 24, 40 px. Cards have 20px padding.
- Page width: 1200px max, 24px side padding (16px on mobile).

## Layout

- Header: brand, theme toggle, notifications, profile menu.
- Sidebar (240px) beside the content on laptops. Below 800px it becomes a scrolling row of links.
- Grids: `grid-2`, `grid-3`, `grid-4`, `grid-auto`. They drop to 2 columns at 900px and 1 column at 800px.
- Practice screen: question list (260px) and workspace; stacks on screens under 900px.

## Components

| Component | File | Notes |
| --- | --- | --- |
| Button, LinkButton | `components/ui.tsx` | Variants: primary, secondary, danger. `small`, `loading` |
| Badge, DifficultyBadge | `components/ui.tsx` | Tones: neutral, success, error, muted |
| Field | `components/ui.tsx` | Label, input, hint and error message linked with ARIA |
| Spinner, PageLoading | `components/ui.tsx` | Loading |
| EmptyState, ErrorMessage | `components/ui.tsx` | Empty and error blocks, with a Try again action |
| Modal, ConfirmDialog | `components/Modal.tsx` | Closes with Esc, a click outside or the Close button; focus moves into the dialog (it is not trapped inside) |
| Toast (`useToast`) | `components/Toast.tsx` | Short messages, announced to screen readers |
| Breadcrumbs | `components/Breadcrumbs.tsx` | Language > Topic > Lesson |
| CodeEditor | `components/CodeEditor.tsx` | Monaco, with a plain text box if it cannot load |
| TestResults | `components/TestResults.tsx` | Per-test pass/fail; hidden tests show only the result |
| Preview | `components/Preview.tsx` | Sandboxed live preview for HTML and CSS questions |
| QuizPanel | `components/QuizPanel.tsx` | Multiple-choice questions |
| ProgressBar, PerformanceChart, WeeklyActivity | `components/` | Simple bars, no chart library |

## States every screen handles

| State | How it looks |
| --- | --- |
| Loading | Spinner with "Loading..." (`PageLoading`); lazy pages show it while they download |
| Empty | Short message and a next step (`EmptyState`) |
| Error | Plain message and a "Try again" button (`ErrorMessage`); crashes are caught by `ErrorBoundary` |
| Success | Toast, or a green result card |
| Not found | 404 page; unknown lessons and languages show their own message |

## Routes

| Path | Screen | Access |
| --- | --- | --- |
| `/` | Landing | Public |
| `/login`, `/register`, `/forgot-password` | Account screens | Public |
| `/dashboard` | Dashboard | Signed in |
| `/learning-path`, `/learning-path/:languageId` | Language catalog and topic roadmap | Signed in |
| `/learn/:languageId/:topicId/:lessonIndex` | Lesson | Signed in |
| `/practice?language=&topic=&difficulty=&question=` | Practice workspace (links can be shared) | Signed in |
| `/performance`, `/things-to-work-on`, `/profile` | Progress and settings | Signed in |
| `/quests`, `/leaderboard` | Optional; only when `features.gamification` is on | Signed in |
| `*` | 404 | Public |

Signed-out visitors who open a signed-in page go to `/login` and return to that page afterwards.

## Accessibility

- One `h1` per page, descriptive page titles, and a "Skip to content" link.
- Visible focus outlines; every icon-only button has a label.
- Form errors are linked to their fields; results and toasts are announced.
- The palette is unchanged from the original design. Contrast was not re-measured, so check any new colour in both themes.
- The editor reads "Code editor"; Ctrl/Cmd+Enter submits.

## Backend handoff

See "Connecting the backend" in `README.md`. Shapes the UI expects are in `src/types.ts`:
`Session`, `RegisterInput`, `SubmitResult` (status, per-test results, console output, time) and `LeaderboardRow`.
Hidden test cases must never be sent to the browser; the UI only needs a name and pass/fail for them.
