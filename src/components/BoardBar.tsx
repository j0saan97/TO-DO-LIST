import type { BoardInfo } from '../types'

interface BoardBarProps {
  boards: BoardInfo[]
  activeId: string
  onSelect: (id: string) => void
}

// Solo las pestañas de los tableros; las acciones están en el menú ⋮
function BoardBar({ boards, activeId, onSelect }: BoardBarProps) {
  return (
    <nav className="board-tabs" aria-label="Tableros">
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
    </nav>
  )
}

export default BoardBar
