"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TimelinePoint } from "@/lib/types";

export function TimelineChart({ data }: { data: TimelinePoint[] }) {
  const formatted = data.map((d) => ({
    ...d,
    label: d.date.slice(5), // MM-DD
  }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={formatted} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#39d353" stopOpacity={0.6} />
            <stop offset="100%" stopColor="#39d353" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#737373" }} />
        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#737373" }} />
        <Tooltip
          contentStyle={{
            background: "#0a0a0a",
            border: "1px solid #262626",
            borderRadius: 8,
          }}
        />
        <Area
          type="monotone"
          dataKey="count"
          stroke="#39d353"
          strokeWidth={2}
          fill="url(#fill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
