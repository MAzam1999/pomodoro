# Pomodoro Timer

A single-screen Pomodoro timer with configurable focus/break durations, a daily session log, and accurate background-resilient timekeeping.

## Run locally

**Requirements:** Node 20+

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`.

```bash
npm run build    # production build
npm run preview  # preview production build locally
```

## Deployed

<!-- Add Vercel/Netlify URL here after deployment -->

## Stack

React 19 + TypeScript (strict) + Vite. No UI library. Web Worker tick source. Web Audio API cues. `localStorage` persistence.
