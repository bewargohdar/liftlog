import { ChartLine, Dumbbell, History, Settings } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import { useStore } from '../hooks/useStore';

export type Tab = 'workout' | 'history' | 'progress' | 'settings';

const TABS = [
  { id: 'workout', icon: Dumbbell, label: 'tabWorkout' },
  { id: 'history', icon: History, label: 'tabHistory' },
  { id: 'progress', icon: ChartLine, label: 'tabProgress' },
  { id: 'settings', icon: Settings, label: 'tabSettings' },
] as const;

export function TabBar({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  const { t } = useI18n();
  const live = useStore().data.active !== null;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-800 bg-zinc-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="mx-auto grid h-16 max-w-md grid-cols-4">
        {TABS.map(({ id, icon: Icon, label }) => {
          const on = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={on ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 text-xs font-semibold ${on ? 'text-lime-400' : 'text-zinc-400 active:text-zinc-200'}`}
            >
              <span className="relative">
                <Icon size={24} strokeWidth={on ? 2.5 : 2} />
                {id === 'workout' && live && <span className="absolute -end-1 -top-0.5 size-2.5 rounded-full bg-lime-400 ring-2 ring-zinc-950" />}
              </span>
              {t(label)}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
