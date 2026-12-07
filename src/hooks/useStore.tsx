import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AppData } from '../types';
import { loadData, saveData } from '../utils/storage';

interface Store {
  data: AppData;
  /** Applies a change and writes it to localStorage immediately. */
  update: (fn: (d: AppData) => AppData) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(loadData);
  const ref = useRef(data);

  const update = useCallback((fn: (d: AppData) => AppData) => {
    const next = fn(ref.current);
    ref.current = next;
    saveData(next);
    setData(next);
  }, []);

  const value = useMemo(() => ({ data, update }), [data, update]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside <StoreProvider>');
  return s;
}
