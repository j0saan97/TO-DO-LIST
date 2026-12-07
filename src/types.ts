// Tablero: agrupa listas (en el código, "Block")
export interface BoardInfo {
  id: string
  name: string
}

export interface Block {
  id: string
  boardId: string
  name: string
  className: string
  // Color elegido por el usuario; si no hay, manda el de className
  color?: string
}

export type TaskStatus = 'pendiente' | 'en_proceso' | 'terminada'

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  pendiente: 'Pendiente',
  en_proceso: 'En proceso',
  terminada: 'Terminada',
}

export interface Task {
  id: number
  text: string
  blockId: string
  importance: number
  status: TaskStatus
  // Fechas 'AAAA-MM-DD'; null si no se han puesto
  startDate: string | null
  dueDate: string | null
  // null si no está archivada
  archivedAt: string | null
}

// Nota simple del calendario en un día concreto; no es una tarea
export interface Reminder {
  id: number
  text: string
  // 'AAAA-MM-DD'
  date: string
}

export type TaskChanges = Pick<
  Task,
  'text' | 'blockId' | 'importance' | 'startDate' | 'dueDate'
>

export const EXTRA_BLOCK_CLASSES = [
  'block-extra-1',
  'block-extra-2',
  'block-extra-3',
  'block-extra-4',
]
