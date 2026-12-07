import { collection } from './store.js'
import { applySchema } from './schema.js'

// Creates a model (find, create, update, remove...) for one collection,
// similar to how Mongoose models were used before.
export function createModel(collectionName, schema) {
    const records = collection(collectionName)

    return {
        find: () => records.all(),
        findById: (id) => records.findById(id),
        findOne: (test) => records.findOne(test),
        create: (input) => records.insert(applySchema(schema, input)),
        update(id, input) {
            const existing = records.findById(id)
            if (!existing) return undefined
            return records.update(id, applySchema(schema, input, existing))
        },
        remove: (id) => records.remove(id),
        removeAll: () => records.clear(),
    }
}
