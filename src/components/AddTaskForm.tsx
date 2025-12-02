import { FormEvent, useState } from "react";

type AddTaskFormProps = {
  onAdd: (title: string) => Promise<unknown>;
  isAdding: boolean;
  errorMessage?: string;
};

export function AddTaskForm({
  onAdd,
  isAdding,
  errorMessage,
}: AddTaskFormProps) {
  const [title, setTitle] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setValidationError("Please enter a task title.");
      return;
    }
    setValidationError(null);
    try {
      await onAdd(trimmed);
      setTitle("");
    } catch {
      // Error is surfaced via errorMessage prop.
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 rounded-xl border border-slate-800 bg-slate-900/60 p-4 shadow-inner"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <label htmlFor="title" className="sr-only">
            Task title
          </label>
          <input
            id="title"
            name="title"
            type="text"
            value={title}
            disabled={isAdding}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Add a new task..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 shadow-inner outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400"
          />
          {validationError && (
            <p className="mt-1 text-sm text-amber-300">{validationError}</p>
          )}
        </div>
        <button
          type="submit"
          disabled={isAdding}
          className="inline-flex items-center justify-center rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:bg-indigo-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isAdding ? "Adding..." : "Add Task"}
        </button>
      </div>
      {errorMessage && (
        <p className="mt-2 text-sm text-red-300">{errorMessage}</p>
      )}
    </form>
  );
}
