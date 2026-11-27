import { useEffect, useState } from 'react'
import { sortByCompletion } from '../utils/dates'

// Loads a list from the API and keeps it in React state.
// Create / update / remove change the database AND the list on screen, without reloading the page.
//   resourceApi = projectApi or qualificationApi (from api.js)
//   key         = name of the record in the API response ("project" or "qualification")
//   token       = signed-in user's JWT (needed for create/update/delete)
export default function useCrudList(resourceApi, key, token) {
    const [items, setItems] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // Load once when the page opens
    useEffect(() => {
        let ignore = false
        resourceApi
            .list()
            .then((data) => {
                if (!ignore) setItems(sortByCompletion(data))
            })
            .catch((err) => {
                if (!ignore) setError(err.message)
            })
            .finally(() => {
                if (!ignore) setLoading(false)
            })
        return () => {
            ignore = true
        }
    }, [resourceApi])

    const create = async (values) => {
        const data = await resourceApi.create(values, token)
        setItems((current) => sortByCompletion([...current, data[key]]))
    }

    const update = async (id, values) => {
        const data = await resourceApi.update(id, values, token)
        setItems((current) =>
            sortByCompletion(current.map((item) => (item._id === id ? data[key] : item))),
        )
    }

    const remove = async (id) => {
        await resourceApi.remove(id, token)
        setItems((current) => current.filter((item) => item._id !== id))
    }

    const removeAll = async () => {
        await resourceApi.removeAll(token)
        setItems([])
    }

    return { items, loading, error, create, update, remove, removeAll }
}
