import { useEffect, useState, type FormEvent } from 'react'
import * as api from '../lib/api'
import { formatDate, monthDays, occursOn, today, toDateString } from '../lib/dates'
import { stateClass } from '../lib/taskState'
import {
  TASK_STATUS_LABELS,
  type BoardInfo,
  type Block,
  type Reminder,
  type Task,
} from '../types'

const WEEK_DAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
const MAX_ENTRIES = 3

interface CalendarProps {
  boards: BoardInfo[]
  blocks: Block[]
  tasks: Task[]
  onOpenBoard: (id: string) => void
}

// Las tareas sin archivar de todos los tableros y los recordatorios propios
function Calendar({ boards, blocks, tasks, onOpenBoard }: CalendarProps) {
  const [selected, setSelected] = useState(today)
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [reminderText, setReminderText] = useState('')
  const [reminderError, setReminderError] = useState('')

  // Se cargan aparte: si fallan, las tareas del calendario se siguen viendo
  useEffect(() => {
    api
      .fetchReminders()
      .then(setReminders)
      .catch(() => setReminderError('No se pudieron cargar los recordatorios.'))
  }, [])

  // Las tareas llegan por fecha de creación: al ordenar se respeta en los empates
  const sorted = tasks
    .filter((t) => t.archivedAt === null)
    .sort((a, b) => a.importance - b.importance)
  const tasksOn = (day: string) =>
    sorted.filter((t) => occursOn(t.startDate, t.dueDate, day))
  const remindersOn = (day: string) => reminders.filter((r) => r.date === day)

  const moveMonth = (step: number) =>
    setMonth((m) => new Date(m.getFullYear(), m.getMonth() + step, 1))

  const goToToday = () => {
    const now = new Date()
    setMonth(new Date(now.getFullYear(), now.getMonth(), 1))
    setSelected(today())
  }

  const handleAddReminder = async (e: FormEvent) => {
    e.preventDefault()
    const text = reminderText.trim()
    if (!text) return

    setReminderError('')
    try {
      const reminder = await api.addReminder(text, selected)
      setReminders((prev) => [...prev, reminder])
      setReminderText('')
    } catch {
      setReminderError('No se pudo guardar el recordatorio. Revisa tu conexión.')
    }
  }

  const handleDeleteReminder = async (reminder: Reminder) => {
    if (!window.confirm(`¿Eliminar el recordatorio "${reminder.text}"?`)) return

    setReminderError('')
    try {
      await api.deleteReminder(reminder.id)
      setReminders((prev) => prev.filter((r) => r.id !== reminder.id))
    } catch {
      setReminderError('No se pudo eliminar el recordatorio. Revisa tu conexión.')
    }
  }

  const title = month.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })
  const dayTasks = tasksOn(selected)
  const dayReminders = remindersOn(selected)

  return (
    <section className="calendar">
      <header className="calendar-header">
        <h2>{title}</h2>
        <div>
          <button type="button" aria-label="Mes anterior" onClick={() => moveMonth(-1)}>
            ‹
          </button>
          <button type="button" onClick={goToToday}>
            Hoy
          </button>
          <button type="button" aria-label="Mes siguiente" onClick={() => moveMonth(1)}>
            ›
          </button>
        </div>
      </header>

      <div className="calendar-grid">
        {WEEK_DAYS.map((d) => (
          <span key={d} className="calendar-weekday">
            {d}
          </span>
        ))}
        {monthDays(month.getFullYear(), month.getMonth()).map((date) => {
          const day = toDateString(date)
          const foundReminders = remindersOn(day)
          const foundTasks = tasksOn(day)
          // Primero los recordatorios, luego las tareas
          const entries = [
            ...foundReminders.map((r) => ({
              key: `r${r.id}`,
              text: `🔔 ${r.text}`,
              className: 'reminder',
            })),
            ...foundTasks.map((t) => ({
              key: `t${t.id}`,
              text: t.text,
              className: stateClass(t),
            })),
          ]
          const classes = [
            'calendar-day',
            date.getMonth() !== month.getMonth() && 'outside',
            day === today() && 'is-today',
            day === selected && 'selected',
          ]
          return (
            <button
              key={day}
              type="button"
              className={classes.filter(Boolean).join(' ')}
              aria-pressed={day === selected}
              aria-label={`${formatDate(day)}: ${foundReminders.length} recordatorio(s), ${foundTasks.length} tarea(s)`}
              onClick={() => setSelected(day)}
            >
              <span>{date.getDate()}</span>
              {entries.slice(0, MAX_ENTRIES).map((entry) => (
                <span key={entry.key} className={`calendar-entry ${entry.className}`}>
                  {entry.text}
                </span>
              ))}
              {entries.length > MAX_ENTRIES && <small>+{entries.length - MAX_ENTRIES}</small>}
            </button>
          )
        })}
      </div>

      <h3>Recordatorios del {formatDate(selected)}</h3>
      {reminderError && <p className="form-error board-error">{reminderError}</p>}
      {dayReminders.length > 0 && (
        <ul className="calendar-list reminder-list">
          {dayReminders.map((r) => (
            <li key={r.id} className="reminder-item">
              <span aria-hidden="true">🔔</span>
              <span className="reminder-text">{r.text}</span>
              <button
                type="button"
                aria-label={`Eliminar el recordatorio "${r.text}"`}
                onClick={() => handleDeleteReminder(r)}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      <form className="task-form reminder-form" onSubmit={handleAddReminder}>
        <input
          type="text"
          placeholder="Nuevo recordatorio..."
          maxLength={200}
          value={reminderText}
          onChange={(e) => setReminderText(e.target.value)}
        />
        <button type="submit" disabled={!reminderText.trim()}>
          Añadir
        </button>
      </form>

      <h3>Tareas del {formatDate(selected)}</h3>
      {dayTasks.length === 0 ? (
        <p>No hay tareas este día</p>
      ) : (
        <ul className="calendar-list">
          {dayTasks.map((t) => {
            const block = blocks.find((b) => b.id === t.blockId)
            const board = boards.find((b) => b.id === block?.boardId)
            return (
              <li key={t.id} className={`task-item ${stateClass(t)}`}>
                <span className="calendar-task">
                  <strong>{t.text}</strong>
                  <small>
                    {board?.name} · {block?.name} · {TASK_STATUS_LABELS[t.status]} · #
                    {t.importance}
                  </small>
                  <small>
                    {t.startDate && `Inicio ${formatDate(t.startDate)} `}
                    {t.dueDate && `Máx. ${formatDate(t.dueDate)}`}
                  </small>
                </span>
                {board && (
                  <div className="task-actions">
                    <button type="button" onClick={() => onOpenBoard(board.id)}>
                      Ir al tablero
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default Calendar
