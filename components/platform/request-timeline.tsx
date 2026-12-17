import { formatDateTime } from "@/lib/format";
import { STATUS_META } from "@/lib/platform-config";
import type { HistoryEntry } from "@/lib/types";

export function RequestTimeline({ history }: { history: HistoryEntry[] }) {
  return (
    <ol className="flex flex-col">
      {history.map((entry, index) => (
        <li key={`${entry.status}-${entry.at}-${index}`} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span
              className={
                index === history.length - 1
                  ? "mt-1.5 size-3 rounded-full bg-accent ring-4 ring-accent/30"
                  : "mt-1.5 size-3 rounded-full bg-primary"
              }
            />
            {index < history.length - 1 && <span className="w-px flex-1 bg-border" />}
          </div>
          <div className="flex flex-col gap-0.5 pb-5">
            <span className="text-sm font-semibold">{STATUS_META[entry.status].label}</span>
            <span className="text-xs text-muted-foreground">
              {formatDateTime(entry.at)} · {entry.by}
            </span>
            {entry.note && <p className="mt-1 text-sm leading-relaxed">{entry.note}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
