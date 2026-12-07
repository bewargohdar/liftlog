import { CalendarClock, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useI18n } from '../hooks/useI18n';
import { useStore } from '../hooks/useStore';
import type { Unit } from '../types';
import { DELOAD_MAX_WEEKS, DELOAD_MIN_WEEKS, fmtDate, fmtSet, fmtShortDate, logVolume, trainingWeeks } from '../utils/format';
import { completedSets, workingWeight } from '../utils/progression';
import { PageHeader } from './HistoryTab';
import { TrendChart } from './TrendChart';

interface Point {
  label: string;
  weight: number;
  volume: number;
  best: number;
}

interface Record_ {
  weight: number;
  reps: number;
  at: number;
}

export function ProgressTab() {
  const { data, update } = useStore();
  const { t, lang, dayName, exName } = useI18n();

  // Program exercises first (grouped by day), then anything that only exists in history.
  const options = useMemo(() => {
    const seen = new Set<string>();
    const groups: { label: string; items: { id: string; name: string }[] }[] = [];
    for (const d of data.program) {
      const items = d.exercises.filter((e) => !seen.has(e.id)).map((e) => (seen.add(e.id), { id: e.id, name: exName(e) }));
      if (items.length) groups.push({ label: dayName(d), items });
    }
    const old: { id: string; name: string }[] = [];
    for (const s of data.sessions) for (const l of s.exercises) if (!seen.has(l.exerciseId)) old.push((seen.add(l.exerciseId), { id: l.exerciseId, name: exName(l) }));
    if (old.length) groups.push({ label: t('tabHistory'), items: old });
    return groups;
  }, [data.program, data.sessions, dayName, exName, t]);

  const firstWithData = useMemo(() => {
    const latest = [...data.sessions].sort((a, b) => b.startedAt - a.startedAt)[0];
    return latest?.exercises[0]?.exerciseId ?? options[0]?.items[0]?.id ?? '';
  }, [data.sessions, options]);
  const [picked, setPicked] = useState<string | null>(null);
  const exId = picked ?? firstWithData;

  const { points, unit, heaviest, bestSet } = useMemo(() => {
    const points: Point[] = [];
    let unit: Unit = 'reps';
    let heaviest: Record_ | null = null;
    let bestSet: Record_ | null = null;
    let bestScore = -1;
    for (const s of [...data.sessions].sort((a, b) => a.startedAt - b.startedAt)) {
      for (const l of s.exercises) {
        if (l.exerciseId !== exId) continue;
        const sets = completedSets(l.sets);
        if (sets.length === 0) continue;
        unit = l.unit;
        points.push({ label: fmtShortDate(s.startedAt), weight: workingWeight(l.sets), volume: logVolume(l), best: Math.max(...sets.map((x) => x.reps ?? 0)) });
        for (const x of sets) {
          const w = x.weight ?? 0;
          const r = x.reps ?? 0;
          if (!heaviest || w > heaviest.weight || (w === heaviest.weight && r > heaviest.reps)) heaviest = { weight: w, reps: r, at: s.startedAt };
          // Best set = highest estimated one-rep max (Epley); plain reps/seconds when unloaded.
          const score = w > 0 ? w * (1 + r / 30) : r / 1000;
          if (score > bestScore) {
            bestScore = score;
            bestSet = { weight: w, reps: r, at: s.startedAt };
          }
        }
      }
    }
    return { points, unit, heaviest: heaviest as Record_ | null, bestSet: bestSet as Record_ | null };
  }, [data.sessions, exId]);

  const loaded = points.some((p) => p.weight > 0);
  const weeks = trainingWeeks(data.sessions, data.settings.blockStart);
  const due = weeks >= DELOAD_MIN_WEEKS;

  return (
    <div className="p-3">
      <PageHeader title={t('tabProgress')} />

      <section className={`mb-4 rounded-2xl border p-3.5 ${due ? 'border-amber-400/50 bg-amber-400/10' : 'border-zinc-800 bg-zinc-900'}`}>
        <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-zinc-400">
          <CalendarClock size={18} /> {t('block')}
        </div>
        <div className="mt-1 text-2xl font-black" data-testid="weeks">{t('weeksTrained', { n: weeks })}</div>
        <div className="mt-2 flex gap-1" dir="ltr" aria-hidden>
          {Array.from({ length: DELOAD_MAX_WEEKS }, (_, i) => (
            <div key={i} className={`h-2.5 flex-1 rounded-full ${i < weeks ? (i >= DELOAD_MIN_WEEKS - 1 ? 'bg-amber-400' : 'bg-lime-400') : i >= DELOAD_MIN_WEEKS - 1 ? 'bg-amber-400/20' : 'bg-zinc-700'}`} />
          ))}
        </div>
        <p className={`mt-2 text-sm font-medium ${due ? 'text-amber-200' : 'text-zinc-400'}`}>{t(due ? 'blockDue' : 'blockHint')}</p>
        {due && (
          <button type="button" onClick={() => update((d) => ({ ...d, settings: { ...d.settings, blockStart: Date.now() } }))} className="mt-3 h-12 w-full rounded-lg bg-amber-400 font-bold text-zinc-950 active:bg-amber-300">
            {t('newBlock')}
          </button>
        )}
      </section>

      <label className="mb-3 block">
        <span className="mb-1 block px-1 text-sm font-bold uppercase tracking-wide text-zinc-400">{t('exercise')}</span>
        <select value={exId} onChange={(e) => setPicked(e.target.value)} className="h-13 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-3 text-lg font-bold text-zinc-50 outline-none focus:border-lime-400">
          {options.map((g) => (
            <optgroup key={g.label} label={g.label}>
              {g.items.map((o) => (
                <option key={o.id} value={o.id}>{o.name}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>

      {points.length === 0 ? (
        <p className="rounded-xl border border-zinc-800 p-4 text-zinc-400">{t('noData')}</p>
      ) : (
        <div className="space-y-3">
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-3.5">
            <div className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-zinc-400">
              <Trophy size={18} className="text-lime-400" /> {t('records')}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {([['heaviest', heaviest], ['bestSet', bestSet]] as const).map(([key, r]) =>
                r && (key === 'bestSet' || loaded) ? (
                  <div key={key} className="rounded-xl bg-zinc-950 p-3" data-testid={key}>
                    <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{t(key)}</div>
                    <div className="tnum text-xl font-black text-zinc-50"><bdi dir="ltr">{key === 'heaviest' ? `${r.weight} kg` : fmtSet(r.weight, r.reps, unit)}</bdi></div>
                    <div className="text-xs text-zinc-400">{key === 'heaviest' && <><bdi dir="ltr">× {r.reps}</bdi> · </>}{fmtDate(r.at, lang)}</div>
                  </div>
                ) : null,
              )}
            </div>
          </section>

          {loaded ? (
            <>
              <TrendChart title={t('topWeight')} data={points} dataKey="weight" color="#a3e635" unit=" kg" />
              {unit === 'reps' && <TrendChart title={t('totalVolume')} data={points} dataKey="volume" color="#38bdf8" unit=" kg" />}
            </>
          ) : (
            <TrendChart title={`${t('bestReps')} (${t(unit === 'sec' ? 'seconds' : 'reps')})`} data={points} dataKey="best" color="#a3e635" />
          )}
        </div>
      )}
    </div>
  );
}
