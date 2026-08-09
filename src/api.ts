import type { Prompt, PromptDraft } from './types'

const BASE_URL =
  import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api'

export class ApiError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

async function request<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  let response: Response

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
      },
      ...options,
    })
  } catch {
    throw new ApiError(
      'Could not reach the API server. Is the backend running?',
    )
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null)

    const message =
      body?.errors?.join(', ') ??
      body?.error ??
      `Request failed (${response.status})`

    throw new ApiError(message)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

export const promptsApi = {
  list: () =>
    request<Prompt[]>('/prompts'),

  create: (draft: PromptDraft) =>
    request<Prompt>('/prompts', {
      method: 'POST',
      body: JSON.stringify(draft),
    }),

  update: (
    id: string,
    draft: PromptDraft & {
      order?: number
      favorite?: boolean
      pinned?: boolean
    },
  ) =>
    request<Prompt>(`/prompts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(draft),
    }),

  remove: (id: string) =>
    request<void>(`/prompts/${id}`, {
      method: 'DELETE',
    }),

  reorder: (orderedIds: string[]) =>
    request<Prompt[]>('/prompts/reorder', {
      method: 'PATCH',
      body: JSON.stringify({ orderedIds }),
    }),

  health: () =>
    request<{ status: string }>('/health'),
}