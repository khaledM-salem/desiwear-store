import { create } from 'zustand'
import Cookies from 'js-cookie'
import users from '@/data/users.json'

type UserRecord = {
  id: number
  name: string
  email: string
  password: string
}

type AuthUser = Omit<UserRecord, 'password'>

type AuthStore = {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  error: string | null
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  initialize: () => void
  clearError: () => void
}

const TOKEN_COOKIE = 'desiwear_token'
const USER_COOKIE = 'desiwear_user'

const findUser = (email: string, password?: string) => {
  const userList = users as UserRecord[]
  return userList.find((entry) => {
    if (password === undefined) {
      return entry.email.toLowerCase() === email.toLowerCase()
    }

    return (
      entry.email.toLowerCase() === email.toLowerCase() &&
      entry.password === password
    )
  })
}

const sanitizeUser = (user: UserRecord): AuthUser => ({
  id: user.id,
  name: user.name,
  email: user.email,
})

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  error: null,
  login: async (email, password) => {
    const match = findUser(email, password)

    if (!match) {
      set({ error: 'Invalid credentials. Please try again.' })
      return false
    }

    const token =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`

    const authUser = sanitizeUser(match)

    Cookies.set(TOKEN_COOKIE, token, { expires: 7, sameSite: 'strict' })
    Cookies.set(USER_COOKIE, authUser.email, { expires: 7, sameSite: 'strict' })

    set({
      user: authUser,
      token,
      isAuthenticated: true,
      error: null,
    })

    return true
  },
  logout: () => {
    Cookies.remove(TOKEN_COOKIE)
    Cookies.remove(USER_COOKIE)
    set({ user: null, token: null, isAuthenticated: false })
  },
  initialize: () => {
    const token = Cookies.get(TOKEN_COOKIE)
    const email = Cookies.get(USER_COOKIE)

    if (!token || !email) {
      return
    }

    const match = findUser(email)
    if (!match) {
      Cookies.remove(TOKEN_COOKIE)
      Cookies.remove(USER_COOKIE)
      return
    }

    set({
      user: sanitizeUser(match),
      token,
      isAuthenticated: true,
      error: null,
    })
  },
  clearError: () => {
    if (get().error) {
      set({ error: null })
    }
  },
}))

export type { AuthUser }
