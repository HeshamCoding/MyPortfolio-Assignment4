// Simple validation, doing the same checks the old Mongoose schemas did
// (required, trim, lowercase, match, minlength, maxlength, enum, dates, defaults).

export class ValidationError extends Error {
    constructor(message) {
        super(message)
        this.name = 'ValidationError'
    }
}

// Checks "input" against "schema" and returns a clean record.
// "existing" is the current record when updating: fields not sent keep their old value.
export function applySchema(schema, input = {}, existing = {}) {
    const record = {}
    const errors = []

    for (const [field, rules] of Object.entries(schema)) {
        let value = input[field] !== undefined ? input[field] : existing[field]

        // Default value (e.g. created date, role "user")
        if ((value === undefined || value === null || value === '') && rules.default !== undefined) {
            value = typeof rules.default === 'function' ? rules.default() : rules.default
        }

        // Missing value
        if (value === undefined || value === null || value === '') {
            if (rules.required) errors.push(rules.required)
            continue
        }

        if (rules.type === 'date') {
            const date = new Date(value)
            if (Number.isNaN(date.getTime())) {
                errors.push(`Invalid value for ${field}`)
                continue
            }
            record[field] = date.toISOString()
            continue
        }

        // Strings
        if (typeof value !== 'string') value = String(value)
        if (rules.trim) value = value.trim()
        if (rules.lowercase) value = value.toLowerCase()

        if (value === '' && rules.required) {
            errors.push(rules.required)
            continue
        }
        if (rules.match && value && !rules.match[0].test(value)) errors.push(rules.match[1])
        if (rules.minlength && value.length < rules.minlength[0]) errors.push(rules.minlength[1])
        if (rules.maxlength && value.length > rules.maxlength[0]) errors.push(rules.maxlength[1])
        if (rules.enum && !rules.enum.includes(value)) errors.push(`Invalid value for ${field}`)

        record[field] = value
    }

    if (errors.length > 0) throw new ValidationError(errors.join(', '))
    return record
}

// Used by every controller: 400 for bad input, 500 for anything unexpected
export function sendError(res, err) {
    if (err instanceof ValidationError) {
        return res.status(400).json({ error: err.message })
    }
    console.error(err)
    return res.status(500).json({ error: 'Something went wrong' })
}

export const emailRule = [/.+@.+\..+/, 'Please enter a valid email address']
