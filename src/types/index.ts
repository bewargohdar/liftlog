export type Lang = 'en' | 'ku';
/** What the "reps" column counts: repetitions, or seconds for timed holds (plank). */
export type Unit = 'reps' | 'sec';

export interface Exercise {
  id: string;
  name: string;
  /** Kurdish name. Dropped when the user renames the exercise. */
  nameKu?: string;
  sets: number;
  minReps: number;
  maxReps: number;
  unit: Unit;
  /** Reps are counted per leg/arm (display only). */
  perSide?: boolean;
  restSec: number;
  /** Weight added when the top of the rep range is reached on every set. 0 = no load progression. */
  increment: number;
}

export interface WorkoutDay {
  id: string;
  name: string;
  nameKu?: string;
  exercises: Exercise[];
}

export interface SetLog {
  /** kg. null or 0 = bodyweight. */
  weight: number | null;
  reps: number | null;
  done: boolean;
}

/** One exercise as performed. Snapshots the template so history survives later edits. */
export interface ExerciseLog {
  exerciseId: string;
  name: string;
  nameKu?: string;
  unit: Unit;
  perSide?: boolean;
  minReps: number;
  maxReps: number;
  increment: number;
  restSec: number;
  targetSets: number;
  note: string;
  sets: SetLog[];
}

export interface Session {
  id: string;
  dayId: string;
  dayName: string;
  dayNameKu?: string;
  startedAt: number;
  endedAt: number;
  exercises: ExerciseLog[];
}

export interface RestState {
  endAt: number;
  total: number;
  label: string;
}

export interface ActiveSession extends Omit<Session, 'endedAt'> {
  rest: RestState | null;
}

export interface Settings {
  lang: Lang;
  sound: boolean;
  vibrate: boolean;
  /** Step of the quick +/- weight buttons. */
  weightStep: 1.25 | 2.5;
  /** Start of the current training block (ms). Weeks are counted from here. */
  blockStart: number;
}

export interface AppData {
  version: 1;
  program: WorkoutDay[];
  sessions: Session[];
  active: ActiveSession | null;
  settings: Settings;
}
