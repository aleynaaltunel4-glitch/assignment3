// Requirement R4: pure functions only. No React in this file.
import type { Filter, Task } from './taskReducer'

export type { Filter }

export const FILTERS: Filter[] = ['all', 'todo', 'in-progress', 'done']

export function filterTasks(tasks: Task[], filter: Filter): Task[] {
  if (filter === 'all') return tasks
  return tasks.filter((t) => t.status === filter)
}

export function countByFilter(tasks: Task[]): Record<Filter, number> {
  let todo = 0
  let inProgress = 0
  let done = 0

  for (const t of tasks) {
    if (t.status === 'todo') todo += 1
    else if (t.status === 'in-progress') inProgress += 1
    else if (t.status === 'done') done += 1
  }

  return {
    all: tasks.length,
    todo,
    'in-progress': inProgress,
    done,
  }
}