"use client";

import { useMemo } from "react";
import { clsx } from "clsx";
import type { HeatmapPoint } from "@/lib/types";

interface HeatmapProps {
  year: number;
  data: HeatmapPoint[];
}

const WEEKDAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];
const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function toKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function heatLevel(count: number): string {
  if (count <= 0) return "bg-heat-0";
  if (count === 1) return "bg-heat-1";
  if (count <= 3) return "bg-heat-2";
  if (count <= 5) return "bg-heat-3";
  return "bg-heat-4";
}

export function Heatmap({ year, data }: HeatmapProps) {
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of data) map.set(p.date, p.count);
    return map;
  }, [data]);

  // Build a grid of weeks (columns) x 7 weekdays (rows) for the year.
  const { weeks, monthPositions } = useMemo(() => {
    const start = new Date(Date.UTC(year, 0, 1));
    const end = new Date(Date.UTC(year, 11, 31));

    // Pad back to the Sunday on/before Jan 1.
    const gridStart = new Date(start);
    gridStart.setUTCDate(gridStart.getUTCDate() - gridStart.getUTCDay());

    const weeksArr: Date[][] = [];
    const monthPos: { label: string; col: number }[] = [];
    let cursor = new Date(gridStart);
    let col = 0;
    let lastMonth = -1;

    while (cursor <= end) {
      const week: Date[] = [];
      for (let d = 0; d < 7; d++) {
        const day = new Date(cursor);
        week.push(day);
        if (day.getUTCDate() === 1 && day.getUTCMonth() !== lastMonth) {
          lastMonth = day.getUTCMonth();
          monthPos.push({ label: MONTH_LABELS[day.getUTCMonth()], col });
        }
        cursor.setUTCDate(cursor.getUTCDate() + 1);
      }
      weeksArr.push(week);
      col++;
    }
    return { weeks: weeksArr, monthPositions: monthPos };
  }, [year]);

  return (
    <div className="overflow-x-auto">
      <div className="inline-block">
        {/* Month labels */}
        <div className="mb-1 flex" style={{ paddingLeft: 28 }}>
          {weeks.map((_, col) => {
            const m = monthPositions.find((mp) => mp.col === col);
            return (
              <div key={col} className="w-[13px] text-[10px] text-neutral-500">
                {m?.label ?? ""}
              </div>
            );
          })}
        </div>
        <div className="flex">
          {/* Weekday labels */}
          <div className="mr-1 flex flex-col">
            {WEEKDAY_LABELS.map((label, i) => (
              <div
                key={i}
                className="h-[13px] text-[9px] leading-[13px] text-neutral-500"
                style={{ width: 24 }}
              >
                {label}
              </div>
            ))}
          </div>
          {/* Week columns */}
          <div className="flex gap-[2px]">
            {weeks.map((week, col) => (
              <div key={col} className="flex flex-col gap-[2px]">
                {week.map((day) => {
                  const inYear = day.getUTCFullYear() === year;
                  const count = counts.get(toKey(day)) ?? 0;
                  return (
                    <div
                      key={toKey(day)}
                      title={`${toKey(day)}: ${count} problem${count === 1 ? "" : "s"}`}
                      className={clsx(
                        "h-[11px] w-[11px] rounded-sm",
                        inYear ? heatLevel(count) : "bg-transparent",
                      )}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        {/* Legend */}
        <div className="mt-2 flex items-center justify-end gap-1 text-[10px] text-neutral-500">
          <span>Less</span>
          {["bg-heat-0", "bg-heat-1", "bg-heat-2", "bg-heat-3", "bg-heat-4"].map(
            (c) => (
              <div key={c} className={clsx("h-[11px] w-[11px] rounded-sm", c)} />
            ),
          )}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
