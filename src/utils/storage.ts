import { defaultProgram, seedKurdishNames } from '../data/defaultProgram';
import type { AppData, Settings } from '../types';

const KEY = 'liftlog:v1';

const defaultSettings = (): Settings => ({
  lang: 'en',
  sound: true,
  vibrate: true,
  weightStep: 2.5,
  blockStart: 0,
});

export const defaultData = (): AppData => ({
  version: 1,
  program: defaultProgram(),
  sessions: [],
  active: null,
  settings: defaultSettings(),
});

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Validates the shape of stored / imported data. Returns null if it is not a LiftLog backup. */
export function parseData(raw: unknown): AppData | null {
  if (!isObj(raw) || raw.version !== 1 || !Array.isArray(raw.program) || !Array.isArray(raw.sessions)) return null;
  const daysOk = raw.program.every(
    (d) =>
      isObj(d) && typeof d.id === 'string' && typeof d.name === 'string' && Array.isArray(d.exercises) &&
      d.exercises.every((e) => isObj(e) && typeof e.id === 'string' && typeof e.name === 'string' && typeof e.sets === 'number' && typeof e.minReps === 'number' && typeof e.maxReps === 'number'),
  );
  const sessionsOk = raw.sessions.every(
    (s) =>
      isObj(s) && typeof s.id === 'string' && typeof s.startedAt === 'number' && typeof s.endedAt === 'number' && Array.isArray(s.exercises) &&
      s.exercises.every((l) => isObj(l) && typeof l.exerciseId === 'string' && Array.isArray(l.sets)),
  );
  if (!daysOk || !sessionsOk) return null;
  // Fill anything a hand-edited or older backup may be missing, so targets never become NaN.
  const num = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
  for (const d of raw.program as Record<string, unknown>[]) {
    for (const e of d.exercises as Record<string, unknown>[]) {
      // Built-in exercises saved before Kurdish names existed get theirs, unless renamed.
      const seed = seedKurdishNames.get(e.id as string);
      if (seed && e.nameKu === undefined && e.name === seed.name) e.nameKu = seed.nameKu;
      e.unit = e.unit === 'sec' ? 'sec' : 'reps';
      e.restSec = num(e.restSec, 60);
      e.increment = num(e.increment, 2.5);
    }
  }
  for (const s of raw.sessions as Record<string, unknown>[]) {
    s.dayId = typeof s.dayId === 'string' ? s.dayId : '';
    s.dayName = typeof s.dayName === 'string' ? s.dayName : '';
    for (const l of s.exercises as Record<string, unknown>[]) {
      l.name = typeof l.name === 'string' ? l.name : '';
      l.note = typeof l.note === 'string' ? l.note : '';
      l.unit = l.unit === 'sec' ? 'sec' : 'reps';
      l.minReps = num(l.minReps, 8);
      l.maxReps = num(l.maxReps, 10);
      l.increment = num(l.increment, 2.5);
      l.restSec = num(l.restSec, 60);
      l.sets = (l.sets as unknown[]).filter(isObj).map((x) => ({ weight: typeof x.weight === 'number' ? x.weight : null, reps: typeof x.reps === 'number' ? x.reps : null, done: x.done === true }));
      l.targetSets = num(l.targetSets, (l.sets as unknown[]).length);
    }
  }
  const settings = { ...defaultSettings(), ...(isObj(raw.settings) ? raw.settings : {}) } as Settings;
  if (settings.lang !== 'en' && settings.lang !== 'ku') settings.lang = 'en';
  if (settings.weightStep !== 1.25 && settings.weightStep !== 2.5) settings.weightStep = 2.5;
  const active = isObj(raw.active) && Array.isArray(raw.active.exercises) ? (raw.active as unknown as AppData['active']) : null;
  return { version: 1, program: raw.program as AppData['program'], sessions: raw.sessions as AppData['sessions'], active, settings };
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = parseData(JSON.parse(raw));
      if (parsed) return parsed;
    }
  } catch {
    /* corrupted or unavailable storage: fall through to defaults */
  }
  return defaultData();
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* storage full or blocked: keep running in memory */
  }
}

/** The backup file's contents (an in-progress workout is not included). */
export const serialize = (data: AppData) => JSON.stringify({ ...data, active: null }, null, 2);

export function exportJson(data: AppData): void {
  const blob = new Blob([serialize(data)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `liftlog-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
