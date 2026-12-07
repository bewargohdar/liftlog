import type { ActiveSession, AppData, Exercise, ExerciseLog, Session, WorkoutDay } from '../types';
import { uid } from './format';
import { completedSets, evaluate, exerciseHistory, suggestedWeight, type RangeConfig } from './progression';

export function newLog(ex: Exercise, sessions: Session[]): ExerciseLog {
  const weight = suggestedWeight(evaluate(exerciseHistory(sessions, ex.id), ex));
  return {
    exerciseId: ex.id,
    name: ex.name,
    ...(ex.nameKu ? { nameKu: ex.nameKu } : {}),
    unit: ex.unit,
    ...(ex.perSide ? { perSide: true } : {}),
    minReps: ex.minReps,
    maxReps: ex.maxReps,
    increment: ex.increment,
    restSec: ex.restSec,
    targetSets: ex.sets,
    note: '',
    sets: Array.from({ length: ex.sets }, () => ({ weight, reps: null, done: false })),
  };
}

/** Starts a workout with next-session target weights pre-filled. */
export function startSession(data: AppData, day: WorkoutDay): AppData {
  const active: ActiveSession = {
    id: uid(),
    dayId: day.id,
    dayName: day.name,
    ...(day.nameKu ? { dayNameKu: day.nameKu } : {}),
    startedAt: Date.now(),
    exercises: day.exercises.map((ex) => newLog(ex, data.sessions)),
    rest: null,
  };
  return { ...data, active };
}

/** Saves the active workout (completed sets only). Returns the saved session id, or null if nothing was done. */
export function finishSession(data: AppData): { data: AppData; sessionId: string | null } {
  const a = data.active;
  if (!a) return { data, sessionId: null };
  const exercises = a.exercises
    .map((l) => ({ ...l, note: l.note.trim(), sets: completedSets(l.sets) }))
    .filter((l) => l.sets.length > 0);
  if (exercises.length === 0) return { data: { ...data, active: null }, sessionId: null };
  const { rest: _rest, ...base } = a;
  const session: Session = { ...base, endedAt: Date.now(), exercises };
  return { data: { ...data, active: null, sessions: [...data.sessions, session] }, sessionId: session.id };
}

/** Current rep range for an exercise: the program's if it still exists, else the logged snapshot. */
export function rangeFor(program: WorkoutDay[], log: ExerciseLog): RangeConfig {
  for (const d of program) {
    const ex = d.exercises.find((e) => e.id === log.exerciseId);
    if (ex) return ex;
  }
  return { sets: log.targetSets, minReps: log.minReps, maxReps: log.maxReps, increment: log.increment };
}

/** The day after the most recently trained one, in program order. */
export function nextDayId(data: AppData): string | null {
  if (data.program.length === 0) return null;
  const last = [...data.sessions].sort((a, b) => b.startedAt - a.startedAt).find((s) => data.program.some((d) => d.id === s.dayId));
  if (!last) return data.program[0].id;
  const i = data.program.findIndex((d) => d.id === last.dayId);
  return data.program[(i + 1) % data.program.length].id;
}
