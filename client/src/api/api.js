// All calls from React to the Express backend go through this file.
// In development, Vite forwards "/api" and "/auth" to http://localhost:3000 (see vite.config.js).

const API_BASE = import.meta.env.VITE_API_URL || ''

// Sends a request and returns the JSON response. Throws an Error with a readable message on failure.
export async function apiRequest(path, { method = 'GET', body, token } = {}) {
    const options = {
        method,
        headers: {},
        credentials: 'include',
    }

    if (body !== undefined) {
        options.headers['Content-Type'] = 'application/json'
        options.body = JSON.stringify(body)
    }

    if (token) {
        options.headers.Authorization = `Bearer ${token}`
    }

    let response
    try {
        response = await fetch(API_BASE + path, options)
    } catch {
        throw new Error('Cannot reach the server. Is the backend running?')
    }

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
        // Token missing or expired -> tell the app to sign the user out
        if (response.status === 401 && token) {
            window.dispatchEvent(new Event('auth:expired'))
        }
        const fallback =
            response.status >= 500
                ? 'Server error. Is the backend running?'
                : `Request failed (${response.status})`
        throw new Error(data.error || fallback)
    }

    return data
}

// Builds the usual CRUD calls for one resource, e.g. "/api/projects"
function createResourceApi(basePath) {
    return {
        list: (token) => apiRequest(basePath, { token }),
        get: (id, token) => apiRequest(`${basePath}/${id}`, { token }),
        create: (data, token) => apiRequest(basePath, { method: 'POST', body: data, token }),
        update: (id, data, token) =>
            apiRequest(`${basePath}/${id}`, { method: 'PUT', body: data, token }),
        remove: (id, token) => apiRequest(`${basePath}/${id}`, { method: 'DELETE', token }),
        removeAll: (token) => apiRequest(basePath, { method: 'DELETE', token }),
    }
}

export const contactApi = createResourceApi('/api/contacts')
export const projectApi = createResourceApi('/api/projects')
export const qualificationApi = createResourceApi('/api/qualifications')
export const userApi = createResourceApi('/api/users')

export const authApi = {
    signup: (data) => apiRequest('/api/users', { method: 'POST', body: data }),
    signin: (credentials) => apiRequest('/auth/signin', { method: 'POST', body: credentials }),
    signout: () => apiRequest('/auth/signout'),
}
