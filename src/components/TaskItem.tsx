import { useState } from 'react'
import DateFields from './DateFields'
import { formatDate, isInvalidRange } from '../lib/dates'
import { isOverdue, stateClass } from '../lib/taskState'
import type { Block, Task, TaskChanges } from '../types'

interface TaskItemProps {
  task: Task
  blocks: Block[]
  isTopPriority: boolean
  // Solo para recuperar tareas que se archivaron antes
  onArchive: (id: number, archived: boolean) => void
  onDelete: (id: number) => void
  onEdit: (id: number, changes: TaskChanges) => void
}

function TaskItem({
  task,
  blocks,
  isTopPriority,
  onArchive,
  onDelete,
  onEdit,
}: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [text, setText] = useState(task.text)
  const [selectedBlock, setBlock] = useState(task.blockId)
  // Si el bloque elegido se ha eliminado, volvemos al de la tarea
  const blockId = blocks.some((b) => b.id === selectedBlock)
    ? selectedBlock
    : task.blockId
  const [importance, setImportance] = useState(task.importance)
  const [startDate, setStartDate] = useState(task.startDate)
  const [dueDate, setDueDate] = useState(task.dueDate)

  const isDone = task.status === 'terminada'
  const isArchived = task.archivedAt !== null
  const overdue = isOverdue(task)

  const handleSave = () => {
    const trimmed = text.trim()
    if (!trimmed || isInvalidRange(startDate, dueDate)) return

    onEdit(task.id, { text: trimmed, blockId, importance, startDate, dueDate })
    setIsEditing(false)
  }

  const handleStartEditing = () => {
    setText(task.text)
    setBlock(task.blockId)
    setImportance(task.importance)
    setStartDate(task.startDate)
    setDueDate(task.dueDate)
    setIsEditing(true)
  }

  if (isEditing) {
    return (
      <li className="task-item editing">
        <input value={text} onChange={(e) => setText(e.target.value)} />
        <select
          value={blockId}
          onChange={(e) => setBlock(e.target.value)}
        >
          {blocks.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <input
          type="number"
          min={1}
          value={importance}
          onChange={(e) =>
            setImportance(Math.max(1, Number(e.target.value) || 1))
          }
        />
        <DateFields
          startDate={startDate}
          dueDate={dueDate}
          onChangeStart={setStartDate}
          onChangeDue={setDueDate}
        />
        <div className="task-actions">
          <button
            type="button"
            onClick={handleSave}
            disabled={isInvalidRange(startDate, dueDate)}
          >
            Guardar
          </button>
          <button type="button" onClick={() => setIsEditing(false)}>
            Cancelar
          </button>
        </div>
      </li>
    )
  }

  return (
    <li
      className={`task-item ${stateClass(task)}${isTopPriority ? ' top-priority' : ''}${
        isArchived ? ' archived' : ''
      }`}
    >
      <label className="task-check">
        {/* Marcar la tarea la elimina, tras confirmarlo; si se cancela, queda igual */}
        <input
          type="checkbox"
          aria-label={`Terminar y eliminar "${task.text}"`}
          checked={isDone}
          onChange={() => onDelete(task.id)}
        />
        <span className="task-text">{task.text}</span>
      </label>
      <span className="task-importance">#{task.importance}</span>
      {(task.startDate || task.dueDate) && (
        <p className="task-dates">
          {task.startDate && <span>Inicio {formatDate(task.startDate)}</span>}
          {task.dueDate && (
            <span className="task-due">
              {overdue ? 'Vencida' : 'Máx.'} {formatDate(task.dueDate)}
            </span>
          )}
        </p>
      )}
      <div className="task-actions">
        <button type="button" onClick={handleStartEditing}>
          Editar
        </button>
        {isArchived && (
          <button type="button" onClick={() => onArchive(task.id, false)}>
            Recuperar
          </button>
        )}
      </div>
    </li>
  )
}

export default TaskItem
