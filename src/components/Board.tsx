import { useEffect, useRef, useState } from 'react'
import TaskForm from './TaskForm'
import BlockForm from './BlockForm'
import TaskBlock from './TaskBlock'
import BoardBar from './BoardBar'
import Calendar from './Calendar'
import * as api from '../lib/api'
import {
  EXTRA_BLOCK_CLASSES,
  type BoardInfo,
  type Block,
  type Task,
  type TaskChanges,
  type TaskStatus,
} from '../types'

const COLOR_SAVE_DELAY = 400
const HIDE_COMPLETED_KEY = 'hideCompleted'
const ACTIVE_BOARD_KEY = 'activeBoard'
const FIRST_LIST_NAME = 'Tareas pendientes'

const extraClass = (index: number) =>
  EXTRA_BLOCK_CLASSES[index % EXTRA_BLOCK_CLASSES.length]

function Board() {
  const [allTasks, setTasks] = useState<Task[]>([])
  const [allBlocks, setBlocks] = useState<Block[]>([])
  const [boards, setBoards] = useState<BoardInfo[]>([])
  const [selectedBoard, setSelectedBoard] = useState(
    () => localStorage.getItem(ACTIVE_BOARD_KEY) ?? '',
  )
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [hideCompleted, setHideCompleted] = useState(
    () => localStorage.getItem(HIDE_COMPLETED_KEY) === 'true',
  )
  const [showArchived, setShowArchived] = useState(false)
  const [view, setView] = useState<'tablero' | 'calendario'>('tablero')
  const colorTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    Promise.all([api.fetchBoards(), api.fetchBlocks(), api.fetchTasks()])
      .then(([loadedBoards, loadedBlocks, loadedTasks]) => {
        setBoards(loadedBoards)
        setBlocks(loadedBlocks)
        setTasks(loadedTasks)
      })
      .catch(() => setError('No se pudieron cargar los datos.'))
      .finally(() => setIsLoading(false))
  }, [])

  // Si el tablero guardado ya no existe, se muestra el primero
  const activeBoard = boards.find((b) => b.id === selectedBoard) ?? boards[0]
  // Listas y tareas del tablero que se está viendo
  const blocks = allBlocks.filter((b) => b.boardId === activeBoard?.id)
  const blockIds = new Set(blocks.map((b) => b.id))
  const tasks = allTasks.filter((t) => blockIds.has(t.blockId))

  const selectBoard = (id: string) => {
    localStorage.setItem(ACTIVE_BOARD_KEY, id)
    setSelectedBoard(id)
    setError('')
  }

  // Ejecuta una operación contra Supabase y avisa si falla
  const run = async (action: () => Promise<void>) => {
    setError('')
    try {
      await action()
    } catch {
      setError('No se pudo guardar el cambio. Revisa tu conexión.')
    }
  }

  const handleAdd = (newTask: TaskChanges) =>
    run(async () => {
      const task = await api.addTask(newTask)
      setTasks((prev) => [...prev, task])
    })

  // Pide el nombre de un tablero; null si se cancela o ya existe
  const askBoardName = (message: string, current = '') => {
    const name = window.prompt(message, current)?.trim()
    if (!name || name === current) return null

    const isDuplicate = boards.some(
      (b) => b.name !== current && b.name.toLowerCase() === name.toLowerCase(),
    )
    if (isDuplicate) {
      setError('Ya existe un tablero con ese nombre.')
      return null
    }
    return name
  }

  const handleAddBoard = () => {
    const name = askBoardName('Nombre del nuevo tablero:')
    if (!name) return

    return run(async () => {
      const board = await api.addBoard(name)
      setBoards((prev) => [...prev, board])
      selectBoard(board.id)
      const block = await api.addBlock(board.id, FIRST_LIST_NAME, extraClass(boards.length))
      setBlocks((prev) => [...prev, block])
    })
  }

  const handleRenameBoard = () => {
    const { id, name: current } = activeBoard
    const name = askBoardName('Nuevo nombre del tablero:', current)
    if (!name) return

    return run(async () => {
      await api.renameBoard(id, name)
      setBoards((prev) => prev.map((b) => (b.id === id ? { ...b, name } : b)))
    })
  }

  const handleDeleteBoard = () => {
    const { id, name } = activeBoard
    const question = `¿Eliminar el tablero "${name}"? Contiene ${blocks.length} lista(s) y ${tasks.length} tarea(s).`
    if (!window.confirm(question)) return

    return run(async () => {
      await api.deleteBoard(id)
      setBoards((prev) => prev.filter((b) => b.id !== id))
      setBlocks((prev) => prev.filter((b) => b.boardId !== id))
      setTasks((prev) => prev.filter((t) => !blockIds.has(t.blockId)))
    })
  }

  const handleAddBlock = (name: string) => {
    if (blocks.some((b) => b.name === name)) return

    return run(async () => {
      const block = await api.addBlock(activeBoard.id, name, extraClass(blocks.length))
      setBlocks((prev) => [...prev, block])
    })
  }

  const handleRenameBlock = (id: string) => {
    const current = blocks.find((b) => b.id === id)?.name ?? ''
    const name = window.prompt('Nuevo nombre de la lista:', current)?.trim()
    if (!name || name === current) return

    const isDuplicate = blocks.some(
      (b) => b.id !== id && b.name.toLowerCase() === name.toLowerCase(),
    )
    if (isDuplicate) {
      setError('Ya existe una lista con ese nombre.')
      return
    }

    return run(async () => {
      await api.renameBlock(id, name)
      setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, name } : b)))
    })
  }

  const handleToggleHideCompleted = () => {
    setHideCompleted((prev) => {
      localStorage.setItem(HIDE_COMPLETED_KEY, String(!prev))
      return !prev
    })
  }

  const handleDeleteBlock = (id: string) => {
    const name = blocks.find((b) => b.id === id)?.name
    const count = tasks.filter((t) => t.blockId === id).length
    const question =
      count > 0
        ? `La lista "${name}" tiene ${count} tarea(s). ¿Eliminarla junto con sus tareas?`
        : `¿Eliminar la lista "${name}"?`
    if (!window.confirm(question)) return

    return run(async () => {
      await api.deleteBlock(id)
      setBlocks((prev) => prev.filter((b) => b.id !== id))
      setTasks((prev) => prev.filter((t) => t.blockId !== id))
    })
  }

  // El selector emite muchos cambios seguidos: se pinta al momento y se guarda al parar
  const handleChangeBlockColor = (id: string, color: string) => {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, color } : b)))

    window.clearTimeout(colorTimer.current)
    colorTimer.current = window.setTimeout(
      () => run(() => api.updateBlockColor(id, color)),
      COLOR_SAVE_DELAY,
    )
  }

  const replaceTask = (updated: Task) =>
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))

  const handleSetStatus = (id: number, status: TaskStatus) => {
    const task = tasks.find((t) => t.id === id)
    if (!task) return

    // Se marca al momento y se deshace si no se pudo guardar
    replaceTask({ ...task, status })
    return run(async () => {
      try {
        await api.updateTask(id, { status })
      } catch (e) {
        setTasks((prev) =>
          prev.map((t) => (t.id === id ? { ...t, status: task.status } : t)),
        )
        throw e
      }
    })
  }

  const handleArchive = (id: number, archived: boolean) =>
    run(async () => {
      const archivedAt = archived ? new Date().toISOString() : null
      replaceTask(await api.updateTask(id, { archivedAt }))
    })

  const handleDelete = (id: number) => {
    const text = tasks.find((t) => t.id === id)?.text
    if (!window.confirm(`¿Eliminar la tarea "${text}"?`)) return

    return run(async () => {
      await api.deleteTask(id)
      setTasks((prev) => prev.filter((t) => t.id !== id))
    })
  }

  const handleEdit = (id: number, changes: TaskChanges) =>
    run(async () => {
      replaceTask(await api.updateTask(id, changes))
    })

  if (isLoading) return <p>Cargando...</p>

  const activeTasks = tasks.filter((t) => t.archivedAt === null)
  const archivedCount = tasks.length - activeTasks.length
  const completedCount = activeTasks.filter((t) => t.status === 'terminada').length
  // "Ver archivadas" muestra solo las archivadas, para recuperarlas
  const visibleTasks = showArchived
    ? tasks.filter((t) => t.archivedAt !== null)
    : activeTasks.filter((t) => !hideCompleted || t.status !== 'terminada')

  const viewSwitch = (
    <div className="board-bar view-switch">
      <nav aria-label="Vistas">
        {(['tablero', 'calendario'] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-current={view === v ? 'page' : undefined}
            onClick={() => setView(v)}
          >
            {v === 'tablero' ? 'Tablero' : 'Calendario'}
          </button>
        ))}
      </nav>
    </div>
  )

  if (view === 'calendario') {
    return (
      <>
        {error && <p className="form-error board-error">{error}</p>}
        {viewSwitch}
        <Calendar
          boards={boards}
          blocks={allBlocks}
          tasks={allTasks}
          onOpenBoard={(id) => {
            selectBoard(id)
            setView('tablero')
          }}
        />
      </>
    )
  }

  return (
    <>
      {error && <p className="form-error board-error">{error}</p>}
      {viewSwitch}
      {activeBoard && (
        <BoardBar
          boards={boards}
          activeId={activeBoard.id}
          onSelect={selectBoard}
          onAdd={handleAddBoard}
          onRename={handleRenameBoard}
          onDelete={handleDeleteBoard}
        />
      )}
      {/* La key vacía los formularios al cambiar de tablero */}
      {blocks.length > 0 && (
        <TaskForm key={`task-${activeBoard.id}`} blocks={blocks} onAdd={handleAdd} />
      )}
      {activeBoard && (
        <BlockForm
          key={`list-${activeBoard.id}`}
          blocks={blocks}
          onAddBlock={handleAddBlock}
        />
      )}
      <label className="board-filter">
        <input
          type="checkbox"
          checked={hideCompleted}
          onChange={handleToggleHideCompleted}
        />
        Ocultar completadas ({completedCount})
      </label>
      <label className="board-filter">
        <input
          type="checkbox"
          checked={showArchived}
          onChange={() => setShowArchived((prev) => !prev)}
        />
        Ver archivadas ({archivedCount})
      </label>
      <div className="board">
        {blocks.map((b) => (
          <TaskBlock
            key={b.id}
            id={b.id}
            name={b.name}
            className={b.className}
            blocks={blocks}
            tasks={visibleTasks.filter((t) => t.blockId === b.id)}
            color={b.color}
            onChangeColor={handleChangeBlockColor}
            onRenameBlock={handleRenameBlock}
            canDelete={blocks.length > 1}
            onDeleteBlock={handleDeleteBlock}
            onSetStatus={handleSetStatus}
            onArchive={handleArchive}
            onDelete={handleDelete}
            onEdit={handleEdit}
          />
        ))}
      </div>
    </>
  )
}

export default Board
