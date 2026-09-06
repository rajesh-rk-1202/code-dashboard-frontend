"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Database,
  FolderGit2,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { clsx } from "clsx";
import { api } from "@/lib/api";
import type { Source } from "@/lib/types";
import { Nav } from "@/components/Nav";

function parseList(value: string): string[] {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

const EMPTY_FORM = {
  name: "",
  repo_path: "",
  include_extensions: ".py, .cpp, .java",
  exclude_paths: "README, .gitignore",
};

export default function SourcesPage() {
  const [sources, setSources] = useState<Source[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setSources(await api.sources());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load sources");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await api.createSource({
        name: form.name,
        type: "git",
        enabled: true,
        config: {
          repo_path: form.repo_path,
          include_extensions: parseList(form.include_extensions),
          exclude_paths: parseList(form.exclude_paths),
        },
      });
      setForm(EMPTY_FORM);
      setNotice("Source added. Click Sync to import its problems.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create source");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (s: Source) => {
    setBusyId(s.id);
    setError(null);
    try {
      await api.updateSource(s.id, { enabled: !s.enabled });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update source");
    } finally {
      setBusyId(null);
    }
  };

  const handleSync = async (s: Source) => {
    setBusyId(s.id);
    setError(null);
    setNotice(null);
    try {
      const runs = await api.triggerSync(s.id);
      const added = runs.reduce((n, r) => n + r.problems_added, 0);
      setNotice(`Synced "${s.name}": ${added} new problem(s).`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sync failed");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (s: Source) => {
    if (!confirm(`Delete "${s.name}" and all its imported problems?`)) return;
    setBusyId(s.id);
    setError(null);
    try {
      await api.deleteSource(s.id);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete source");
    } finally {
      setBusyId(null);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-neutral-600";

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Sources</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Add the git repos you want to track.
          </p>
        </div>
        <Nav />
      </header>

      {error && (
        <div className="mb-4 rounded-lg border border-red-900 bg-red-950/50 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}
      {notice && (
        <div className="mb-4 rounded-lg border border-emerald-900 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-300">
          {notice}
        </div>
      )}

      {/* Add source form */}
      <section className="mb-8 rounded-xl border border-neutral-800 bg-neutral-900/60 p-5">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-medium text-neutral-300">
          <Plus className="h-4 w-4" /> Add a git repository
        </h2>
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs text-neutral-400">Name</label>
            <input
              className={inputClass}
              placeholder="e.g. AA-DSA"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-neutral-400">
              Repository path
            </label>
            <input
              className={inputClass}
              placeholder="D:/Code Practice/AA-DSA"
              value={form.repo_path}
              onChange={(e) => setForm({ ...form, repo_path: e.target.value })}
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                Include extensions (comma separated)
              </label>
              <input
                className={inputClass}
                placeholder=".py, .cpp, .java"
                value={form.include_extensions}
                onChange={(e) =>
                  setForm({ ...form, include_extensions: e.target.value })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                Exclude paths (comma separated)
              </label>
              <input
                className={inputClass}
                placeholder="README, .gitignore"
                value={form.exclude_paths}
                onChange={(e) =>
                  setForm({ ...form, exclude_paths: e.target.value })
                }
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-heat-2 px-4 py-2 text-sm font-medium text-white transition hover:bg-heat-3 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            {saving ? "Adding..." : "Add source"}
          </button>
        </form>
      </section>

      {/* Existing sources */}
      <section>
        <h2 className="mb-3 text-sm font-medium text-neutral-300">
          Tracked sources
        </h2>
        {loading ? (
          <p className="text-sm text-neutral-500">Loading...</p>
        ) : sources.length === 0 ? (
          <p className="text-sm text-neutral-500">
            No sources yet. Add one above.
          </p>
        ) : (
          <ul className="space-y-3">
            {sources.map((s) => (
              <li
                key={s.id}
                className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <FolderGit2 className="h-4 w-4 text-neutral-500" />
                      <span className="font-medium">{s.name}</span>
                      <span className="rounded-full bg-neutral-800 px-2 py-0.5 text-xs text-neutral-400">
                        {s.type}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-neutral-500">
                      {String(s.config?.repo_path ?? "")}
                    </p>
                    <p className="mt-1 text-xs text-neutral-600">
                      {s.last_synced_at
                        ? `Last synced ${new Date(s.last_synced_at).toLocaleString()}`
                        : "Never synced"}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      onClick={() => handleToggle(s)}
                      disabled={busyId === s.id}
                      className={clsx(
                        "rounded-md px-2.5 py-1 text-xs font-medium transition disabled:opacity-50",
                        s.enabled
                          ? "bg-emerald-900/40 text-emerald-300"
                          : "bg-neutral-800 text-neutral-400",
                      )}
                    >
                      {s.enabled ? "Enabled" : "Disabled"}
                    </button>
                    <button
                      onClick={() => handleSync(s)}
                      disabled={busyId === s.id}
                      className="inline-flex items-center gap-1 rounded-md bg-neutral-800 px-2.5 py-1 text-xs font-medium text-neutral-200 transition hover:bg-neutral-700 disabled:opacity-50"
                    >
                      <RefreshCw
                        className={clsx(
                          "h-3.5 w-3.5",
                          busyId === s.id && "animate-spin",
                        )}
                      />
                      Sync
                    </button>
                    <button
                      onClick={() => handleDelete(s)}
                      disabled={busyId === s.id}
                      className="inline-flex items-center gap-1 rounded-md bg-red-950/50 px-2.5 py-1 text-xs font-medium text-red-300 transition hover:bg-red-900/50 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
