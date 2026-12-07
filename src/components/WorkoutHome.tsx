import { ChevronRight, Dumbbell, TriangleAlert } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import { useStore } from '../hooks/useStore';
import { DELOAD_MIN_WEEKS, fmtDate, trainingWeeks } from '../utils/format';
import { nextDayId, startSession } from '../utils/session';

/** Pick today's workout: one tap starts the session. */
export function WorkoutHome() {
  const { data, update } = useStore();
  const { t, lang, dayName } = useI18n();
  const upNext = nextDayId(data);
  const weeks = trainingWeeks(data.sessions, data.settings.blockStart);

  const lastDone = (dayId: string) => data.sessions.filter((s) => s.dayId === dayId).reduce((max, s) => Math.max(max, s.startedAt), 0);

  return (
    <div className="p-3 pt-[calc(1rem+env(safe-area-inset-top))]">
      <header className="mb-4 px-1">
        <div className="flex items-center gap-2 text-lime-400">
          <Dumbbell size={22} strokeWidth={2.5} />
          <span className="text-sm font-black uppercase tracking-widest">{t('appName')}</span>
        </div>
        <h1 className="mt-2 text-2xl font-black">{t('pickWorkout')}</h1>
        <p className="text-sm text-zinc-400">{fmtDate(Date.now(), lang)}</p>
      </header>

      {weeks >= DELOAD_MIN_WEEKS && (
        <div className="mb-3 flex items-start gap-2 rounded-xl border border-amber-400/50 bg-amber-400/15 p-3 text-sm font-semibold text-amber-200" role="status">
          <TriangleAlert size={18} className="mt-0.5 shrink-0" />
          <span>{t('deloadBanner', { n: weeks })}</span>
        </div>
      )}

      {data.program.length === 0 && <p className="rounded-xl border border-zinc-800 p-4 text-zinc-400">{t('noDays')}</p>}

      <div className="space-y-3">
        {data.program.map((day) => {
          const next = day.id === upNext;
          const last = lastDone(day.id);
          return (
            <button
              key={day.id}
              type="button"
              onClick={() => {
                update((d) => startSession(d, day));
                window.scrollTo(0, 0);
              }}
              className={`flex min-h-24 w-full items-center gap-3 rounded-2xl border p-4 text-start active:scale-[0.99] ${next ? 'border-lime-400 bg-lime-400/10' : 'border-zinc-800 bg-zinc-900'}`}
            >
              <div className="min-w-0 flex-1">
                {next && <span className="mb-1 inline-block rounded bg-lime-400 px-1.5 py-0.5 text-[11px] font-black uppercase tracking-wide text-zinc-950">{t('upNext')}</span>}
                <div className="truncate text-xl font-bold text-zinc-50">{dayName(day)}</div>
                <div className="mt-0.5 text-sm text-zinc-400">
                  {day.exercises.length === 1 ? t('oneExercise') : t('nExercises', { n: day.exercises.length })} · {last ? t('lastDone', { date: fmtDate(last, lang) }) : t('neverDone')}
                </div>
              </div>
              <ChevronRight size={26} className={`shrink-0 rtl:rotate-180 ${next ? 'text-lime-400' : 'text-zinc-500'}`} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
