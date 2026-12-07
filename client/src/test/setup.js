// Runs before every unit test file
import '@testing-library/jest-dom/vitest' // adds matchers like toBeInTheDocument()
import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

// jsdom (the fake browser used in tests) doesn't have scrollIntoView
Element.prototype.scrollIntoView = vi.fn()

afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    sessionStorage.clear()
})
