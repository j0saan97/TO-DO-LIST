import { useState, type FormEvent } from 'react'
import type { Block } from '../types'

interface BlockFormProps {
  blocks: Block[]
  onAddBlock: (name: string) => void
}

function BlockForm({ blocks, onAddBlock }: BlockFormProps) {
  const [name, setName] = useState('')

  const trimmed = name.trim()
  const isDuplicate = blocks.some(
    (b) => b.name.toLowerCase() === trimmed.toLowerCase(),
  )

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!trimmed || isDuplicate) return

    onAddBlock(trimmed)
    setName('')
  }

  return (
    <form className="task-form block-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Nueva lista..."
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <button type="submit" disabled={!trimmed || isDuplicate}>
        Añadir lista
      </button>
      {isDuplicate && <p className="form-error">Ya existe una lista con ese nombre</p>}
    </form>
  )
}

export default BlockForm
