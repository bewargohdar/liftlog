import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

interface Props<T> {
  title: string;
  data: T[];
  dataKey: keyof T & string;
  color: string;
  unit?: string;
}

/** Single-series trend line. Always laid out left-to-right (time axis), even in RTL. */
export function TrendChart<T extends { label: string }>({ title, data, dataKey, color, unit = '' }: Props<T>) {
  return (
    <figure className="rounded-2xl border border-zinc-800 bg-zinc-900 p-3">
      <figcaption className="mb-2 px-1 text-sm font-bold text-zinc-300">{title}</figcaption>
      <div dir="ltr" className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
            <CartesianGrid stroke="#27272a" vertical={false} />
            <XAxis dataKey="label" tick={{ fill: '#a1a1aa', fontSize: 11 }} tickLine={false} axisLine={{ stroke: '#3f3f46' }} minTickGap={16} />
            <YAxis tick={{ fill: '#a1a1aa', fontSize: 11 }} tickLine={false} axisLine={false} domain={['auto', 'auto']} allowDecimals width={48} />
            <Tooltip
              cursor={{ stroke: '#52525b' }}
              contentStyle={{ background: '#18181b', border: '1px solid #3f3f46', borderRadius: 8, color: '#fafafa', fontSize: 13 }}
              labelStyle={{ color: '#a1a1aa' }}
              formatter={(v) => [`${Number(v).toLocaleString('en-US')}${unit}`, title]}
            />
            <Line type="linear" dataKey={dataKey} stroke={color} strokeWidth={2} dot={{ r: 4, fill: color, stroke: "#18181b", strokeWidth: 2 }} activeDot={{ r: 6 }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
