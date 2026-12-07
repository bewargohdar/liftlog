import type { ExerciseLog, Lang, Session, Unit } from '../types';
import { completedSets, roundKg } from './progression';

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/** 32.50 -> "32.5", 30 -> "30" */
export const fmtNum = (n: number) => String(roundKg(n));

export const fmtInt = (n: number) => Math.round(n).toLocaleString('en-US');

/** Parses user input; accepts Arabic-Indic / Persian digits and comma decimals. */
export function parseNum(text: string): number | null {
  const s = text
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[,٫]/g, '.')
    .replace(/[^0-9.]/g, '');
  if (s === '' || s === '.') return null;
  const n = Number.parseFloat(s);
  return Number.isFinite(n) ? n : null;
}

/** "30 kg × 9", "BW × 9", "45s". Always rendered left-to-right. */
export function fmtSet(weight: number | null, reps: number | null, unit: Unit): string {
  const r = `${reps ?? 0}${unit === 'sec' ? 's' : ''}`;
  const w = weight ?? 0;
  if (w > 0) return `${fmtNum(w)} kg × ${r}`;
  return unit === 'sec' ? r : `BW × ${r}`;
}

/** sets × reps × weight. Timed holds don't count towards volume. */
export function logVolume(log: ExerciseLog): number {
  if (log.unit !== 'reps') return 0;
  return roundKg(completedSets(log.sets).reduce((sum, s) => sum + (s.weight ?? 0) * (s.reps ?? 0), 0));
}

export const sessionVolume = (s: Pick<Session, 'exercises'>) => roundKg(s.exercises.reduce((sum, l) => sum + logVolume(l), 0));

export const sessionSetCount = (s: Pick<Session, 'exercises'>) => s.exercises.reduce((n, l) => n + completedSets(l.sets).length, 0);

export const durationMin = (s: Session) => Math.max(1, Math.round((s.endedAt - s.startedAt) / 60000));

const KU_DAYS = ['یەکشەممە', 'دووشەممە', 'سێشەممە', 'چوارشەممە', 'پێنجشەممە', 'هەینی', 'شەممە'];
const KU_MONTHS = ['کانوونی دووەم', 'شوبات', 'ئازار', 'نیسان', 'ئایار', 'حوزەیران', 'تەمموز', 'ئاب', 'ئەیلوول', 'تشرینی یەکەم', 'تشرینی دووەم', 'کانوونی یەکەم'];

/** "Mon 7 Dec" / "دووشەممە، 7ی کانوونی یەکەم". Sorani is formatted by hand: browsers rarely ship that locale. */
export function fmtDate(ts: number, lang: Lang, withYear = false): string {
  const d = new Date(ts);
  if (lang === 'ku') return `${KU_DAYS[d.getDay()]}، ${d.getDate()}ی ${KU_MONTHS[d.getMonth()]}${withYear ? ` ${d.getFullYear()}` : ''}`;
  return new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' } : {}) }).format(d);
}

export const fmtShortDate = (ts: number) => {
  const d = new Date(ts);
  return `${d.getDate()}/${d.getMonth() + 1}`;
};

export function fmtClock(totalSec: number): string {
  const s = Math.max(0, Math.ceil(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return `${h > 0 ? `${h}:` : ''}${mm}:${String(s % 60).padStart(2, '0')}`;
}

/** Identifies the Monday-based calendar week a timestamp falls in. */
export function weekKey(ts: number): string {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** Number of distinct calendar weeks with at least one workout since `since`. */
export function trainingWeeks(sessions: Session[], since: number): number {
  return new Set(sessions.filter((s) => s.startedAt >= since).map((s) => weekKey(s.startedAt))).size;
}

export const DELOAD_MIN_WEEKS = 8;
export const DELOAD_MAX_WEEKS = 12;
