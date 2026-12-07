import { ChevronRight, Download, ListChecks, Upload } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { useI18n } from '../hooks/useI18n';
import { useStore } from '../hooks/useStore';
import { beep, primeAudio, vibrate } from '../utils/alert';
import { defaultData, exportJson, parseData } from '../utils/storage';
import { PageHeader } from './HistoryTab';
import { ProgramEditor } from './ProgramEditor';

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-3.5">
      <h2 className="mb-2.5 text-sm font-bold uppercase tracking-wide text-zinc-400">{title}</h2>
      {children}
    </section>
  );
}

function Segmented<T extends string | number>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl border border-zinc-700 p-1" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={String(o.value)} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)} className={`h-12 rounded-lg text-base font-bold ${o.value === value ? 'bg-lime-400 text-zinc-950' : 'text-zinc-300 active:bg-zinc-800'}`}>
          <bdi>{o.label}</bdi>
        </button>
      ))}
    </div>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex min-h-12 w-full items-center justify-between gap-3 text-start">
      <span className="text-base font-semibold">{label}</span>
      <span className={`flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition-colors ${checked ? 'justify-end bg-lime-400' : 'justify-start bg-zinc-700'}`}>
        <span className="size-6 rounded-full bg-white shadow" />
      </span>
    </button>
  );
}

export function SettingsTab() {
  const { data, update } = useStore();
  const { t } = useI18n();
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const s = data.settings;
  const set = (patch: Partial<typeof s>) => update((d) => ({ ...d, settings: { ...d.settings, ...patch } }));

  if (editing) return <ProgramEditor onBack={() => setEditing(false)} />;

  const onImport = async (file: File | undefined) => {
    if (!file) return;
    let parsed = null;
    try {
      parsed = parseData(JSON.parse(await file.text()));
    } catch {
      /* not JSON */
    }
    if (!parsed) return setMessage({ ok: false, text: t('importBad') });
    if (!window.confirm(t('confirmImport'))) return;
    const next = { ...parsed, active: null };
    update(() => next);
    setMessage({ ok: true, text: t('importOk') });
  };

  const action = 'flex h-13 min-h-13 w-full items-center justify-center gap-2 rounded-xl border border-zinc-700 py-3 text-base font-bold active:bg-zinc-800';

  return (
    <div className="p-3">
      <PageHeader title={t('tabSettings')} />
      <div className="space-y-3">
        <Card title={t('language')}>
          <Segmented label={t('language')} value={s.lang} onChange={(lang) => set({ lang })} options={[{ value: 'en', label: 'English' }, { value: 'ku', label: 'کوردی' }]} />
        </Card>

        <Card title={t('weightStep')}>
          <Segmented label={t('weightStep')} value={s.weightStep} onChange={(weightStep) => set({ weightStep })} options={[{ value: 1.25, label: '1.25 kg' }, { value: 2.5, label: '2.5 kg' }]} />
        </Card>

        <Card title={t('alerts')}>
          <Toggle label={t('sound')} checked={s.sound} onChange={(sound) => { set({ sound }); if (sound) { primeAudio(); beep(); } }} />
          <Toggle label={t('vibration')} checked={s.vibrate} onChange={(v) => { set({ vibrate: v }); if (v) vibrate(); }} />
        </Card>

        <Card title={t('program')}>
          <button type="button" onClick={() => { setEditing(true); window.scrollTo(0, 0); }} className="flex min-h-13 w-full items-center gap-3 rounded-xl border border-zinc-700 px-3 py-3 text-start font-bold active:bg-zinc-800">
            <ListChecks size={22} className="text-lime-400" />
            <span className="flex-1">{t('editProgram')}</span>
            <ChevronRight size={20} className="text-zinc-500 rtl:rotate-180" />
          </button>
        </Card>

        <Card title={t('backup')}>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => exportJson(data)} className={action}><Download size={18} /> {t('exportJson')}</button>
            <button type="button" onClick={() => fileRef.current?.click()} className={action}><Upload size={18} /> {t('importJson')}</button>
          </div>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden data-testid="import-file" onChange={(e) => { void onImport(e.target.files?.[0]); e.target.value = ''; }} />
          {message && <p role="status" className={`mt-2 text-sm font-semibold ${message.ok ? 'text-lime-300' : 'text-red-400'}`}>{message.text}</p>}
          <p className="mt-2 text-sm text-zinc-500">{t('offlineNote')}</p>
        </Card>

        <button type="button" onClick={() => window.confirm(t('confirmReset')) && update((d) => ({ ...defaultData(), settings: { ...d.settings, blockStart: 0 } }))} className="h-12 w-full rounded-xl border border-red-500/40 font-bold text-red-400 active:bg-red-500/10">
          {t('reset')}
        </button>
      </div>
    </div>
  );
}
