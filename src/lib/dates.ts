// Las fechas se manejan como texto 'AAAA-MM-DD', que se puede comparar directamente
// y no cambia de día según la zona horaria

export const toDateString = (date: Date) => {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export const today = () => toDateString(new Date())

// Con las dos fechas, todo el periodo; con una sola, ese día
export const occursOn = (start: string | null, due: string | null, day: string) =>
  start && due ? start <= day && day <= due : (start ?? due) === day

// Semanas completas (de lunes a domingo) que cubren el mes
export const monthDays = (year: number, month: number) => {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7
  const length = new Date(year, month + 1, 0).getDate()
  const cells = Math.ceil((offset + length) / 7) * 7
  return Array.from({ length: cells }, (_, i) => new Date(year, month, i - offset + 1))
}

export const formatDate = (date: string) => date.split('-').reverse().join('/')

export const isInvalidRange = (start: string | null, due: string | null) =>
  start !== null && due !== null && due < start
