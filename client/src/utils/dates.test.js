import { describe, expect, it } from 'vitest'
import { formatDate, formatYear, sortByCompletion, toInputDate } from './dates'

describe('date helpers', () => {
    it('converts a saved date to the YYYY-MM-DD format used by <input type="date">', () => {
        expect(toInputDate('2026-12-15T00:00:00.000Z')).toBe('2026-12-15')
        expect(toInputDate('')).toBe('')
        expect(toInputDate('not a date')).toBe('')
    })

    it('shows the same day that was saved (no "day before" timezone bug)', () => {
        expect(formatDate('2026-12-15T00:00:00.000Z')).toBe('Dec 15, 2026')
    })

    it('gets the year', () => {
        expect(formatYear('2024-01-01T00:00:00.000Z')).toBe(2024)
    })

    it('sorts by completion date, newest first, without changing the original list', () => {
        const items = [
            { title: 'old', completion: '2020-01-01' },
            { title: 'new', completion: '2026-01-01' },
            { title: 'middle', completion: '2023-01-01' },
        ]
        const sorted = sortByCompletion(items)
        expect(sorted.map((item) => item.title)).toEqual(['new', 'middle', 'old'])
        expect(items[0].title).toBe('old')
    })
})
