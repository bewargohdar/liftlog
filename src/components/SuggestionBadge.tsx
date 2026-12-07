import { Sparkles, Target, TrendingDown, TrendingUp } from 'lucide-react';
import { useI18n } from '../hooks/useI18n';
import type { Unit } from '../types';
import { fmtNum } from '../utils/format';
import type { Suggestion } from '../utils/progression';

interface Props {
  suggestion: Suggestion;
  minReps: number;
  maxReps: number;
  unit: Unit;
}

/** The double-progression verdict for the next session. */
export function SuggestionBadge({ suggestion: s, minReps, maxReps, unit }: Props) {
  const { t } = useI18n();
  let text: string;
  let tone: string;
  let Icon = Target;

  switch (s.kind) {
    case 'increase':
      text = t(unit === 'sec' ? 'sugIncreaseSec' : 'sugIncrease', { w: fmtNum(s.weight), reps: s.reps });
      tone = 'border-lime-400/50 bg-lime-400/15 text-lime-300';
      Icon = TrendingUp;
      break;
    case 'harder':
      text = t('sugHarder');
      tone = 'border-lime-400/50 bg-lime-400/15 text-lime-300';
      Icon = TrendingUp;
      break;
    case 'deload':
      text = t('sugDeload', { w: fmtNum(s.weight), min: minReps });
      tone = 'border-amber-400/50 bg-amber-400/15 text-amber-200';
      Icon = TrendingDown;
      break;
    case 'hold':
      text = s.weight > 0 ? t('sugHold', { w: fmtNum(s.weight) }) : t('sugHoldBw');
      tone = 'border-sky-400/40 bg-sky-400/10 text-sky-200';
      break;
    default:
      text = t('sugFirst', { min: minReps, max: maxReps });
      tone = 'border-zinc-700 bg-zinc-800/60 text-zinc-300';
      Icon = Sparkles;
  }

  return (
    <div className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 text-sm font-semibold leading-snug ${tone}`} data-kind={s.kind}>
      <Icon size={18} className="mt-0.5 shrink-0" />
      <span>{text}</span>
    </div>
  );
}
