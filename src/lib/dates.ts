// Las fechas se manejan como texto 'AAAA-MM-DD', que se puede comparar directamente
// y no cambia de día según la zona horaria

export const today = () => {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export const formatDate = (date: string) => date.split('-').reverse().join('/')

export const isInvalidRange = (start: string | null, due: string | null) =>
  start !== null && due !== null && due < start
