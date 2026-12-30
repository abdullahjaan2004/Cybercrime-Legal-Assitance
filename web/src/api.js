// Every call to the backend goes through api().
// Example: const reports = await api('/reports/')
//          await api('/reports/', { method: 'POST', body: { title: 'Fraud' } })

// Tokens are kept until the browser tab is closed.
export const tokens = {
  get: (name) => sessionStorage.getItem(name),
  save: ({ access, refresh }) => {
    if (access) sessionStorage.setItem('access', access)
    if (refresh) sessionStorage.setItem('refresh', refresh)
  },
  clear: () => {
    sessionStorage.removeItem('access')
    sessionStorage.removeItem('refresh')
  },
}

export class ApiError extends Error {
  constructor(status, data) {
    super(data?.detail || 'Something went wrong. Please try again.')
    this.status = status
    this.fields = data || {} // for example { email: ['Already used'] }
  }
}

async function send(path, { method = 'GET', body, auth = true }) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (auth && tokens.get('access')) headers.Authorization = `Bearer ${tokens.get('access')}`
  try {
    return await fetch(`/api${path}`, { method, headers, body: body && JSON.stringify(body) })
  } catch {
    throw new ApiError(0, { detail: 'Cannot reach the server. Is the backend running?' })
  }
}

// The access token lasts 15 minutes. This gets a new one without a new login.
let refreshing = null
function refreshAccess() {
  refreshing ??= send('/auth/refresh/', {
    method: 'POST',
    body: { refresh: tokens.get('refresh') },
    auth: false,
  })
    .then(async (response) => {
      if (response.ok) tokens.save(await response.json())
      return response.ok
    })
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

export async function api(path, options = {}) {
  let response = await send(path, options)
  if (response.status === 401 && options.auth !== false && tokens.get('refresh')) {
    if (await refreshAccess()) response = await send(path, options)
  }
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    if (response.status >= 500) {
      throw new ApiError(response.status, { detail: 'The server has a problem. Check that Django is running.' })
    }
    throw new ApiError(response.status, data)
  }
  return data
}
