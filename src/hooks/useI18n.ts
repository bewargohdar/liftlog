import { useCallback, useMemo } from 'react';
import { translate, type TKey } from '../data/i18n';
import { useStore } from './useStore';

export type TFn = (key: TKey, vars?: Record<string, string | number>) => string;

export function useI18n() {
  const { data } = useStore();
  const lang = data.settings.lang;
  const programKu = useMemo(() => new Map(data.program.flatMap((d) => d.exercises.map((e) => [e.id, e] as const))), [data.program]);
  const t: TFn = useCallback((key, vars) => translate(lang, key, vars), [lang]);
  /** Localised name of a day (seeded days ship with a Kurdish name). */
  const dayName = useCallback((d: { name?: string; nameKu?: string; dayName?: string; dayNameKu?: string }) => {
    const en = d.name ?? d.dayName ?? '';
    const ku = d.nameKu ?? d.dayNameKu;
    return lang === 'ku' && ku ? ku : en;
  }, [lang]);
  /** Localised exercise name. Old history entries fall back to the program's current Kurdish name. */
  const exName = useCallback((x: { name: string; nameKu?: string; id?: string; exerciseId?: string }) => {
    if (lang !== 'ku') return x.name;
    if (x.nameKu) return x.nameKu;
    const current = programKu.get(x.exerciseId ?? x.id ?? '');
    return current && current.name === x.name && current.nameKu ? current.nameKu : x.name;
  }, [lang, programKu]);
  return { t, lang, exName, dir: lang === 'ku' ? ('rtl' as const) : ('ltr' as const), dayName };
}
