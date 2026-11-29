import { today } from './dates'
import type { Task } from '../types'

export const isOverdue = (task: Task) =>
  task.status !== 'terminada' && task.dueDate !== null && task.dueDate < today()

// Clase CSS que colorea la tarea; vencida manda sobre en proceso
export const stateClass = (task: Task) => {
  if (task.status === 'terminada') return 'completed'
  if (isOverdue(task)) return 'overdue'
  return task.status === 'en_proceso' ? 'in-progress' : ''
}
