import { useEffect, useRef, useState } from 'react'

export interface MenuItem {
  label: string
  // Sin acción, la entrada se muestra como texto (por ejemplo, el correo)
  onSelect?: () => void
  // Para opciones que se activan y desactivan, como los filtros
  checked?: boolean
  danger?: boolean
}

interface MainMenuProps {
  // Cada grupo se separa del siguiente con una línea
  groups: MenuItem[][]
}

function MainMenu({ groups }: MainMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  // Se cierra al tocar fuera o pulsar Escape
  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setIsOpen(false)
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const select = (item: MenuItem) => {
    setIsOpen(false)
    item.onSelect?.()
  }

  return (
    <div className="main-menu" ref={menuRef}>
      <button
        type="button"
        className="main-menu-toggle"
        aria-label="Menú"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        ⋮
      </button>
      {isOpen && (
        <div className="main-menu-list" role="menu">
          {groups
            .filter((group) => group.length > 0)
            .map((group, i) => (
              <div className="main-menu-group" role="group" key={i}>
                {group.map((item) =>
                  item.onSelect ? (
                    <button
                      key={item.label}
                      type="button"
                      role={item.checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
                      aria-checked={item.checked}
                      className={item.danger ? 'danger' : undefined}
                      onClick={() => select(item)}
                    >
                      {item.checked !== undefined && (
                        <span className="main-menu-check" aria-hidden="true">
                          {item.checked ? '✓' : ''}
                        </span>
                      )}
                      {item.label}
                    </button>
                  ) : (
                    <p key={item.label} className="main-menu-text">
                      {item.label}
                    </p>
                  ),
                )}
              </div>
            ))}
        </div>
      )}
    </div>
  )
}

export default MainMenu
