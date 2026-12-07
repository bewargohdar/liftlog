import { CircleCheck } from 'lucide-react';
import { useEffect } from 'react';
import { useI18n } from '../hooks/useI18n';
import { useStore } from '../hooks/useStore';
import { durationMin, fmtInt, sessionSetCount, sessionVolume } from '../utils/format';
import { evaluate, exerciseHistory } from '../utils/progression';
import { rangeFor } from '../utils/session';
import { SuggestionBadge } from './SuggestionBadge';

export function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-3 text-center">
      <div className="tnum text-xl font-black text-zinc-50"><bdi>{value}</bdi></div>
      <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{label}</div>
    </div>
  );
}

/** Shown right after saving: the double-progression targets for next time. */
export function SessionSummary({ sessionId, onClose }: { sessionId: string; onClose: () => void }) {
  const { data } = useStore();
  const { t, dayName, exName } = useI18n();
  const session = data.sessions.find((s) => s.id === sessionId);

  useEffect(() => {
    if (!session) onClose();
  }, [session, onClose]);
  if (!session) return null;

  return (
    <div className="p-3 pt-[calc(1.25rem+env(safe-area-inset-top))]">
      <header className="mb-4 flex items-center gap-3 px-1">
        <CircleCheck size={36} className="shrink-0 text-lime-400" />
        <div>
          <h1 className="text-2xl font-black">{t('saved')}</h1>
          <p className="text-zinc-400">{dayName(session)}</p>
        </div>
      </header>

      <div className="mb-5 grid grid-cols-3 gap-2">
        <Stat label={t('duration')} value={t('minutes', { n: durationMin(session) })} />
        <Stat label={t('volume')} value={`${fmtInt(sessionVolume(session))} kg`} />
        <Stat label={t('sets')} value={String(sessionSetCount(session))} />
      </div>

      <h2 className="mb-2 px-1 text-sm font-bold uppercase tracking-wide text-zinc-400">{t('nextTargets')}</h2>
      <div className="space-y-2.5">
        {session.exercises.map((log) => {
          const cfg = rangeFor(data.program, log);
          return (
            <div key={log.exerciseId} className="rounded-xl border border-zinc-800 bg-zinc-900 p-2.5">
              <div className="mb-1.5 px-0.5 font-bold" dir="auto">{exName(log)}</div>
              <SuggestionBadge suggestion={evaluate(exerciseHistory(data.sessions, log.exerciseId), cfg)} minReps={cfg.minReps} maxReps={cfg.maxReps} unit={log.unit} />
            </div>
          );
        })}
      </div>

      <button type="button" onClick={onClose} className="mt-5 h-14 w-full rounded-xl bg-lime-400 text-lg font-bold text-zinc-950 active:bg-lime-300">
        {t('close')}
      </button>
    </div>
  );
}
