import Project from '../models/project.model.js'
import { createCrudController, newestCompletionFirst } from './crud.controller.js'

// Only these fields can be set from a request body
const pickFields = (body = {}) => {
    const { title, firstname, lastname, email, completion, description } = body
    return { title, firstname, lastname, email, completion, description }
}

export default createCrudController({
    Model: Project,
    key: 'project',
    label: 'Project',
    pickFields,
    sortList: newestCompletionFirst,
})
