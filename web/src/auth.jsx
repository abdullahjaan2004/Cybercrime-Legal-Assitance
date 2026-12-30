// Shares the logged-in user with every page: const { user, login, logout } = useAuth()
import { createContext, useContext, useEffect, useState } from 'react'
import { api, tokens } from './api.js'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(tokens.get('access')))

  // After a page reload, ask the backend who is logged in.
  useEffect(() => {
    if (!tokens.get('access')) return
    api('/auth/me/')
      .then(setUser)
      .catch((error) => {
        if (error.status === 401) tokens.clear()
      })
      .finally(() => setLoading(false))
  }, [])

  async function login(email, password) {
    const data = await api('/auth/login/', { method: 'POST', body: { email, password }, auth: false })
    tokens.save(data)
    setUser(data.user)
  }

  async function register(form) {
    await api('/auth/register/', { method: 'POST', body: form, auth: false })
    await login(form.email, form.password)
  }

  async function logout() {
    const refresh = tokens.get('refresh')
    tokens.clear()
    setUser(null)
    await api('/auth/logout/', { method: 'POST', body: { refresh }, auth: false }).catch(() => {})
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
