# LiftLog

Minimalist, offline-first workout tracker built around **Double Progression**.
React + TypeScript + Vite, Tailwind CSS v4, Lucide icons, Recharts. English (LTR) and Kurdish Sorani (RTL).

**Live app:** https://bewargohdar.github.io/liftlog/ — open it on your phone and choose "Add to Home Screen".

<p align="center">
  <img src="docs/home.jpg" alt="Pick today's workout" width="250" />
  <img src="docs/workout.jpg" alt="Logging a workout with last session's numbers, the next target and the rest timer" width="250" />
  <img src="docs/progress.jpg" alt="Personal records and progress charts" width="250" />
</p>

## Run

```bash
npm install
npm run dev      # development
npm run build    # type-check + production build into dist/
npm run preview  # serve the production build (service worker / offline works here)
npm test         # unit tests
npm run deploy   # build and publish to GitHub Pages
```

Deploy `dist/` to any static host served over HTTPS, open it on your phone and use "Add to Home Screen".
After the first visit the app loads with no network at all.

## Progression rules (`src/utils/progression.ts`)

| Last session(s)                                                        | Next-session target                                  |
| ---------------------------------------------------------------------- | ---------------------------------------------------- |
| Every prescribed set done at the working weight with reps ≥ `maxReps`  | Add `weightIncrement`, aim for `minReps`             |
| Anything else                                                          | Keep the weight, beat last session's reps            |
| A set below `minReps` in each of the two most recent sessions          | Deload ~10% (rounded to a 2.5 kg / 1.25 kg step)     |

- The working weight is the heaviest weight among ticked-off sets; lighter sets don't count towards "all sets at max".
- 0 kg is treated as bodyweight (Pull-Up, Hanging Knee Raise). Plank counts seconds and has no weight increment.
- Volume = Σ weight × reps over ticked-off sets (timed holds and bodyweight sets add 0).
- Training weeks = calendar weeks with at least one workout since the current block started; a deload reminder appears from week 8.

## Structure

```
src/
  components/   screens and UI pieces (ActiveWorkout, ExerciseCard, RestTimer, HistoryTab, ProgressTab, SettingsTab, ProgramEditor…)
  data/         defaultProgram.ts (4-day Upper/Lower split), i18n.ts (en + ku strings)
  hooks/        useStore (localStorage-backed state), useI18n, useNow
  types/        data model
  utils/        progression.ts (+ tests), session.ts, format.ts, storage.ts, alert.ts
vite.config.ts  includes a small plugin that emits the precaching service worker
```

All data lives in `localStorage` under `liftlog:v1`. Settings → Backup exports/imports it as JSON.
