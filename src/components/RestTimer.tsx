import { SkipForward, Timer } from 'lucide-react';
import { useEffect } from 'react';
import { useI18n } from '../hooks/useI18n';
import { useNow } from '../hooks/useNow';
import { useStore } from '../hooks/useStore';
import { beep, vibrate } from '../utils/alert';
import { fmtClock } from '../utils/format';

/** Floating countdown that starts when a set is ticked off. Driven by an end timestamp. */
export function RestTimer() {
  const { data, update } = useStore();
  const { t } = useI18n();
  const rest = data.active?.rest ?? null;
  const now = useNow(250, rest !== null);
  const remaining = rest ? (rest.endAt - now) / 1000 : 0;
  const over = rest !== null && remaining <= 0;
  const { sound, vibrate: vib } = data.settings;

  useEffect(() => {
    if (!over || !rest) return;
    // Skip the alert if the timer ran out long ago (app was closed).
    if (Date.now() - rest.endAt < 5000) {
      if (sound) beep();
      if (vib) vibrate();
    }
    update((d) => (d.active ? { ...d, active: { ...d.active, rest: null } } : d));
  }, [over, rest, sound, vib, update]);

  if (!rest || over) return null;

  const adjust = (sec: number) =>
    update((d) => {
      const r = d.active?.rest;
      if (!d.active || !r) return d;
      const endAt = Math.max(Date.now(), r.endAt + sec * 1000);
      return { ...d, active: { ...d.active, rest: { ...r, endAt, total: Math.max(1, r.total + sec) } } };
    });
  const skip = () => update((d) => (d.active ? { ...d, active: { ...d.active, rest: null } } : d));

  const pct = Math.min(100, Math.max(0, (remaining / rest.total) * 100));
  const btn = 'flex h-12 min-w-14 items-center justify-center rounded-lg border border-zinc-600 px-2 text-base font-bold text-zinc-100 active:bg-zinc-700';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 px-3" role="timer" aria-label={t('rest')}>
      <div className="pointer-events-auto mx-auto max-w-md overflow-hidden rounded-2xl border border-lime-400/50 bg-zinc-800 shadow-2xl shadow-black">
        <div className="flex items-center gap-2 p-2.5">
          <Timer size={22} className="shrink-0 text-lime-400" />
          <div className="min-w-0 flex-1">
            <div className="tnum text-3xl font-black leading-none text-lime-300" dir="ltr" style={{ textAlign: 'start' }}>{fmtClock(remaining)}</div>
            <div className="truncate text-xs font-medium text-zinc-400" dir="auto">{t('rest')} · {rest.label}</div>
          </div>
          <button type="button" onClick={() => adjust(-15)} className={btn}><bdi dir="ltr">−15s</bdi></button>
          <button type="button" onClick={() => adjust(15)} className={btn}><bdi dir="ltr">+15s</bdi></button>
          <button type="button" onClick={skip} aria-label={t('skip')} className="flex h-12 items-center justify-center gap-1 rounded-lg bg-zinc-100 px-3 text-base font-bold text-zinc-950 active:bg-zinc-300">
            <SkipForward size={18} className="rtl:rotate-180" />
          </button>
        </div>
        <div className="h-1.5 bg-zinc-700" dir="ltr">
          <div className="h-full bg-lime-400 transition-[width] duration-300 ease-linear" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}
