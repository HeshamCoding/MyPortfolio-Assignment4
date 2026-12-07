import { createModel } from '../db/model.js'
import { emailRule } from '../db/schema.js'

// "contacts" collection – messages sent from the Contact page
const ContactSchema = {
    firstname: { trim: true, required: 'First name is required' },
    lastname: { trim: true, required: 'Last name is required' },
    email: { trim: true, lowercase: true, match: emailRule, required: 'Email is required' },
    // Optional extra fields from the portfolio's Contact form
    contactNumber: { trim: true, maxlength: [30, 'Contact number is too long'] },
    message: { trim: true, maxlength: [2000, 'Message must be 2000 characters or less'] },
    created: { type: 'date', default: () => new Date() },
}

export default createModel('contacts', ContactSchema)
