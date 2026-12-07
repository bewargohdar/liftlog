import { Clock, Flag, X } from 'lucide-react';
import { useMemo } from 'react';
import { useI18n } from '../hooks/useI18n';
import { useNow } from '../hooks/useNow';
import { useStore } from '../hooks/useStore';
import type { ExerciseLog } from '../types';
import { primeAudio } from '../utils/alert';
import { fmtClock } from '../utils/format';
import { completedSets, evaluate, exerciseHistory } from '../utils/progression';
import { finishSession, rangeFor } from '../utils/session';
import { ExerciseCard } from './ExerciseCard';

export function ActiveWorkout({ onFinished }: { onFinished: (sessionId: string) => void }) {
  const { data, update } = useStore();
  const { t, dayName, exName } = useI18n();
  const active = data.active!;
  const now = useNow(1000);

  // History doesn't change while a workout is running, so targets stay stable.
  const context = useMemo(
    () =>
      active.exercises.map((log) => {
        const history = exerciseHistory(data.sessions, log.exerciseId);
        return { previous: history[0], suggestion: evaluate(history, rangeFor(data.program, log)) };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [active.id, active.exercises.length, data.sessions, data.program],
  );

  const setLog = (i: number, log: ExerciseLog) =>
    update((d) => (d.active ? { ...d, active: { ...d.active, exercises: d.active.exercises.map((l, j) => (j === i ? log : l)) } } : d));

  const startRest = (log: ExerciseLog) => {
    primeAudio();
    if (log.restSec <= 0) return;
    update((d) => (d.active ? { ...d, active: { ...d.active, rest: { endAt: Date.now() + log.restSec * 1000, total: log.restSec, label: exName(log) } } } : d));
  };

  const doneCount = active.exercises.reduce((n, l) => n + completedSets(l.sets).length, 0);
  const totalCount = active.exercises.reduce((n, l) => n + l.sets.length, 0);

  const discard = () => {
    if (window.confirm(t('confirmDiscard'))) update((d) => ({ ...d, active: null }));
  };

  const finish = () => {
    if (doneCount === 0) {
      if (window.confirm(t('confirmEmpty'))) update((d) => ({ ...d, active: null }));
      return;
    }
    const result = finishSession(data);
    update(() => result.data);
    if (result.sessionId) onFinished(result.sessionId);
    window.scrollTo(0, 0);
  };

  return (
    <div>
      <header className="sticky top-0 z-20 border-b border-zinc-800 bg-zinc-950/95 px-3 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))] backdrop-blur">
        <div className="flex items-center gap-2">
          <button type="button" onClick={discard} aria-label={t('discard')} className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-zinc-700 text-zinc-400 active:bg-zinc-800">
            <X size={22} />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-bold leading-tight">{dayName(active)}</h1>
            <p className="flex items-center gap-1.5 text-sm text-zinc-400">
              <Clock size={14} />
              <bdi dir="ltr" className="tnum">{fmtClock((now - active.startedAt) / 1000)}</bdi>
              <span>·</span>
              <bdi dir="ltr" className="tnum">{doneCount}/{totalCount}</bdi>
            </p>
          </div>
          <button type="button" onClick={finish} className="flex h-11 shrink-0 items-center gap-1.5 rounded-lg bg-lime-400 px-4 text-base font-bold text-zinc-950 active:bg-lime-300">
            <Flag size={18} /> {t('finish')}
          </button>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-zinc-400">± {t('step')}</span>
          <div className="flex rounded-lg border border-zinc-700 p-0.5" role="group" aria-label={t('weightStep')}>
            {([1.25, 2.5] as const).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={data.settings.weightStep === s}
                onClick={() => update((d) => ({ ...d, settings: { ...d.settings, weightStep: s } }))}
                className={`h-9 rounded-md px-3 text-sm font-bold ${data.settings.weightStep === s ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-300'}`}
              >
                <bdi dir="ltr">{s} kg</bdi>
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="space-y-3 p-3 pb-28">
        {active.exercises.map((log, i) => (
          <ExerciseCard
            key={`${log.exerciseId}-${i}`}
            log={log}
            previous={context[i]?.previous}
            suggestion={context[i]?.suggestion ?? { kind: 'first' }}
            step={data.settings.weightStep}
            onChange={(l) => setLog(i, l)}
            onSetDone={() => startRest(log)}
          />
        ))}
        <button type="button" onClick={finish} className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-lime-400 text-lg font-bold text-zinc-950 active:bg-lime-300">
          <Flag size={20} /> {t('finishWorkout')}
        </button>
      </main>
    </div>
  );
}
