export type Task = {
  id: string;
  title: string;
  isCompleted: boolean;
  createdAtUtc: string;
  completedAtUtc: string | null;
};

const API_BASE_URL = "http://localhost:5181";

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

function extractErrorMessage(body: unknown, fallback: string) {
  if (typeof body === "string") {
    return body;
  }
  if (body && typeof body === "object" && "message" in body) {
    const message = (body as Record<string, Json>).message;
    if (typeof message === "string" && message.trim().length > 0) {
      return message;
    }
  }
  return fallback;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${path}`;

  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
      },
      ...init,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected network error";
    throw new Error(`Network error: ${message}`);
  }

  let rawBody = "";
  try {
    rawBody = await response.text();
  } catch {
    rawBody = "";
  }

  let data: unknown = undefined;
  if (rawBody) {
    try {
      data = JSON.parse(rawBody);
    } catch {
      throw new Error("Invalid JSON response from the server.");
    }
  }

  if (!response.ok) {
    const message = extractErrorMessage(
      data,
      `${response.status} ${response.statusText}`,
    );
    throw new Error(message);
  }

  return (data as T) ?? (undefined as T);
}

export async function fetchTasks() {
  return request<Task[]>("/api/tasks");
}

export async function createTask(title: string) {
  return request<Task>("/api/tasks", {
    method: "POST",
    body: JSON.stringify({ title }),
  });
}

export async function toggleTask(taskId: string) {
  return request<Task>(`/api/tasks/${taskId}/toggle`, {
    method: "PATCH",
  });
}
