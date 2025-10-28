'use client'

import React from 'react'
import { useAuth } from '@/lib/auth-context'
import { usePathname } from 'next/navigation'
import Navigation from '@/components/navigation'

interface ConditionalLayoutProps {
  children: React.ReactNode
}

export function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const { user, isLoading } = useAuth()
  const pathname = usePathname()

  // Debug log for authentication state
  console.log('🔐 [AUTH DEBUG] Conditional Layout:', {
    pathname,
    user: !!user,
    isLoading,
    timestamp: new Date().toISOString()
  })

  // Define auth pages that should not show navigation
  const authPages = ['/login', '/register']
  const isAuthPage = authPages.includes(pathname)

  // DO NOT redirect unauthenticated users to login - only sign out button should log users out
  // Removed auto-redirect functionality to prevent redirect on page refresh

  // For auth pages, show children without navigation (even if loading)
  if (isAuthPage) {
    return <>{children}</>
  }

  // Show loading state while checking authentication (but not on auth pages)
  if (isLoading) {
    console.log('⏳ [AUTH] Still loading auth state...')
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  // For all other pages, show navigation if user is authenticated
  if (user) {
    console.log('✅ [AUTH] User authenticated, showing navigation')
    return (
      <>
        <Navigation />
        <main>{children}</main>
      </>
    )
  }

  // If user is not authenticated and not on auth page, just show the content
  // No redirect - user can only logout via sign out button
  console.log('⚠️ [AUTH] No user authenticated, showing content without navigation')
  return <>{children}</>
}
