import { useAuthStore } from '@/store/auth'
import { authAPI } from '@/lib/auth/api'
import type { LoginRequest, RegisterRequest } from '@/lib/auth/api'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function useAuth() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const { user, token, isAuthenticated, login: setAuthState, logout: clearAuthState, updateUser } = useAuthStore()

  const login = async (credentials: LoginRequest) => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await authAPI.login(credentials)
      setAuthState(response.user, response.token)
      router.push('/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (userData: RegisterRequest) => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await authAPI.register(userData)
      setAuthState(response.user, response.token)
      router.push('/auth/verify-email')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    setIsLoading(true)

    try {
      await authAPI.logout()
    } catch (err) {
      // Continue with logout even if API call fails
      console.error('Logout API call failed:', err)
    } finally {
      clearAuthState()
      router.push('/')
      setIsLoading(false)
    }
  }

  const forgotPassword = async (email: string) => {
    setIsLoading(true)
    setError(null)

    try {
      await authAPI.forgotPassword(email)
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send reset email')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const resetPassword = async (token: string, password: string) => {
    setIsLoading(true)
    setError(null)

    try {
      await authAPI.resetPassword(token, password)
      router.push('/auth/login?message=password-reset-success')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password reset failed')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const verifyEmail = async (token: string) => {
    setIsLoading(true)
    setError(null)

    try {
      await authAPI.verifyEmail(token)
      // Update user verification status
      if (user) {
        updateUser({ ...user, emailVerified: true })
      }
      router.push('/dashboard?message=email-verified')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Email verification failed')
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const refreshToken = async () => {
    try {
      const response = await authAPI.refreshToken()
      if (user) {
        setAuthState(user, response.token)
      }
      return response.token
    } catch (err) {
      clearAuthState()
      router.push('/auth/login?message=session-expired')
      throw err
    }
  }

  return {
    // State
    user,
    token,
    isAuthenticated,
    isLoading,
    error,

    // Actions
    login,
    register,
    logout,
    forgotPassword,
    resetPassword,
    verifyEmail,
    refreshToken,
    updateUser,
    clearError: () => setError(null),
  }
}