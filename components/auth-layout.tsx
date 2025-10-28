'use client'

import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

interface AuthLayoutProps {
  children: React.ReactNode
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  const { user, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    // If user is already logged in, redirect to dashboard
    if (!isLoading && user) {
      console.log('AuthLayout: User authenticated, redirecting to dashboard')
      router.push('/')
    }
  }, [user, isLoading, router])

  // If user is logged in, don't show auth pages
  if (user) {
    return null
  }

  // Always show auth pages for non-authenticated users, even if loading
  return <>{children}</>
}
