import { Check, Minus, Plus, StickyNote } from 'lucide-react';
import { useState } from 'react';
import { useI18n } from '../hooks/useI18n';
import type { ExerciseLog, SetLog } from '../types';
import { fmtSet } from '../utils/format';
import { roundKg, type Suggestion } from '../utils/progression';
import { NumInput } from './NumInput';
import { SuggestionBadge } from './SuggestionBadge';

interface Props {
  log: ExerciseLog;
  /** Last session's log of this exercise, if any. */
  previous: ExerciseLog | undefined;
  suggestion: Suggestion;
  step: number;
  onChange: (log: ExerciseLog) => void;
  /** Called when a set is ticked off (starts the rest timer). */
  onSetDone: () => void;
}

const GRID = 'grid grid-cols-[1.25rem_minmax(0,1fr)_7.75rem_3.5rem_3rem] items-center gap-1.5';

export function ExerciseCard({ log, previous, suggestion, step, onChange, onSetDone }: Props) {
  const { t, exName } = useI18n();
  const [noteOpen, setNoteOpen] = useState(log.note !== '');
  const [invalidRow, setInvalidRow] = useState<number | null>(null);

  const setRow = (i: number, patch: Partial<SetLog>) => onChange({ ...log, sets: log.sets.map((s, j) => (j === i ? { ...s, ...patch } : s)) });

  const toggleDone = (i: number) => {
    const s = log.sets[i];
    if (s.done) return setRow(i, { done: false });
    if (s.reps == null) return setInvalidRow(i);
    setInvalidRow(null);
    // Carry the weight down to later sets that are still blank.
    const weight = s.weight ?? 0;
    onChange({ ...log, sets: log.sets.map((x, j) => (j === i ? { ...x, done: true, weight } : j > i && !x.done && x.weight == null ? { ...x, weight } : x)) });
    onSetDone();
  };

  const bump = (i: number, dir: 1 | -1) => {
    const base = log.sets[i].weight ?? log.sets[i - 1]?.weight ?? previous?.sets[i]?.weight ?? 0;
    setRow(i, { weight: Math.max(0, roundKg(base + dir * step)) });
  };

  const addSet = () => {
    const last = log.sets[log.sets.length - 1];
    onChange({ ...log, sets: [...log.sets, { weight: last?.weight ?? null, reps: null, done: false }] });
  };

  const allDone = log.sets.length > 0 && log.sets.every((s) => s.done);
  const range = `${log.targetSets} × ${log.minReps}–${log.maxReps}${log.unit === 'sec' ? 's' : ''}`;

  return (
    <section className={`rounded-2xl border bg-zinc-900 p-2.5 ${allDone ? 'border-lime-400/40' : 'border-zinc-800'}`}>
      <header className="mb-2 flex items-start justify-between gap-2 px-0.5">
        <div className="min-w-0">
          <h3 className="text-lg font-bold leading-tight text-zinc-50" dir="auto">{exName(log)}</h3>
          <p className="mt-0.5 text-sm text-zinc-400">
            <bdi dir="ltr" className="tnum font-semibold text-zinc-300">{range}</bdi>
            {log.perSide && <> · {t('perSide')}</>} · {t('restShort', { n: log.restSec })}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setNoteOpen((o) => !o)}
          aria-label={t('note')}
          aria-expanded={noteOpen}
          className={`flex size-11 shrink-0 items-center justify-center rounded-lg border ${log.note ? 'border-lime-400/50 text-lime-300' : 'border-zinc-700 text-zinc-400'} active:bg-zinc-800`}
        >
          <StickyNote size={20} />
        </button>
      </header>

      <div className="mb-2.5">
        <SuggestionBadge suggestion={suggestion} minReps={log.minReps} maxReps={log.maxReps} unit={log.unit} />
      </div>

      <div className={`${GRID} px-0.5 pb-1 text-center text-[11px] font-semibold uppercase tracking-wide text-zinc-500`}>
        <span>#</span>
        <span>{t('previous')}</span>
        <span>{t('weightKg')}</span>
        <span>{t(log.unit === 'sec' ? 'seconds' : 'reps')}</span>
        <span>{t('done')}</span>
      </div>

      <div className="space-y-1.5">
        {log.sets.map((s, i) => {
          const prev = previous?.sets[i];
          return (
            <div key={i} className={`${GRID} rounded-xl p-0.5 ${s.done ? 'bg-lime-400/10' : ''}`} data-set-row>
              <span className="tnum text-center text-base font-bold text-zinc-400">{i + 1}</span>

              {prev ? (
                <button
                  type="button"
                  onClick={() => setRow(i, { weight: prev.weight ?? 0, reps: prev.reps })}
                  disabled={s.done}
                  aria-label={`${t('usePrevious')}: ${fmtSet(prev.weight, prev.reps, log.unit)}`}
                  className="flex h-12 items-center justify-center rounded-lg px-0.5 text-center text-[13px] font-semibold leading-tight text-zinc-300 active:bg-zinc-800"
                >
                  <bdi dir="ltr" className="tnum">{fmtSet(prev.weight, prev.reps, log.unit)}</bdi>
                </button>
              ) : (
                <span className="text-center text-zinc-600">—</span>
              )}

              <div className="flex items-center" dir="ltr">
                <button type="button" onClick={() => bump(i, -1)} disabled={s.done} aria-label={t('decrease')} className="flex h-12 w-8 shrink-0 items-center justify-center rounded-s-lg border border-e-0 border-zinc-700 bg-zinc-800 text-zinc-200 active:bg-zinc-700 disabled:opacity-40">
                  <Minus size={18} strokeWidth={3} />
                </button>
                <NumInput
                  decimal
                  value={s.weight}
                  onChange={(weight) => setRow(i, { weight, done: false })}
                  label={`${t('weightKg')} — ${t('set')} ${i + 1}`}
                  placeholder={prev?.weight ? String(prev.weight) : 'BW'}
                  className="!rounded-none"
                />
                <button type="button" onClick={() => bump(i, 1)} disabled={s.done} aria-label={t('increase')} className="flex h-12 w-8 shrink-0 items-center justify-center rounded-e-lg border border-s-0 border-zinc-700 bg-zinc-800 text-zinc-200 active:bg-zinc-700 disabled:opacity-40">
                  <Plus size={18} strokeWidth={3} />
                </button>
              </div>

              <NumInput
                value={s.reps}
                onChange={(reps) => {
                  if (reps != null) setInvalidRow(null);
                  setRow(i, { reps, done: false });
                }}
                label={`${t(log.unit === 'sec' ? 'seconds' : 'reps')} — ${t('set')} ${i + 1}`}
                placeholder={prev?.reps != null ? String(prev.reps) : String(log.minReps)}
                invalid={invalidRow === i}
              />

              <button
                type="button"
                onClick={() => toggleDone(i)}
                aria-pressed={s.done}
                aria-label={`${t('done')} — ${t('set')} ${i + 1}`}
                className={`flex h-12 w-full items-center justify-center rounded-lg border-2 ${s.done ? 'border-lime-400 bg-lime-400 text-zinc-950' : 'border-zinc-600 text-zinc-500 active:bg-zinc-800'}`}
              >
                <Check size={24} strokeWidth={3.5} />
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex gap-2">
        <button type="button" onClick={addSet} className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-700 text-sm font-semibold text-zinc-300 active:bg-zinc-800">
          <Plus size={16} /> {t('addSet')}
        </button>
        {log.sets.length > 1 && !log.sets[log.sets.length - 1].done && (
          <button type="button" onClick={() => onChange({ ...log, sets: log.sets.slice(0, -1) })} className="flex h-11 items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-700 px-3 text-sm font-semibold text-zinc-400 active:bg-zinc-800">
            <Minus size={16} /> {t('removeSet')}
          </button>
        )}
      </div>

      {noteOpen && (
        <textarea
          dir="auto"
          rows={2}
          value={log.note}
          onChange={(e) => onChange({ ...log, note: e.target.value })}
          placeholder={t('notePlaceholder')}
          aria-label={t('note')}
          className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 p-2.5 text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-lime-400"
        />
      )}
    </section>
  );
}
