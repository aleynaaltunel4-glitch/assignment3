import type { Task } from './taskReducer'

type TaskRowProps = {
  task: Task
  onNext: () => void
  onDelete: () => void
}

export default function TaskRow({ task, onNext, onDelete }: TaskRowProps) {
  return (
    <li>
      <span>{task.title}</span>
      <span> ({task.status}) </span>
      <button type="button" onClick={onNext}>
        Next
      </button>
      <button type="button" onClick={onDelete}>
        Delete
      </button>
    </li>
  )
}