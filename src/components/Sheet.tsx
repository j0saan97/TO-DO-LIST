import { useEffect, useRef, type ReactNode } from 'react'

interface SheetProps {
  title: string
  onClose: () => void
  children: ReactNode
}

// Ventana que sube desde abajo en el móvil; en pantallas grandes queda centrada
function Sheet({ title, onClose, children }: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  // El diálogo nativo ya gestiona Escape y mantiene el foco dentro
  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  const close = () => dialogRef.current?.close()

  return (
    <dialog
      ref={dialogRef}
      className="sheet"
      aria-label={title}
      onClose={onClose}
      // Tocar el fondo oscuro (fuera del contenido) también cierra
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="sheet-content">
        <header className="sheet-header">
          <h2>{title}</h2>
          <button type="button" aria-label="Cerrar" onClick={close}>
            ✕
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}

export default Sheet
