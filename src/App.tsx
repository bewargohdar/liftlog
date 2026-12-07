import { useEffect, useState } from 'react';
import { ActiveWorkout } from './components/ActiveWorkout';
import { HistoryTab } from './components/HistoryTab';
import { ProgressTab } from './components/ProgressTab';
import { RestTimer } from './components/RestTimer';
import { SessionSummary } from './components/SessionSummary';
import { SettingsTab } from './components/SettingsTab';
import { TabBar, type Tab } from './components/TabBar';
import { WorkoutHome } from './components/WorkoutHome';
import { useI18n } from './hooks/useI18n';
import { StoreProvider, useStore } from './hooks/useStore';

function Shell() {
  const { data } = useStore();
  const { lang, dir } = useI18n();
  const [tab, setTab] = useState<Tab>('workout');
  const [summaryId, setSummaryId] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang === 'ku' ? 'ckb' : 'en';
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const go = (next: Tab) => {
    setTab(next);
    window.scrollTo(0, 0);
  };

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-[calc(5rem+env(safe-area-inset-bottom))]">
      {tab === 'workout' &&
        (summaryId ? (
          <SessionSummary sessionId={summaryId} onClose={() => setSummaryId(null)} />
        ) : data.active ? (
          <ActiveWorkout onFinished={setSummaryId} />
        ) : (
          <WorkoutHome />
        ))}
      {tab === 'history' && <HistoryTab />}
      {tab === 'progress' && <ProgressTab />}
      {tab === 'settings' && <SettingsTab />}
      <RestTimer />
      <TabBar tab={tab} onChange={go} />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
