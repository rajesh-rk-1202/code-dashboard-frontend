export interface Summary {
  today: number;
  this_week: number;
  this_month: number;
  total: number;
  current_streak: number;
  longest_streak: number;
}

export interface HeatmapPoint {
  date: string; // YYYY-MM-DD
  count: number;
}

export interface LanguageCount {
  language: string;
  count: number;
}

export interface TimelinePoint {
  date: string;
  count: number;
}

export interface Problem {
  id: number;
  source_id: number;
  title: string;
  file_path: string | null;
  language: string | null;
  solved_at: string;
  solved_date: string;
  commit_hash: string | null;
  commit_message: string | null;
  lines_of_code: number | null;
}

export interface Source {
  id: number;
  name: string;
  type: string;
  config: Record<string, unknown>;
  enabled: boolean;
  last_checkpoint: string | null;
  last_synced_at: string | null;
  created_at: string;
}

export interface SourceInput {
  name: string;
  type: string;
  config: Record<string, unknown>;
  enabled: boolean;
}

export interface SyncRun {
  id: number;
  source_id: number;
  started_at: string;
  finished_at: string | null;
  status: string;
  problems_added: number;
  error_message: string | null;
}
