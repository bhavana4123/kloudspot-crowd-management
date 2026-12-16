import {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react'

import type { ReactNode } from 'react'
import type { AuthContextType } from '../types/auth.types'
import { authApi } from '../api/auth.api'
import { useQueryClient } from '@tanstack/react-query'

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
)

export function AuthProvider({
  children,
}: {
  children: ReactNode
}) {
  const queryClient = useQueryClient()

  const [token, setToken] = useState<string | null>(
    () => sessionStorage.getItem('kloudspot_token')
  )

  const login = async (email: string, password: string) => {
    const response = await authApi.login({
      email,
      password,
    })

    if (
      typeof response.token !== 'string' ||
      !response.token.trim()
    ) {
      throw new Error('Invalid authentication response')
    }

    queryClient.clear()

    sessionStorage.setItem(
      'kloudspot_token',
      response.token
    )

    setToken(response.token)
  }

  const logout = () => {
    sessionStorage.removeItem('kloudspot_token')
    setToken(null)
    queryClient.clear()
  }

  useEffect(() => {
    const handleExpired = () => {
      sessionStorage.removeItem('kloudspot_token')
      setToken(null)
      queryClient.clear()
    }

    window.addEventListener('auth:expired', handleExpired)

    return () => {
      window.removeEventListener(
        'auth:expired',
        handleExpired
      )
    }
  }, [queryClient])

  return (
    <AuthContext.Provider
      value={{
        token,
        isAuthenticated: Boolean(token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used within AuthProvider'
    )
  }

  return context
}