"use client";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, LineChart, Line, Legend } from "recharts";
const ax = { fontSize: 11, fill: "#737373" };
export function HBar({ data }: { data: { name: string; value: number }[] }) {
  if (!data.some((d) => d.value)) return <p className="py-10 text-center text-sm text-muted">Sem dados.</p>;
  return (
    <ResponsiveContainer width="100%" height={Math.max(180, data.length * 30)}>
      <BarChart data={data} layout="vertical" margin={{ left: 10, right: 20 }}>
        <XAxis type="number" allowDecimals={false} tick={ax} axisLine={false} tickLine={false} />
        <YAxis type="category" dataKey="name" width={120} tick={ax} axisLine={false} tickLine={false} />
        <Tooltip cursor={{ fill: "rgba(0,0,0,.04)" }} /><Bar dataKey="value" name="Imóveis" fill="#C94B49" radius={[0, 2, 2, 0]} barSize={14} />
      </BarChart>
    </ResponsiveContainer>
  );
}
export function Monthly({ data, series }: { data: Record<string, string | number>[]; series: { key: string; name: string; color: string }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data} margin={{ left: -10, right: 10, top: 10 }}>
        <CartesianGrid stroke="#E5E7EB" vertical={false} /><XAxis dataKey="m" tick={ax} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={ax} axisLine={false} tickLine={false} />
        <Tooltip /><Legend wrapperStyle={{ fontSize: 12 }} />
        {series.map((s) => <Line key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={2} dot={{ r: 3 }} />)}
      </LineChart>
    </ResponsiveContainer>
  );
}
