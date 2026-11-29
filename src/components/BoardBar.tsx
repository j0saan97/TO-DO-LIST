import type { BoardInfo } from '../types'

interface BoardBarProps {
  boards: BoardInfo[]
  activeId: string
  onSelect: (id: string) => void
  onAdd: () => void
  onRename: () => void
  onDelete: () => void
}

function BoardBar({ boards, activeId, onSelect, onAdd, onRename, onDelete }: BoardBarProps) {
  return (
    <div className="board-bar">
      <nav aria-label="Tableros">
        {boards.map((b) => (
          <button
            key={b.id}
            type="button"
            aria-current={b.id === activeId ? 'page' : undefined}
            onClick={() => onSelect(b.id)}
          >
            {b.name}
          </button>
        ))}
        <button type="button" onClick={onAdd}>
          + Tablero
        </button>
      </nav>
      <div className="board-bar-actions">
        <button type="button" onClick={onRename}>
          Renombrar tablero
        </button>
        {boards.length > 1 && (
          <button type="button" onClick={onDelete}>
            Eliminar tablero
          </button>
        )}
      </div>
    </div>
  )
}

export default BoardBar
