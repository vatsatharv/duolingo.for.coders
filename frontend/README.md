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
