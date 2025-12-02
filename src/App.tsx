import { useMemo, useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { AddTaskForm } from "./components/AddTaskForm";
import { TaskList } from "./components/TaskList";
import { Task, createTask, fetchTasks, toggleTask } from "./api/client";

const tasksQueryKey = ["tasks"] as const;

export default function App() {
  const queryClient = useQueryClient();
  const [activeToggleId, setActiveToggleId] = useState<string | null>(null);

  const tasksQuery = useQuery<Task[], Error>({
    queryKey: tasksQueryKey,
    queryFn: fetchTasks,
    staleTime: 10_000,
  });

  const createTaskMutation = useMutation<Task, Error, string>({
    mutationFn: createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tasksQueryKey });
    },
  });

  const toggleTaskMutation = useMutation<
    Task,
    Error,
    string,
    { previousTasks?: Task[] }
  >({
    mutationFn: toggleTask,
    onMutate: async (taskId: string) => {
      setActiveToggleId(taskId);
      await queryClient.cancelQueries({ queryKey: tasksQueryKey });
      const previousTasks = queryClient.getQueryData<Task[]>(tasksQueryKey);

      if (previousTasks) {
        queryClient.setQueryData<Task[]>(tasksQueryKey, (existing = []) =>
          existing.map((task) =>
            task.id === taskId
              ? {
                  ...task,
                  isCompleted: !task.isCompleted,
                  completedAtUtc: task.isCompleted
                    ? null
                    : new Date().toISOString(),
                }
              : task,
          ),
        );
      }

      return { previousTasks };
    },
    onError: (_error, _taskId, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(tasksQueryKey, context.previousTasks);
      }
    },
    onSettled: () => {
      setActiveToggleId(null);
      queryClient.invalidateQueries({ queryKey: tasksQueryKey });
    },
  });

  const sortedTasks = useMemo(() => {
    if (!tasksQuery.data) return [];
    return [...tasksQuery.data].sort(
      (a, b) =>
        new Date(b.createdAtUtc).getTime() -
        new Date(a.createdAtUtc).getTime(),
    );
  }, [tasksQuery.data]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-3 py-6">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 rounded-3xl border border-slate-800/80 bg-slate-900/60 p-6 shadow-2xl backdrop-blur-sm sm:p-8">
        <header className="flex flex-col gap-2">
          <p className="text-sm uppercase tracking-[0.15em] text-indigo-300">
            Todo
          </p>
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-3xl font-semibold text-white">
              Things to get done
            </h1>
            <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-sm font-medium text-indigo-200 ring-1 ring-indigo-500/30">
              {tasksQuery.data?.length ?? 0} tasks
            </span>
          </div>
          <p className="text-sm text-slate-300">
            Create tasks, mark them complete, and keep your list in sync with
            the API.
          </p>
        </header>

        <AddTaskForm
          onAdd={(title) => createTaskMutation.mutateAsync(title)}
          isAdding={createTaskMutation.isPending}
          errorMessage={
            createTaskMutation.error instanceof Error
              ? createTaskMutation.error.message
              : undefined
          }
        />

        <section aria-live="polite">
          {tasksQuery.isPending && (
            <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/50 px-4 py-3 text-sm text-slate-200">
              <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-400" />
              Loading tasks...
            </div>
          )}

          {tasksQuery.isError && (
            <div className="flex flex-col gap-2 rounded-lg border border-red-800/50 bg-red-950/40 px-4 py-3 text-sm text-red-100">
              <p>
                {tasksQuery.error instanceof Error
                  ? tasksQuery.error.message
                  : "Unable to load tasks."}
              </p>
              <button
                type="button"
                className="self-start rounded-md bg-red-600 px-3 py-1 text-sm font-medium text-white shadow hover:bg-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300"
                onClick={() => tasksQuery.refetch()}
              >
                Try again
              </button>
            </div>
          )}

          {tasksQuery.data && (
            <TaskList
              tasks={sortedTasks}
              onToggle={(id) => toggleTaskMutation.mutateAsync(id)}
              togglingId={activeToggleId}
            />
          )}
        </section>
      </div>
    </div>
  );
}
