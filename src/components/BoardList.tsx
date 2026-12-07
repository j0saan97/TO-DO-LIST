import { formatDate } from '../lib/dates'
import { isOverdue } from '../lib/taskState'
import type { Block, BoardInfo, Task } from '../types'

interface BoardListProps {
  boards: BoardInfo[]
  blocks: Block[]
  tasks: Task[]
  onOpen: (id: string) => void
  onAdd: () => void
}

// Pantalla de inicio: una tarjeta por tablero con el resumen de sus tareas
function BoardList({ boards, blocks, tasks, onOpen, onAdd }: BoardListProps) {
  const summary = (boardId: string) => {
    const blockIds = new Set(blocks.filter((b) => b.boardId === boardId).map((b) => b.id))
    const pending = tasks.filter(
      (t) => blockIds.has(t.blockId) && t.archivedAt === null && t.status !== 'terminada',
    )
    const overdue = pending.filter(isOverdue).length
    const nextDue = pending
      .map((t) => t.dueDate)
      .filter((d): d is string => d !== null)
      .sort()[0]
    return { pending: pending.length, overdue, nextDue }
  }

  return (
    <div className="board-list">
      {boards.map((b) => {
        const { pending, overdue, nextDue } = summary(b.id)
        return (
          <button
            key={b.id}
            type="button"
            className="board-card"
            onClick={() => onOpen(b.id)}
          >
            <span className="board-card-name">{b.name}</span>
            <span className="board-card-count">
              {pending === 0 ? 'Sin tareas' : `${pending} ${pending === 1 ? 'tarea' : 'tareas'}`}
            </span>
            {overdue > 0 && (
              <span className="board-card-overdue">
                {overdue} {overdue === 1 ? 'vencida' : 'vencidas'}
              </span>
            )}
            {nextDue && overdue === 0 && (
              <span className="board-card-next">Próxima: {formatDate(nextDue)}</span>
            )}
          </button>
        )
      })}
      <button type="button" className="board-card board-card-add" onClick={onAdd}>
        + Nuevo tablero
      </button>
    </div>
  )
}

export default BoardList
