import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store'
import type { FormEvent } from 'react'

type LocationState = {
  from?: {
    pathname: string
  }
}

const Login = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('ayesha@example.com')
  const [password, setPassword] = useState('password123')
  const login = useAuthStore((state) => state.login)
  const error = useAuthStore((state) => state.error)
  const clearError = useAuthStore((state) => state.clearError)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  const from = (location.state as LocationState | undefined)?.from?.pathname ?? '/'

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true })
    }
  }, [from, isAuthenticated, navigate])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    clearError()

    const success = await login(email, password)
    if (success) {
      navigate(from, { replace: true })
    }
  }

  return (
    <div className="container mx-auto flex w-full max-w-md flex-1 items-center justify-center pt-10">
      <div className="w-full rounded-lg border bg-white p-6 shadow-sm">
        <h1 className="mb-6 text-3xl font-semibold text-emerald-700">Welcome back</h1>
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <label className="grid gap-2 text-sm font-medium">
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="rounded border p-2"
              placeholder="you@example.com"
              required
            />
          </label>
          <label className="grid gap-2 text-sm font-medium">
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="rounded border p-2"
              placeholder="••••••••"
              required
            />
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            className="rounded bg-emerald-700 py-2 text-white transition hover:bg-emerald-800"
          >
            Sign in
          </button>
        </form>
      </div>
    </div>
  )
}

export default Login
