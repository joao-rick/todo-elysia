export type Task = {
  id: number
  title: string
  done: boolean
  createdAt: string
  updatedAt: string
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api'

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {})
    },
    ...init
  })

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({ message: 'Erro inesperado' }))
    throw new Error(errorBody.message ?? 'Falha na requisicao')
  }

  return response.json() as Promise<T>
}

export const listTasks = () => request<Task[]>('/tasks')

export const createTask = (title: string) =>
  request<Task>('/tasks', {
    method: 'POST',
    body: JSON.stringify({ title })
  })

export const updateTask = (id: number, payload: Partial<Pick<Task, 'title' | 'done'>>) =>
  request<Task>(`/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload)
  })

export const deleteTask = (id: number) =>
  request<{ message: string }>(`/tasks/${id}`, {
    method: 'DELETE'
  })