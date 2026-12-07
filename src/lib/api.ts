import type { BoardInfo, Block, Reminder, Task, TaskChanges, TaskStatus } from '../types'
import { supabase } from './supabase'

interface BlockRow {
  id: string
  board_id: string
  name: string
  class_name: string
  color: string | null
}

interface TaskRow {
  id: number
  text: string
  block_id: string
  importance: number
  status: TaskStatus
  start_date: string | null
  due_date: string | null
  archived_at: string | null
}

const BOARD_COLUMNS = 'id, name'
const BLOCK_COLUMNS = 'id, board_id, name, class_name, color'
const TASK_COLUMNS =
  'id, text, block_id, importance, status, start_date, due_date, archived_at'

const toBlock = (row: BlockRow): Block => ({
  id: row.id,
  boardId: row.board_id,
  name: row.name,
  className: row.class_name,
  color: row.color ?? undefined,
})

const toTask = (row: TaskRow): Task => ({
  id: row.id,
  text: row.text,
  blockId: row.block_id,
  importance: row.importance,
  status: row.status,
  startDate: row.start_date,
  dueDate: row.due_date,
  archivedAt: row.archived_at,
})

// Los campos sin definir no se envían; null borra el valor
const toTaskRow = (changes: Partial<Omit<Task, 'id'>>) => ({
  text: changes.text,
  block_id: changes.blockId,
  importance: changes.importance,
  status: changes.status,
  start_date: changes.startDate,
  due_date: changes.dueDate,
  archived_at: changes.archivedAt,
})

export async function fetchBoards(): Promise<BoardInfo[]> {
  const { data, error } = await supabase
    .from('boards')
    .select(BOARD_COLUMNS)
    .order('created_at')
    .overrideTypes<BoardInfo[], { merge: false }>()
  if (error) throw error
  return data
}

export async function addBoard(name: string): Promise<BoardInfo> {
  const { data, error } = await supabase
    .from('boards')
    .insert({ name })
    .select(BOARD_COLUMNS)
    .single()
    .overrideTypes<BoardInfo, { merge: false }>()
  if (error) throw error
  return data
}

export async function renameBoard(id: string, name: string): Promise<void> {
  const { error } = await supabase.from('boards').update({ name }).eq('id', id)
  if (error) throw error
}

// Las listas y tareas del tablero se borran en cascada en la base de datos
export async function deleteBoard(id: string): Promise<void> {
  const { error } = await supabase.from('boards').delete().eq('id', id)
  if (error) throw error
}

export async function fetchBlocks(): Promise<Block[]> {
  const { data, error } = await supabase
    .from('blocks')
    .select(BLOCK_COLUMNS)
    .order('created_at')
    .overrideTypes<BlockRow[], { merge: false }>()
  if (error) throw error
  return data.map(toBlock)
}

export async function fetchTasks(): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select(TASK_COLUMNS)
    .order('created_at')
    .overrideTypes<TaskRow[], { merge: false }>()
  if (error) throw error
  return data.map(toTask)
}

export async function addBlock(
  boardId: string,
  name: string,
  className: string,
): Promise<Block> {
  const { data, error } = await supabase
    .from('blocks')
    .insert({ board_id: boardId, name, class_name: className })
    .select(BLOCK_COLUMNS)
    .single()
    .overrideTypes<BlockRow, { merge: false }>()
  if (error) throw error
  return toBlock(data)
}

export async function renameBlock(id: string, name: string): Promise<void> {
  const { error } = await supabase.from('blocks').update({ name }).eq('id', id)
  if (error) throw error
}

export async function updateBlockColor(id: string, color: string): Promise<void> {
  const { error } = await supabase.from('blocks').update({ color }).eq('id', id)
  if (error) throw error
}

// Las tareas del bloque se borran en cascada en la base de datos
export async function deleteBlock(id: string): Promise<void> {
  const { error } = await supabase.from('blocks').delete().eq('id', id)
  if (error) throw error
}

export async function addTask(task: TaskChanges): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .insert(toTaskRow(task))
    .select(TASK_COLUMNS)
    .single()
    .overrideTypes<TaskRow, { merge: false }>()
  if (error) throw error
  return toTask(data)
}

export async function updateTask(
  id: number,
  changes: Partial<Omit<Task, 'id'>>,
): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .update(toTaskRow(changes))
    .eq('id', id)
    .select(TASK_COLUMNS)
    .single()
    .overrideTypes<TaskRow, { merge: false }>()
  if (error) throw error
  return toTask(data)
}

export async function deleteTask(id: number): Promise<void> {
  const { error } = await supabase.from('tasks').delete().eq('id', id)
  if (error) throw error
}

interface ReminderRow {
  id: number
  text: string
  remind_on: string
}

const REMINDER_COLUMNS = 'id, text, remind_on'

const toReminder = (row: ReminderRow): Reminder => ({
  id: row.id,
  text: row.text,
  date: row.remind_on,
})

export async function fetchReminders(): Promise<Reminder[]> {
  const { data, error } = await supabase
    .from('reminders')
    .select(REMINDER_COLUMNS)
    .order('created_at')
    .overrideTypes<ReminderRow[], { merge: false }>()
  if (error) throw error
  return data.map(toReminder)
}

export async function addReminder(text: string, date: string): Promise<Reminder> {
  const { data, error } = await supabase
    .from('reminders')
    .insert({ text, remind_on: date })
    .select(REMINDER_COLUMNS)
    .single()
    .overrideTypes<ReminderRow, { merge: false }>()
  if (error) throw error
  return toReminder(data)
}

export async function deleteReminder(id: number): Promise<void> {
  const { error } = await supabase.from('reminders').delete().eq('id', id)
  if (error) throw error
}
