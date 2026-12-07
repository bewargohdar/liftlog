import type { Exercise, ExerciseLog, Session, SetLog } from '../types';

/**
 * Double Progression
 * ------------------
 * Work inside a rep range at a fixed weight. First progress reps; once every
 * prescribed set hits the top of the range, add weight and restart at the
 * bottom of the range.
 *
 * Rules implemented here:
 *  - Working weight   = heaviest weight among completed sets of a session.
 *  - Progress up      = at least `sets` completed sets, all at the working
 *                       weight, all with reps >= maxReps.
 *  - Hold & push reps = anything else.
 *  - Deload           = some completed set below minReps in each of the two
 *                       most recent sessions -> drop ~10%.
 */

export type Suggestion =
  /** No history yet. */
  | { kind: 'first' }
  /** All sets hit maxReps: add weight, restart at minReps. */
  | { kind: 'increase'; from: number; weight: number; reps: number }
  /** All sets hit maxReps but the exercise has no weight increment (e.g. plank). */
  | { kind: 'harder'; weight: number }
  /** Keep the weight and beat last session's reps. */
  | { kind: 'hold'; weight: number }
  /** Missed minReps twice in a row: drop ~10%. */
  | { kind: 'deload'; from: number; weight: number };

export type RangeConfig = Pick<Exercise, 'sets' | 'minReps' | 'maxReps' | 'increment'>;

/** Avoid floating point drift from 1.25 kg steps. */
export const roundKg = (n: number) => Math.round(n * 100) / 100;

export const roundToStep = (n: number, step: number) => roundKg(Math.round(n / step) * step);

export const completedSets = (sets: SetLog[]) => sets.filter((s) => s.done && s.reps != null);

export function workingWeight(sets: SetLog[]): number {
  return completedSets(sets).reduce((max, s) => Math.max(max, s.weight ?? 0), 0);
}

export function hitAllMax(log: Pick<ExerciseLog, 'sets'>, cfg: RangeConfig): boolean {
  const done = completedSets(log.sets);
  const w = workingWeight(log.sets);
  return done.length >= cfg.sets && done.every((s) => (s.weight ?? 0) === w && (s.reps ?? 0) >= cfg.maxReps);
}

export function missedMin(log: Pick<ExerciseLog, 'sets'>, cfg: RangeConfig): boolean {
  return completedSets(log.sets).some((s) => (s.reps ?? 0) < cfg.minReps);
}

export function deloadWeight(weight: number, increment: number): number {
  const step = increment > 0 && increment < 2.5 ? 1.25 : 2.5;
  let w = roundToStep(weight * 0.9, step);
  if (w >= weight) w = roundKg(weight - step);
  return Math.max(0, w);
}

/**
 * @param history Logs of one exercise, most recent first.
 * @param cfg     The exercise's current rep range / increment.
 */
export function evaluate(history: Pick<ExerciseLog, 'sets'>[], cfg: RangeConfig): Suggestion {
  const logs = history.filter((l) => completedSets(l.sets).length > 0);
  const last = logs[0];
  if (!last) return { kind: 'first' };
  const weight = workingWeight(last.sets);

  if (hitAllMax(last, cfg)) {
    if (cfg.increment <= 0) return { kind: 'harder', weight };
    return { kind: 'increase', from: weight, weight: roundKg(weight + cfg.increment), reps: cfg.minReps };
  }

  const prev = logs[1];
  if (weight > 0 && prev && missedMin(last, cfg) && missedMin(prev, cfg)) {
    return { kind: 'deload', from: weight, weight: deloadWeight(weight, cfg.increment) };
  }
  return { kind: 'hold', weight };
}

/** Weight to pre-fill for the next session, or null when there is nothing to go on. */
export function suggestedWeight(s: Suggestion): number | null {
  return s.kind === 'first' ? null : s.weight;
}

/** All logs of an exercise, most recent first. */
export function exerciseHistory(sessions: Session[], exerciseId: string): ExerciseLog[] {
  const out: { at: number; log: ExerciseLog }[] = [];
  for (const s of sessions) {
    for (const l of s.exercises) {
      if (l.exerciseId === exerciseId && completedSets(l.sets).length > 0) out.push({ at: s.startedAt, log: l });
    }
  }
  return out.sort((a, b) => b.at - a.at).map((o) => o.log);
}
