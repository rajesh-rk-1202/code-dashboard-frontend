'use client';

import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Flame, RefreshCw, Target, Trophy } from 'lucide-react';
import { clsx } from 'clsx';
import { api } from '@/lib/api';
import type {
  HeatmapPoint,
  LanguageCount,
  Problem,
  Summary,
  TimelinePoint,
} from '@/lib/types';
import { StatCard } from '@/components/StatCard';
import { Heatmap } from '@/components/Heatmap';
import { LanguagePie } from '@/components/LanguagePie';
import { TimelineChart } from '@/components/TimelineChart';
import { RecentProblems } from '@/components/RecentProblems';
import { Nav } from '@/components/Nav';

export default function DashboardPage() {
  const year = new Date().getFullYear();

  const [summary, setSummary] = useState<Summary | null>(null);
  const [heatmap, setHeatmap] = useState<HeatmapPoint[]>([]);
  const [languages, setLanguages] = useState<LanguageCount[]>([]);
  const [timeline, setTimeline] = useState<TimelinePoint[]>([]);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setError(null);
    try {
      const [s, h, l, t, p] = await Promise.all([
        api.summary(),
        api.heatmap(year),
        api.languages(),
        api.timeline(30),
        api.problems(15),
      ]);
      setSummary(s);
      setHeatmap(h);
      setLanguages(l);
      setTimeline(t);
      setProblems(p);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [year]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSync = async () => {
    setSyncing(true);
    setError(null);
    try {
      await api.triggerSync();
      await loadAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sync failed');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Code Dashboard
          </h1>
          <p className="mt-1 text-sm text-neutral-400">
            Your daily problem-solving activity.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Nav />
          <button
            onClick={handleSync}
            disabled={syncing}
            className="inline-flex items-center gap-2 rounded-lg bg-heat-2 px-4 py-2 text-sm font-medium text-white transition hover:bg-heat-3 disabled:opacity-50"
          >
            <RefreshCw className={clsx('h-4 w-4', syncing && 'animate-spin')} />
            {syncing ? 'Syncing...' : 'Sync now'}
          </button>
        </div>
      </header>

      {error && (
        <div className="mb-6 rounded-lg border border-red-900 bg-red-950/50 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-neutral-500">Loading...</p>
      ) : (
        <div className="space-y-6">
          {/* Summary cards */}
          <section className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            <StatCard
              label="Today"
              value={summary?.today ?? 0}
              icon={Target}
              accent="text-heat-4"
            />
            <StatCard
              label="This Week"
              value={summary?.this_week ?? 0}
              icon={CalendarDays}
            />
            <StatCard
              label="This Month"
              value={summary?.this_month ?? 0}
              icon={CalendarDays}
            />
            <StatCard
              label="Current Streak"
              value={`${summary?.current_streak ?? 0}d`}
              icon={Flame}
              accent="text-orange-400"
            />
            <StatCard
              label="Longest Streak"
              value={`${summary?.longest_streak ?? 0}d`}
              icon={Trophy}
              accent="text-yellow-400"
            />
          </section>

          {/* Heatmap */}
          <section className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-medium text-neutral-300">
                {summary?.total ?? 0} problems solved in {year}
              </h2>
            </div>
            <Heatmap year={year} data={heatmap} />
          </section>

          {/* Charts */}
          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-5">
              <h2 className="mb-4 text-sm font-medium text-neutral-300">
                Last 30 days
              </h2>
              <TimelineChart data={timeline} />
            </div>
            <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-5">
              <h2 className="mb-4 text-sm font-medium text-neutral-300">
                Languages
              </h2>
              <LanguagePie data={languages} />
            </div>
          </section>

          {/* Recent problems */}
          <section className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-5">
            <h2 className="mb-2 text-sm font-medium text-neutral-300">
              Recent problems
            </h2>
            <RecentProblems problems={problems} />
          </section>
        </div>
      )}
    </main>
  );
}
