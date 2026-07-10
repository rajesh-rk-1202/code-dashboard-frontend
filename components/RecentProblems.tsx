import { FileCode2 } from "lucide-react";
import type { Problem } from "@/lib/types";

export function RecentProblems({ problems }: { problems: Problem[] }) {
  if (problems.length === 0) {
    return <p className="text-sm text-neutral-500">No problems yet. Run a sync.</p>;
  }
  return (
    <ul className="divide-y divide-neutral-800">
      {problems.map((p) => (
        <li key={p.id} className="flex items-center gap-3 py-2.5">
          <FileCode2 className="h-4 w-4 shrink-0 text-neutral-500" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{p.title}</p>
            <p className="truncate text-xs text-neutral-500">{p.file_path}</p>
          </div>
          <div className="shrink-0 text-right">
            {p.language && (
              <span className="rounded-full bg-neutral-800 px-2 py-0.5 text-xs text-neutral-300">
                {p.language}
              </span>
            )}
            <p className="mt-1 text-xs text-neutral-500">{p.solved_date}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
