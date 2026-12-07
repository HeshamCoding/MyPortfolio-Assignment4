import { createModel } from '../db/model.js'
import { emailRule } from '../db/schema.js'

// "qualifications" collection
const QualificationSchema = {
    title: { trim: true, required: 'Title is required' },
    firstname: { trim: true, required: 'First name is required' },
    lastname: { trim: true, required: 'Last name is required' },
    email: { trim: true, lowercase: true, match: emailRule, required: 'Email is required' },
    completion: { type: 'date', required: 'Completion date is required' },
    description: { trim: true, required: 'Description is required' },
}

export default createModel('qualifications', QualificationSchema)
