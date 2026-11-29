import { isInvalidRange } from '../lib/dates'

interface DateFieldsProps {
  startDate: string | null
  dueDate: string | null
  onChangeStart: (date: string | null) => void
  onChangeDue: (date: string | null) => void
}

function DateFields({ startDate, dueDate, onChangeStart, onChangeDue }: DateFieldsProps) {
  return (
    <>
      <label className="date-field">
        Inicio
        <input
          type="date"
          value={startDate ?? ''}
          onChange={(e) => onChangeStart(e.target.value || null)}
        />
      </label>
      <label className="date-field">
        Fecha máxima
        <input
          type="date"
          value={dueDate ?? ''}
          min={startDate ?? undefined}
          onChange={(e) => onChangeDue(e.target.value || null)}
        />
      </label>
      {isInvalidRange(startDate, dueDate) && (
        <p className="date-error">La fecha máxima no puede ser anterior a la de inicio</p>
      )}
    </>
  )
}

export default DateFields
