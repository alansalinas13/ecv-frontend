export const weekDays = [
    [1, 'lunes'],
    [2, 'martes'],
    [3, 'miércoles'],
    [4, 'jueves'],
    [5, 'viernes'],
    [6, 'sábado'],
    [7, 'domingo'],
]

export function formatAvailableDays(days) {
    if (days == null || days.length === weekDays.length) return 'Todos los días'
    return weekDays.filter(([day]) => days.includes(day)).map(([, label]) => label).join(', ')
}
