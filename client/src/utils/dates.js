// Dates are saved as midnight UTC, so we read them in UTC to avoid showing the day before.

// "2026-12-15T00:00:00.000Z" -> "2026-12-15" (for <input type="date">)
export function toInputDate(value) {
    if (!value) return ''
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10)
}

// "2026-12-15T00:00:00.000Z" -> "Dec 15, 2026"
export function formatDate(value) {
    if (!value) return ''
    return new Date(value).toLocaleDateString('en-CA', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
    })
}

// "2026-12-15T00:00:00.000Z" -> "2026"
export function formatYear(value) {
    return value ? new Date(value).getUTCFullYear() : ''
}

// Newest completion date first
export function sortByCompletion(items) {
    return [...items].sort((a, b) => new Date(b.completion) - new Date(a.completion))
}
