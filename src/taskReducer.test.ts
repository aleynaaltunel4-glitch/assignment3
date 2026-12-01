import { describe, expect, it } from 'vitest'
import { initialState, taskReducer, type State, type Task } from './taskReducer'
import { countByFilter, filterTasks } from './filter'

describe('taskReducer', () => {
  it('adds a task with todo status without mutating previous state', () => {
    const prev: State = Object.freeze({
      tasks: Object.freeze([]) as unknown as Task[],
      filter: 'all',
      past: Object.freeze([]) as unknown as Task[][],
    })

    const next = taskReducer(prev, { type: 'add', id: '1', title: 'Write code' })
    expect(next.tasks).toEqual([{ id: '1', title: 'Write code', status: 'todo' }])
    expect(next.past).toEqual([[]])
    expect(prev.tasks).toEqual([])
  })

  it('advances status three times back to todo', () => {
    let state = taskReducer(initialState, { type: 'add', id: '1', title: 'Task' })
    state = taskReducer(state, { type: 'advance', id: '1' })
    expect(state.tasks[0].status).toBe('in-progress')

    state = taskReducer(state, { type: 'advance', id: '1' })
    expect(state.tasks[0].status).toBe('done')

    state = taskReducer(state, { type: 'advance', id: '1' })
    expect(state.tasks[0].status).toBe('todo')
  })

  it('removes a task and keeps unknown id safe', () => {
    const s1 = taskReducer(initialState, { type: 'add', id: '1', title: 'A' })
    const same = taskReducer(s1, { type: 'remove', id: 'missing' })
    expect(same.tasks).toEqual(s1.tasks)

    const removed = taskReducer(s1, { type: 'remove', id: '1' })
    expect(removed.tasks).toEqual([])
  })

  it('sets filter and clears done tasks while keeping filter', () => {
    let state: State = {
      tasks: [
        { id: '1', title: 'T1', status: 'todo' },
        { id: '2', title: 'T2', status: 'done' },
      ],
      filter: 'done',
      past: [],
    }
    state = taskReducer(state, { type: 'clearDone' })
    expect(state.tasks).toEqual([{ id: '1', title: 'T1', status: 'todo' }])
    expect(state.filter).toBe('done')

    const noDone = taskReducer(
      { tasks: [{ id: '1', title: 'T1', status: 'todo' }], filter: 'all', past: [] },
      { type: 'clearDone' },
    )
    expect(noDone.tasks).toHaveLength(1)
  })

  it('undoes task changes including clearDone, ignores filter change, and no-ops when empty', () => {
    const emptyUndo = taskReducer(initialState, { type: 'undo' })
    expect(emptyUndo).toEqual(initialState)

    let state = taskReducer(initialState, { type: 'add', id: '1', title: 'A' })
    state = taskReducer(state, { type: 'advance', id: '1' })
    state = taskReducer(state, { type: 'advance', id: '1' })
    state = taskReducer(state, { type: 'setFilter', filter: 'done' })
    state = taskReducer(state, { type: 'clearDone' })
    expect(state.tasks).toEqual([])

    state = taskReducer(state, { type: 'undo' })
    expect(state.tasks).toEqual([{ id: '1', title: 'A', status: 'done' }])
    expect(state.filter).toBe('done')
  })
})

describe('filterTasks and countByFilter', () => {
  const sample: Task[] = [
    { id: '1', title: 'One', status: 'todo' },
    { id: '2', title: 'Two', status: 'in-progress' },
    { id: '3', title: 'Three', status: 'done' },
    { id: '4', title: 'Four', status: 'done' },
  ]

  it('filters tasks properly including empty list', () => {
    expect(filterTasks([], 'all')).toEqual([])
    expect(filterTasks(sample, 'all')).toHaveLength(4)
    expect(filterTasks(sample, 'todo')).toHaveLength(1)
    expect(filterTasks(sample, 'in-progress')).toHaveLength(1)
    expect(filterTasks(sample, 'done')).toHaveLength(2)
  })

  it('counts tasks accurately and updates after delete', () => {
    expect(countByFilter([])).toEqual({ all: 0, todo: 0, 'in-progress': 0, done: 0 })
    expect(countByFilter(sample)).toEqual({ all: 4, todo: 1, 'in-progress': 1, done: 2 })

    const afterDelete = sample.filter((t) => t.id !== '3')
    expect(countByFilter(afterDelete)).toEqual({
      all: 3,
      todo: 1,
      'in-progress': 1,
      done: 1,
    })
  })
})