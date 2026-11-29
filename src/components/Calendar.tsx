import { useState } from 'react'
import { formatDate, monthDays, occursOn, today, toDateString } from '../lib/dates'
import { stateClass } from '../lib/taskState'
import { TASK_STATUS_LABELS, type BoardInfo, type Block, type Task } from '../types'

const WEEK_DAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

interface CalendarProps {
  boards: BoardInfo[]
  blocks: Block[]
  tasks: Task[]
  onOpenBoard: (id: string) => void
}

// Recordatorio con las tareas sin archivar de todos los tableros
function Calendar({ boards, blocks, tasks, onOpenBoard }: CalendarProps) {
  const [selected, setSelected] = useState(today)
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })

  // Las tareas llegan por fecha de creación: al ordenar se respeta en los empates
  const sorted = tasks
    .filter((t) => t.archivedAt === null)
    .sort((a, b) => a.importance - b.importance)
  const tasksOn = (day: string) =>
    sorted.filter((t) => occursOn(t.startDate, t.dueDate, day))

  const moveMonth = (step: number) =>
    setMonth((m) => new Date(m.getFullYear(), m.getMonth() + step, 1))

  const goToToday = () => {
    const now = new Date()
    setMonth(new Date(now.getFullYear(), now.getMonth(), 1))
    setSelected(today())
  }

  const title = month.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })
  const dayTasks = tasksOn(selected)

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
          const found = tasksOn(day)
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
              aria-label={`${formatDate(day)}: ${found.length} tarea(s)`}
              onClick={() => setSelected(day)}
            >
              <span>{date.getDate()}</span>
              {found.slice(0, 3).map((t) => (
                <span key={t.id} className={`calendar-entry ${stateClass(t)}`}>
                  {t.text}
                </span>
              ))}
              {found.length > 3 && <small>+{found.length - 3}</small>}
            </button>
          )
        })}
      </div>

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
