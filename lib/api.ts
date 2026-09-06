import type {
  HeatmapPoint,
  LanguageCount,
  Problem,
  Source,
  SourceInput,
  Summary,
  SyncRun,
  TimelinePoint,
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:8000';

async function getJSON<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`API ${res.status} ${res.statusText}: ${body}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  summary: (sourceId?: number) =>
    getJSON<Summary>(
      `/stats/summary${sourceId ? `?source_id=${sourceId}` : ''}`,
    ),

  heatmap: (year: number, sourceId?: number) =>
    getJSON<HeatmapPoint[]>(
      `/stats/heatmap?year=${year}${sourceId ? `&source_id=${sourceId}` : ''}`,
    ),

  languages: (sourceId?: number) =>
    getJSON<LanguageCount[]>(
      `/stats/languages${sourceId ? `?source_id=${sourceId}` : ''}`,
    ),

  timeline: (days = 30, sourceId?: number) =>
    getJSON<TimelinePoint[]>(
      `/stats/timeline?days=${days}${sourceId ? `&source_id=${sourceId}` : ''}`,
    ),

  problems: (limit = 20, offset = 0, sourceId?: number) =>
    getJSON<Problem[]>(
      `/stats/problems?limit=${limit}&offset=${offset}${
        sourceId ? `&source_id=${sourceId}` : ''
      }`,
    ),

  sources: () => getJSON<Source[]>(`/sources`),

  sourceTypes: () => getJSON<string[]>(`/sources/types`),

  createSource: (payload: SourceInput) =>
    getJSON<Source>(`/sources`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateSource: (id: number, payload: Partial<SourceInput>) =>
    getJSON<Source>(`/sources/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteSource: async (id: number) => {
    const res = await fetch(`${API_URL}/sources/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`API ${res.status} ${res.statusText}: ${body}`);
    }
  },

  triggerSync: (sourceId?: number) =>
    getJSON<SyncRun[]>(`/sync${sourceId ? `?source_id=${sourceId}` : ''}`, {
      method: 'POST',
    }),
};
