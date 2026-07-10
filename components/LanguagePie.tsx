"use client";

import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { LanguageCount } from "@/lib/types";

const COLORS = [
  "#39d353", "#3b82f6", "#f59e0b", "#ef4444", "#a855f7",
  "#14b8a6", "#ec4899", "#84cc16", "#f97316", "#64748b",
];

export function LanguagePie({ data }: { data: LanguageCount[] }) {
  if (data.length === 0) {
    return <p className="text-sm text-neutral-500">No data yet.</p>;
  }
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={data}
          dataKey="count"
          nameKey="language"
          cx="50%"
          cy="50%"
          outerRadius={90}
          innerRadius={50}
          paddingAngle={2}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            background: "#0a0a0a",
            border: "1px solid #262626",
            borderRadius: 8,
          }}
        />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
