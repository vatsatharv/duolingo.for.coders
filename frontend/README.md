# Duolingo for Coders

A simple, professional programming-learning platform. React + TypeScript + Vite.
No characters or game elements: just lessons, practice and clear progress.

## Run it

    npm install
    npm run dev

Open the address shown in the terminal (usually http://localhost:5173).
The app works without a backend: it uses built-in mock data saved in your browser.

First time: click **Create account** (any name and a valid email), then log in.
The mock checks only that the email is registered, so any password works until the real backend exists.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the site while you work |
| `npm run build` | Type-check and create the production build |
| `npm run preview` | Preview the production build |
| `npm test` | Run the tests once |
| `npm run test:watch` | Re-run tests as you edit |
| `npm run format` | Tidy the code with Prettier |

## Folder guide

    src/
      main.tsx, App.tsx     Entry point, routes, light/dark theme
      types.ts              Shared TypeScript types
      config.ts             App name and feature switches
      data.ts               Languages, topics, questions, sample data
      content.ts            Written lesson text (Python intro and variables so far)
      utils.ts              Progress maths, lesson helpers, mock answer checking, validation
      api.ts                The ONE place that talks to the backend (mock or real)
      auth.tsx              Login state (AuthProvider, useAuth)
      hooks.ts              useStored, useProfile, useSubmissions, usePageTitle
      index.css, App.css    Colour variables, reset, layout and component styles
      pages/                One file per screen
      components/           Reusable pieces (Layout, Header, Sidebar, CodeEditor, ui.tsx ...)
    docs/DESIGN.md          Design handoff: colours, components, states, routes, API list
    .env.example            Copy to .env to point at the backend

## Screens

Public: Landing (`/`), Log in, Create account, Forgot password, 404.
Signed in: Dashboard, Learning path, Lesson, Practice, Performance, Things to work on, Profile.

XP, streaks, quests and leaderboards are written but switched off. Turn them on with
`features.gamification` in `src/config.ts` if the team decides to include them.

## Connecting the backend

1. Copy `.env.example` to `.env` and set `VITE_API_URL=http://localhost:4000/api`.
2. Every function in `src/api.ts` then calls the real endpoint instead of the mock.
3. Wired endpoints: `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/forgot-password`,
   `/lessons/:id/complete`, `/submissions`, `/leaderboards/:scope`.
4. Still local until the backend provides them: the language/topic catalog, lesson text, questions,
   progress, profile and submission history (all read through `src/data.ts` and `useStored`).
   Replace those one at a time, using the endpoints in the project document.
5. A `401` answer logs the student out and shows "Your session expired".

The mock answer checks in `utils.ts` (`checkSolution`, `checkQuiz`) exist only so the screens can be designed.
The backend must decide whether code or a quiz answer is correct. Never award completion in the browser.

## Known limits

- Only 6 of 273 lessons have written text (Python: Introduction and Variables). Other lessons show a placeholder and the language example until content is added in `src/content.ts` or loaded from the backend.
- Mock accounts share one browser's saved progress (it is not stored per user).
- Tests were written but could not be run where this version was prepared. Run `npm install && npm test && npm run build` first.
