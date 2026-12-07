import { ChevronDown, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useI18n } from '../hooks/useI18n';
import { useStore } from '../hooks/useStore';
import { durationMin, fmtDate, fmtInt, fmtSet, logVolume, sessionSetCount, sessionVolume } from '../utils/format';

export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="mb-4 flex items-center justify-between gap-2 px-1 pt-[calc(1rem+env(safe-area-inset-top))]">
      <h1 className="text-2xl font-black">{title}</h1>
      {children}
    </header>
  );
}

/** Chronological log of past workouts; tap one to expand every set. */
export function HistoryTab() {
  const { data, update } = useStore();
  const { t, lang, dayName, exName } = useI18n();
  const [openId, setOpenId] = useState<string | null>(null);
  const sessions = [...data.sessions].sort((a, b) => b.startedAt - a.startedAt);

  const remove = (id: string) => {
    if (window.confirm(t('confirmDeleteSession'))) update((d) => ({ ...d, sessions: d.sessions.filter((s) => s.id !== id) }));
  };

  return (
    <div className="p-3">
      <PageHeader title={t('tabHistory')} />
      {sessions.length === 0 && <p className="rounded-xl border border-zinc-800 p-4 text-zinc-400">{t('noHistory')}</p>}
      <div className="space-y-2.5">
        {sessions.map((s) => {
          const open = openId === s.id;
          return (
            <article key={s.id} className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
              <button type="button" onClick={() => setOpenId(open ? null : s.id)} aria-expanded={open} className="flex w-full items-center gap-3 p-3.5 text-start active:bg-zinc-800">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-lime-400">{fmtDate(s.startedAt, lang, true)}</div>
                  <div className="truncate text-lg font-bold">{dayName(s)}</div>
                  <div className="mt-0.5 flex flex-wrap gap-x-3 text-sm text-zinc-400">
                    <span>{t('minutes', { n: durationMin(s) })}</span>
                    <span><bdi dir="ltr" className="tnum font-semibold text-zinc-200">{fmtInt(sessionVolume(s))} kg</bdi> {t('volume')}</span>
                    <span><bdi className="tnum">{sessionSetCount(s)}</bdi> {t('sets')}</span>
                  </div>
                </div>
                <ChevronDown size={22} className={`shrink-0 text-zinc-500 transition-transform ${open ? 'rotate-180' : ''}`} />
              </button>

              {open && (
                <div className="border-t border-zinc-800 p-3.5">
                  <div className="space-y-3">
                    {s.exercises.map((l, i) => (
                      <div key={i}>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-bold" dir="auto">{exName(l)}</span>
                          {logVolume(l) > 0 && <bdi dir="ltr" className="tnum shrink-0 text-xs text-zinc-500">{fmtInt(logVolume(l))} kg</bdi>}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1.5" dir="ltr">
                          {l.sets.map((set, j) => (
                            <span key={j} className={`tnum rounded-md px-2 py-1 text-sm font-semibold ${(set.reps ?? 0) >= l.maxReps ? 'bg-lime-400/15 text-lime-300' : (set.reps ?? 0) < l.minReps ? 'bg-amber-400/15 text-amber-200' : 'bg-zinc-800 text-zinc-200'}`}>
                              {fmtSet(set.weight, set.reps, l.unit)}
                            </span>
                          ))}
                        </div>
                        {l.note && <p className="mt-1 text-sm italic text-zinc-400" dir="auto">“{l.note}”</p>}
                      </div>
                    ))}
                  </div>
                  <button type="button" onClick={() => remove(s.id)} className="mt-4 flex h-11 items-center gap-1.5 rounded-lg border border-red-500/40 px-3 text-sm font-semibold text-red-400 active:bg-red-500/10">
                    <Trash2 size={16} /> {t('delete')}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
