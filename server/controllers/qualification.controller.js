import Qualification from '../models/qualification.model.js'
import { createCrudController, newestCompletionFirst } from './crud.controller.js'

// Only these fields can be set from a request body
const pickFields = (body = {}) => {
    const { title, firstname, lastname, email, completion, description } = body
    return { title, firstname, lastname, email, completion, description }
}

export default createCrudController({
    Model: Qualification,
    key: 'qualification',
    label: 'Qualification',
    pickFields,
    sortList: newestCompletionFirst,
})
