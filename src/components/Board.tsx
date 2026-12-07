import { useEffect, useRef, useState } from 'react'
import TaskForm from './TaskForm'
import BlockForm from './BlockForm'
import TaskBlock from './TaskBlock'
import BoardList from './BoardList'
import Calendar from './Calendar'
import MainMenu, { type MenuItem } from './MainMenu'
import Sheet from './Sheet'
import * as api from '../lib/api'
import {
  EXTRA_BLOCK_CLASSES,
  type BoardInfo,
  type Block,
  type Task,
  type TaskChanges,
} from '../types'

const COLOR_SAVE_DELAY = 400
const HIDE_COMPLETED_KEY = 'hideCompleted'
const ACTIVE_BOARD_KEY = 'activeBoard'
const FIRST_LIST_NAME = 'Tareas pendientes'

const extraClass = (index: number) =>
  EXTRA_BLOCK_CLASSES[index % EXTRA_BLOCK_CLASSES.length]

interface BoardProps {
  email: string
  onSignOut: () => void
}

function Board({ email, onSignOut }: BoardProps) {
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
  // La app abre en el resumen de tableros
  const [view, setView] = useState<'inicio' | 'tablero' | 'calendario'>('inicio')
  // Formulario abierto desde el menú ⋮
  const [sheet, setSheet] = useState<'tarea' | 'lista' | null>(null)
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

  const openBoard = (id: string) => {
    selectBoard(id)
    setShowArchived(false)
    setView('tablero')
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
      openBoard(board.id)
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
      setView('inicio')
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

  const boardGroups: MenuItem[][] =
    view === 'tablero' && activeBoard
      ? [
          [
            ...(blocks.length > 0
              ? [{ label: '+ Nueva tarea', onSelect: () => setSheet('tarea') }]
              : []),
            { label: '+ Nueva lista', onSelect: () => setSheet('lista') },
          ],
          [
            { label: 'Renombrar tablero', onSelect: handleRenameBoard },
            ...(boards.length > 1
              ? [{ label: 'Eliminar tablero', onSelect: handleDeleteBoard, danger: true }]
              : []),
          ],
          // Marcar una tarea ya la elimina: estos filtros solo sirven para
          // las tareas terminadas o archivadas que quedaran de antes
          [
            ...(completedCount > 0 || hideCompleted
              ? [
                  {
                    label: `Ocultar completadas (${completedCount})`,
                    onSelect: handleToggleHideCompleted,
                    checked: hideCompleted,
                  },
                ]
              : []),
            ...(archivedCount > 0 || showArchived
              ? [
                  {
                    label: `Ver archivadas (${archivedCount})`,
                    onSelect: () => setShowArchived((prev) => !prev),
                    checked: showArchived,
                  },
                ]
              : []),
          ],
        ]
      : view === 'inicio'
        ? [[{ label: '+ Nuevo tablero', onSelect: handleAddBoard }]]
        : []

  const menuGroups: MenuItem[][] = [
    ...boardGroups,
    [{ label: email }, { label: 'Cerrar sesión', onSelect: onSignOut }],
  ]

  const isBoardOpen = view === 'tablero' && activeBoard
  const title = isBoardOpen ? activeBoard.name : view === 'calendario' ? 'Calendario' : 'Tableros'

  const topBar = (
    <header className="top-bar">
      {view !== 'inicio' && (
        <button
          type="button"
          className="icon-button"
          aria-label="Volver a los tableros"
          onClick={() => setView('inicio')}
        >
          ‹
        </button>
      )}
      <h2 className="top-title">{title}</h2>
      {/* El calendario, siempre a mano */}
      {view !== 'calendario' && (
        <button
          type="button"
          className="icon-button"
          aria-label="Ver calendario"
          title="Calendario"
          onClick={() => setView('calendario')}
        >
          📅
        </button>
      )}
      <MainMenu groups={menuGroups} />
    </header>
  )

  if (view === 'calendario') {
    return (
      <>
        {topBar}
        {error && <p className="form-error board-error">{error}</p>}
        <Calendar
          boards={boards}
          blocks={allBlocks}
          tasks={allTasks}
          onOpenBoard={openBoard}
        />
      </>
    )
  }

  if (!isBoardOpen) {
    return (
      <>
        {topBar}
        {error && <p className="form-error board-error">{error}</p>}
        <BoardList
          boards={boards}
          blocks={allBlocks}
          tasks={allTasks}
          onOpen={openBoard}
          onAdd={handleAddBoard}
        />
      </>
    )
  }

  return (
    <>
      {topBar}
      {error && <p className="form-error board-error">{error}</p>}
      {/* Los filtros viven en el menú: se avisa de que la vista no es la normal */}
      {showArchived && (
        <p className="board-notice">
          Viendo tareas archivadas
          <button type="button" onClick={() => setShowArchived(false)}>
            Volver
          </button>
        </p>
      )}
      {sheet === 'tarea' && blocks.length > 0 && (
        <Sheet title="Nueva tarea" onClose={() => setSheet(null)}>
          <TaskForm
            blocks={blocks}
            onAdd={(task) => {
              handleAdd(task)
              setSheet(null)
            }}
          />
        </Sheet>
      )}
      {sheet === 'lista' && activeBoard && (
        <Sheet title="Nueva lista" onClose={() => setSheet(null)}>
          <BlockForm
            blocks={blocks}
            onAddBlock={(name) => {
              handleAddBlock(name)
              setSheet(null)
            }}
          />
        </Sheet>
      )}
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
