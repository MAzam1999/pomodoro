# ANSWERS

## 1. How to run

**Requirements:** Node 20+

```bash
npm install
npm run dev   # http://localhost:5173
```

Deployed URL: https://pomodoro-beige-kappa.vercel.app

---

## 2. Stack & design choices

**Why this stack:** React + TypeScript + Vite. The app is entirely state-driven — every visual decision (color, label, animation, button visibility) keys off one of four states (IDLE / FOCUS / BREAK / PAUSED). React's declarative model makes that relationship explicit: set `data-state` on the root, consume CSS custom properties everywhere else. TypeScript with strict mode catches invalid state transitions at compile time via discriminated unions. Vite gives sub-second dev starts and zero-config deployment.

**Decision 1 — Timer takes ~60% of the viewport via a progress ring (TimerDisplay.tsx).**
The ring doubles as both the time display and a progress indicator. A bare number isn't enough — after a few minutes you lose the sense of how far you are through the session. The ring makes elapsed fraction tangible at a glance without adding a separate progress bar that would clutter a single-screen layout. The ring diameter (`260px` SVG, `R=110`) is chosen so the digits fill roughly 60% of the card width on laptop — the largest single element — and scale down gracefully on 360px phones via `clamp()`.

**Decision 2 — State-driven background color (tokens.css → App.tsx `data-state`).**
Rather than swapping CSS classes per component, a single `data-state` attribute on the `.app` root drives all four palettes via CSS custom properties (`--accent`, `--bg-card`, `--bg-page`, etc.). Every component inherits from these tokens without knowing which state is active. The result: the entire screen — background, ring, buttons, inputs, log entries — shifts simultaneously in one 300ms transition. This makes the state change visceral rather than local. FOCUS is a dark-red-dominant environment ("go time"); BREAK is dark-green ("ease"); PAUSED is a desaturated tint so it reads as "same context, frozen" rather than idle.

---

## 3. Responsive & accessibility

**Responsive behavior:**
- At **360px** the card is full-width with `clamp()` padding. The timer ring is `260px` SVG but the digits scale down via `clamp(52px, 14vw, 88px)` — at 360px that's ~50px, still clearly readable. Controls stack naturally because they're `flex-wrap: wrap`. Settings inputs stay side by side (two columns, each `max-width: 140px`). The primary control and timer are visible without scrolling; the log scrolls below.
- At **1440px** the card caps at `480px` max-width and centers. The log sits below the card. Nothing stretches awkwardly — the design intentionally doesn't fill 1440px width because a Pomodoro timer is a focus tool, not a dashboard.

**Accessibility — handled:**
Keyboard navigation: `Tab` reaches every interactive element (Start/Pause/Resume/Reset/Skip, both settings inputs) in logical order. All buttons have explicit text labels or `aria-label`. Settings inputs are bound to `<label>` elements via `htmlFor`. `prefers-reduced-motion: reduce` collapses all animation/transition durations to `0.001ms` — the audio cue still fires. Color contrast: each state's `--text-primary` / `--accent` / `--btn-primary` pairing was checked to meet WCAG AA. The state label uses `aria-live="polite"` so screen readers announce FOCUS / BREAK / Paused transitions.

**Accessibility — knowingly skipped:**
Full screen-reader scripting of the countdown (announcing remaining time every second would be noisy and unhelpful). The `role="timer"` on the digits element and the `aria-live` state label give enough context. A dedicated "time remaining" announcement on completion was not added to keep the experience unobtrusive — it's in the honest-gap list.

---

## 4. AI usage

**Tool:** Claude Code (claude-opus-4-7 / claude-sonnet-4-6)

**Used for:**

1. **PRD and CLAUDE.md** — I fed Claude the full assessment brief and asked it to produce a product requirements document. The first version it returned had visual design, typography, transitions, and accessibility explicitly marked as *out of scope*. I corrected this after re-reading the assessment grading criteria ("where you'll be judged hardest is on how the timer *feels*") and asked for a full rewrite with visual feel as the primary requirement. The final PRD treats the feel section as first-class and carries a 15-item acceptance checklist aligned to the assessment rubric.

2. **Module scaffolding** — Claude generated all source files: state machine, Web Worker timer engine, localStorage persistence with day-rollover logic, Web Audio API cues, the central React hook, all UI components, and the CSS token system.

3. **Git history** — Claude produced the initial commit sequence. The first attempt landed everything in a single dump commit, which the assessment explicitly penalizes. I caught this, had Claude reset the repo and re-commit in eight logical steps (scaffold → state → timer → storage → audio → hook → UI → docs) so the history tells a readable progression story.

**Specific change I made to the AI output:**

Claude's first draft of the PAUSED state in `tokens.css` used a flat gray palette — identical in feel to IDLE. The problem: a reviewer pausing the timer mid-session would see the same neutral grey as the start screen, making it impossible to tell whether they had paused a focus session or a break session. I changed it to two distinct desaturated palettes — a muted red for `PAUSED[pausedFrom=FOCUS]` and a muted green for `PAUSED[pausedFrom=BREAK]` — so the underlying context is still visible even when frozen. This is wired through the `data-paused-from` attribute on the root element in `App.tsx`.

---

## 5. Honest gap

The audio cue is the weakest part of the submission. It uses plain sine-wave tones generated by the Web Audio API — audible and functional, but they sound like a utility alert rather than a satisfying moment. The "session done" beat the assessment asks for is mostly carried by the visual pulse animation; the sound adds little emotional weight on its own.

With another day I would replace the sine waves with a proper synthesized chime: layered oscillators at the fundamental and its harmonics (e.g. 1x, 2x, 3x frequency), shaped with an exponential attack and a long natural decay, so the tone rings out like a small bell rather than cutting off abruptly. I would also tune the two cues further apart — the FOCUS-complete cue should feel like a genuine exhale, and the BREAK-complete cue should feel like a light tap on the shoulder, not just a pitch difference on the same envelope.
