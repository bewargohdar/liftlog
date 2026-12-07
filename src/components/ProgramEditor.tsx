import { ArrowDown, ArrowLeft, ArrowUp, ChevronDown, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useI18n } from '../hooks/useI18n';
import { useStore } from '../hooks/useStore';
import type { Exercise, WorkoutDay } from '../types';
import { uid } from '../utils/format';
import { NumInput } from './NumInput';

const field = 'h-12 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-zinc-50 outline-none focus:border-lime-400';
const iconBtn = 'flex size-11 shrink-0 items-center justify-center rounded-lg border border-zinc-700 text-zinc-300 active:bg-zinc-800 disabled:opacity-30';

function move<T>(arr: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return arr;
  const out = [...arr];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

function Num({ label, value, onChange, decimal }: { label: string; value: number; onChange: (n: number) => void; decimal?: boolean }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1 block truncate text-xs font-semibold text-zinc-400">{label}</span>
      <NumInput label={label} value={value} decimal={decimal} onChange={(n) => n != null && onChange(Math.max(0, n))} />
    </label>
  );
}

function ExerciseEditor({ ex, onChange, onDelete, onMove, first, last }: { ex: Exercise; onChange: (e: Exercise) => void; onDelete: () => void; onMove: (dir: -1 | 1) => void; first: boolean; last: boolean }) {
  const { t, exName } = useI18n();
  const [open, setOpen] = useState(false);
  const set = (patch: Partial<Exercise>) => onChange({ ...ex, ...patch });

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex min-h-14 w-full items-center gap-2 px-3 py-2 text-start">
        <div className="min-w-0 flex-1">
          <div className="truncate font-bold" dir="auto">{exName(ex)}</div>
          <div className="text-sm text-zinc-400">
            <bdi dir="ltr" className="tnum">{ex.sets} × {ex.minReps}–{ex.maxReps}{ex.unit === 'sec' ? 's' : ''} · {ex.restSec}s · +{ex.increment} kg</bdi>
          </div>
        </div>
        <ChevronDown size={20} className={`shrink-0 text-zinc-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="space-y-3 border-t border-zinc-800 p-3">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-zinc-400">{t('name')}</span>
            <input dir="auto" value={exName(ex)} onChange={(e) => set({ name: e.target.value, nameKu: undefined })} className={field} />
          </label>
          <div className="grid grid-cols-3 gap-2">
            <Num label={t('sets')} value={ex.sets} onChange={(n) => set({ sets: Math.max(1, Math.round(n)) })} />
            <Num label={t('minReps')} value={ex.minReps} onChange={(n) => set({ minReps: Math.round(n) })} />
            <Num label={t('maxReps')} value={ex.maxReps} onChange={(n) => set({ maxReps: Math.round(n) })} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Num label={t('restSec')} value={ex.restSec} onChange={(n) => set({ restSec: Math.round(n) })} />
            <Num label={t('incrementKg')} value={ex.increment} decimal onChange={(n) => set({ increment: n })} />
            <label className="block min-w-0">
              <span className="mb-1 block truncate text-xs font-semibold text-zinc-400">{t('unit')}</span>
              <select value={ex.unit} onChange={(e) => set({ unit: e.target.value === 'sec' ? 'sec' : 'reps' })} className={`${field} px-1`}>
                <option value="reps">{t('reps')}</option>
                <option value="sec">{t('seconds')}</option>
              </select>
            </label>
          </div>
          <label className="flex min-h-11 items-center gap-3">
            <input type="checkbox" checked={!!ex.perSide} onChange={(e) => set({ perSide: e.target.checked || undefined })} className="size-6 accent-lime-400" />
            <span className="font-medium">{t('perSide')}</span>
          </label>
          <div className="flex gap-2">
            <button type="button" onClick={() => onMove(-1)} disabled={first} aria-label={t('moveUp')} className={iconBtn}><ArrowUp size={18} /></button>
            <button type="button" onClick={() => onMove(1)} disabled={last} aria-label={t('moveDown')} className={iconBtn}><ArrowDown size={18} /></button>
            <span className="flex-1" />
            <button type="button" onClick={onDelete} className="flex h-11 items-center gap-1.5 rounded-lg border border-red-500/40 px-3 text-sm font-semibold text-red-400 active:bg-red-500/10">
              <Trash2 size={16} /> {t('delete')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Renaming a day replaces its name in both languages. */
/** Add, edit, reorder or delete workout days and their exercises. */
export function ProgramEditor({ onBack }: { onBack: () => void }) {
  const { data, update } = useStore();
  const { t, dayName } = useI18n();

  const setProgram = (fn: (p: WorkoutDay[]) => WorkoutDay[]) => update((d) => ({ ...d, program: fn(d.program) }));
  const setDay = (id: string, fn: (d: WorkoutDay) => WorkoutDay) => setProgram((p) => p.map((d) => (d.id === id ? fn(d) : d)));

  const addExercise = (dayId: string) =>
    setDay(dayId, (d) => ({ ...d, exercises: [...d.exercises, { id: uid(), name: t('newExercise'), sets: 3, minReps: 8, maxReps: 10, unit: 'reps', restSec: 60, increment: 2.5 }] }));

  return (
    <div className="p-3">
      <header className="mb-4 flex items-center gap-2 pt-[calc(1rem+env(safe-area-inset-top))]">
        <button type="button" onClick={onBack} aria-label={t('back')} className={iconBtn}><ArrowLeft size={20} className="rtl:rotate-180" /></button>
        <h1 className="text-2xl font-black">{t('program')}</h1>
      </header>

      <div className="space-y-4">
        {data.program.map((day, di) => (
          <section key={day.id} className="rounded-2xl border border-zinc-800 bg-zinc-900 p-3">
            <div className="mb-3 flex gap-2">
              <input
                dir="auto"
                aria-label={t('name')}
                value={dayName(day)}
                onChange={(e) => setDay(day.id, ({ nameKu: _stale, ...d }) => ({ ...d, name: e.target.value }))}
                className={`${field} text-lg font-bold`}
              />
              <button type="button" onClick={() => setProgram((p) => move(p, di, -1))} disabled={di === 0} aria-label={t('moveUp')} className={iconBtn}><ArrowUp size={18} /></button>
              <button
                type="button"
                aria-label={t('delete')}
                onClick={() => window.confirm(t('confirmDeleteDay')) && setProgram((p) => p.filter((d) => d.id !== day.id))}
                className={`${iconBtn} !border-red-500/40 !text-red-400`}
              >
                <Trash2 size={18} />
              </button>
            </div>
            <div className="space-y-2">
              {day.exercises.map((ex, ei) => (
                <ExerciseEditor
                  key={ex.id}
                  ex={ex}
                  first={ei === 0}
                  last={ei === day.exercises.length - 1}
                  onChange={(next) => setDay(day.id, (d) => ({ ...d, exercises: d.exercises.map((e) => (e.id === ex.id ? next : e)) }))}
                  onMove={(dir) => setDay(day.id, (d) => ({ ...d, exercises: move(d.exercises, ei, dir) }))}
                  onDelete={() => window.confirm(t('confirmDeleteExercise')) && setDay(day.id, (d) => ({ ...d, exercises: d.exercises.filter((e) => e.id !== ex.id) }))}
                />
              ))}
            </div>
            <button type="button" onClick={() => addExercise(day.id)} className="mt-2 flex h-12 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-700 font-semibold text-zinc-300 active:bg-zinc-800">
              <Plus size={18} /> {t('addExercise')}
            </button>
          </section>
        ))}
      </div>

      <button type="button" onClick={() => setProgram((p) => [...p, { id: uid(), name: t('newDay'), exercises: [] }])} className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-lime-400 text-lg font-bold text-zinc-950 active:bg-lime-300">
        <Plus size={20} /> {t('addDay')}
      </button>
    </div>
  );
}
