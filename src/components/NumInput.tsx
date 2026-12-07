import { useEffect, useState } from 'react';
import { fmtNum, parseNum } from '../utils/format';

interface Props {
  value: number | null;
  onChange: (v: number | null) => void;
  label: string;
  /** Allow decimals (weights). Reps and seconds are whole numbers. */
  decimal?: boolean;
  placeholder?: string;
  invalid?: boolean;
  className?: string;
}

const show = (v: number | null) => (v == null ? '' : fmtNum(v));

/** Large numeric field. Opens the phone's number pad and accepts Kurdish/Arabic digits. */
export function NumInput({ value, onChange, label, decimal, placeholder, invalid, className = '' }: Props) {
  const [text, setText] = useState(show(value));

  useEffect(() => {
    setText((cur) => (parseNum(cur) === value ? cur : show(value)));
  }, [value]);

  return (
    <input
      dir="ltr"
      type="text"
      inputMode={decimal ? 'decimal' : 'numeric'}
      autoComplete="off"
      enterKeyHint="done"
      aria-label={label}
      aria-invalid={invalid || undefined}
      placeholder={placeholder}
      value={text}
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => {
        const raw = e.target.value;
        let n = parseNum(raw);
        if (n != null && !decimal) n = Math.round(n);
        setText(raw);
        onChange(n);
      }}
      onBlur={() => setText(show(value))}
      className={`tnum h-12 w-full min-w-0 rounded-lg border bg-zinc-950 px-1 text-center text-lg font-bold text-zinc-50 outline-none placeholder:font-medium placeholder:text-zinc-600 focus:border-lime-400 focus:ring-1 focus:ring-lime-400 ${invalid ? 'border-red-500 ring-1 ring-red-500' : 'border-zinc-700'} ${className}`}
    />
  );
}
