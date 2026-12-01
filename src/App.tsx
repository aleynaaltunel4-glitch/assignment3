import { useReducer, type Dispatch } from 'react'
import {
  initialState,
  taskReducer,
  type Action,
  type Filter,
  type Task,
} from './taskReducer'
import { countByFilter, FILTERS, filterTasks } from './filter'
import TaskRow from './TaskRow'

const FILTER_LABELS: Record<Filter, string> = {
  all: 'All',
  todo: 'To do',
  'in-progress': 'In progress',
  done: 'Done',
}

function AddForm({ dispatch }: { dispatch: Dispatch<Action> }) {
  function addTask(formData: FormData) {
    const title = String(formData.get('title') ?? '').trim()
    if (title) dispatch({ type: 'add', id: crypto.randomUUID(), title })
  }
  return (
    <form action={addTask}>
      <input name="title" placeholder="New task" />
      <button type="submit">Add</button>
    </form>
  )
}

function FilterBar({
  activeFilter,
  counts,
  dispatch,
}: {
  activeFilter: Filter
  counts: Record<Filter, number>
  dispatch: Dispatch<Action>
}) {
  return (
    <div role="group" aria-label="Task filters">
      {FILTERS.map((f) => {
        const isActive = f === activeFilter
        return (
          <button
            key={f}
            type="button"
            aria-pressed={isActive}
            onClick={() => dispatch({ type: 'setFilter', filter: f })}
            style={
              isActive
                ? { fontWeight: 'bold', textDecoration: 'underline' }
                : undefined
            }
          >
            {FILTER_LABELS[f]} ({counts[f]})
          </button>
        )
      })}
    </div>
  )
}

function TaskList({
  tasks,
  dispatch,
}: {
  tasks: Task[]
  dispatch: Dispatch<Action>
}) {
  if (tasks.length === 0) {
    return <p>No tasks here.</p>
  }

  return (
    <ul>
      {tasks.map((t) => (
        <TaskRow
          key={t.id}
          task={t}
          onNext={() => dispatch({ type: 'advance', id: t.id })}
          onDelete={() => dispatch({ type: 'remove', id: t.id })}
        />
      ))}
    </ul>
  )
}

export default function App() {
  const [state, dispatch] = useReducer(taskReducer, initialState)

  const visibleTasks = filterTasks(state.tasks, state.filter)
  const counts = countByFilter(state.tasks)

  return (
    <main>
      <h1>Task Manager</h1>
      <AddForm dispatch={dispatch} />
      <FilterBar
        activeFilter={state.filter}
        counts={counts}
        dispatch={dispatch}
      />
      <TaskList tasks={visibleTasks} dispatch={dispatch} />
      <div>
        <button
          type="button"
          onClick={() => dispatch({ type: 'clearDone' })}
        >
          Clear done
        </button>
        <button
          type="button"
          disabled={state.past.length === 0}
          onClick={() => dispatch({ type: 'undo' })}
        >
          Undo
        </button>
      </div>
    </main>
  )
}