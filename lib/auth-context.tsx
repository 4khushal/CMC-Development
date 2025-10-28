'use client'

import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react'
import { useModalHook } from './use-modal-hook'

interface User {
  id: string
  email: string
  name: string
  role: string
  brandScope: string[]
  lastLoginAt?: string
  createdAt: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
  register: (userData: any) => Promise<boolean>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [initialized, setInitialized] = useState(false)
  const { showSuccess, showError } = useModalHook()

  const getAuthToken = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_token')
    }
    return null
  }

  const setAuthToken = (token: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token)
    }
  }

  const removeAuthToken = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token')
    }
  }

  const fetchUser = useCallback(async (): Promise<User | null> => {
    const token = getAuthToken()
    if (!token) {
      console.log('No auth token found')
      return null
    }

    try {
      console.log('Fetching user data with token...')
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 8000) // 8 second timeout for better reliability

      const response = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        console.log('Auth API response not ok:', response.status, response.statusText)
        if (response.status === 401) {
          console.log('Token invalid, removing from storage')
          removeAuthToken()
        }
        throw new Error(`HTTP ${response.status}`)
      }

      const data = await response.json()
      console.log('User data fetched successfully:', data.user?.email)
      return data.user
    } catch (error) {
      console.error('Failed to fetch user:', error)
      // If it's an abort error (timeout), don't remove token
      if (error instanceof Error && error.name === 'AbortError') {
        console.log('Request timed out, keeping token for retry')
        return null
      }
      // Only remove token for authentication errors
      if (error instanceof Error && error.message.includes('401')) {
        console.log('Authentication error, removing token')
        removeAuthToken()
      }
      return null
    }
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      const result = await response.json()

      if (!response.ok) {
        showError('Login Failed', result.error || 'Invalid credentials. Please try again.')
        return false
      }

      setAuthToken(result.token)
      setUser(result.user)
      showSuccess('Login Successful', 'Welcome back! You have been successfully logged in.')
      return true
    } catch (error) {
      console.error('Login error:', error)
      showError('Login Error', 'An unexpected error occurred. Please try again.')
      return false
    }
  }

  const logout = async (): Promise<void> => {
    const token = getAuthToken()
    
    try {
      if (token) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        })
      }
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      removeAuthToken()
      setUser(null)
      showSuccess('Logged Out', 'You have been successfully logged out.')
    }
  }

  const register = async (userData: any): Promise<boolean> => {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      })

      const result = await response.json()

      if (!response.ok) {
        showError('Registration Failed', result.error || 'Failed to create account. Please try again.')
        return false
      }

      setAuthToken(result.token)
      setUser(result.user)
      showSuccess('Account Created', 'Your account has been created successfully! Welcome to the CRM system.')
      return true
    } catch (error) {
      console.error('Registration error:', error)
      showError('Registration Error', 'An unexpected error occurred. Please try again.')
      return false
    }
  }

  const refreshUser = async (): Promise<void> => {
    const userData = await fetchUser()
    setUser(userData)
  }

  useEffect(() => {
    const initializeAuth = async () => {
      console.log('Initializing auth...')
      setIsLoading(true)
      
      // Add a timeout to prevent infinite loading - increased to 10 seconds for better persistence
      const timeoutId = setTimeout(() => {
        console.log('Auth initialization timeout - setting loading to false')
        setIsLoading(false)
        setInitialized(true)
      }, 10000) // 10 second timeout to allow for slow network conditions
      
      try {
        // Check if we have a token first
        const token = getAuthToken()
        console.log('Token found:', !!token)
        
        if (!token) {
          // No token, user is not authenticated
          console.log('No token found, user not authenticated')
          setUser(null)
          setIsLoading(false)
          setInitialized(true)
          clearTimeout(timeoutId)
          return
        }

        // We have a token, try to fetch user data
        console.log('Token found, fetching user data...')
        const userData = await fetchUser()
        console.log('User data result:', !!userData)
        setUser(userData)
        setIsLoading(false)
        clearTimeout(timeoutId)
        setInitialized(true)
      } catch (error) {
        console.error('Auth initialization error:', error)
        // Only clear token if it's an authentication error
        if (error instanceof Error && error.message.includes('401')) {
          removeAuthToken()
        }
        setUser(null)
        setIsLoading(false)
        setInitialized(true)
        clearTimeout(timeoutId)
      }
    }

    // Only initialize once and if we don't already have a user
    if (!initialized && !user) {
      initializeAuth()
      // Don't set initialized here, let the function set it after completion
    } else if (user) {
      setIsLoading(false)
      setInitialized(true)
    } else if (!user && initialized) {
      // If we've initialized but no user, stop loading
      setIsLoading(false)
    }
  }, [initialized, user])

  const value: AuthContextType = {
    user,
    isLoading,
    login,
    logout,
    register,
    refreshUser,
  }

  // Debug function to clear stuck state (only in development)
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
    (window as any).clearAuthState = () => {
      console.log('Clearing auth state...')
      removeAuthToken()
      setUser(null)
      setIsLoading(false)
    }
    
    (window as any).getAuthState = () => {
      console.log('Current auth state:', {
        user: !!user,
        isLoading,
        token: !!getAuthToken()
      })
    }
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
