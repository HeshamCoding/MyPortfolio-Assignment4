import Contact from '../models/contact.model.js'
import { createCrudController, newestCreatedFirst } from './crud.controller.js'

// Only these fields can be set from a request body
const pickFields = (body = {}) => {
    const { firstname, lastname, email, contactNumber, message } = body
    return { firstname, lastname, email, contactNumber, message }
}

export default createCrudController({
    Model: Contact,
    key: 'contact',
    label: 'Contact',
    pickFields,
    sortList: newestCreatedFirst,
})
