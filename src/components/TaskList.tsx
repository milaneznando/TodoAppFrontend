import { Task } from "../api/client";

type TaskListProps = {
  tasks: Task[];
  onToggle: (taskId: string) => Promise<unknown>;
  togglingId: string | null;
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString();
}

export function TaskList({ tasks, onToggle, togglingId }: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <div className="mt-4 rounded-lg border border-dashed border-slate-700 bg-slate-900/40 px-4 py-6 text-center text-sm text-slate-300">
        No tasks yet. Add your first one to get started.
      </div>
    );
  }

  return (
    <ul className="mt-4 divide-y divide-slate-800 rounded-lg border border-slate-800 bg-slate-900/60">
      {tasks.map((task) => {
        const isToggling = togglingId === task.id;
        return (
          <li key={task.id}>
            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                if (!isToggling) onToggle(task.id);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  if (!isToggling) onToggle(task.id);
                }
              }}
              className={`flex cursor-pointer items-start gap-3 px-4 py-3 transition hover:bg-slate-800/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-400 ${
                isToggling ? "opacity-70" : ""
              }`}
            >
              <input
                type="checkbox"
                checked={task.isCompleted}
                disabled={isToggling}
                onClick={(event) => event.stopPropagation()}
                onChange={() => {
                  if (!isToggling) onToggle(task.id);
                }}
                className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded border-slate-400 bg-slate-900 text-indigo-400 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              />
              <div className="flex flex-1 flex-col gap-1">
                <div className="flex items-start justify-between gap-3">
                  <p
                    className={`text-base ${
                      task.isCompleted
                        ? "text-slate-400 line-through"
                        : "text-slate-100"
                    }`}
                  >
                    {task.title}
                  </p>
                  {isToggling && (
                    <span className="text-xs text-indigo-300">Updating…</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                  <span>Created {formatDate(task.createdAtUtc)}</span>
                  {task.completedAtUtc && (
                    <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-emerald-300 ring-1 ring-emerald-500/30">
                      Completed {formatDate(task.completedAtUtc)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
