'use client'

import { useState, useEffect, memo, useCallback } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { useAlertModals } from '@/lib/alert-utils'
import { 
  Users, 
  Building2, 
  Target, 
  FileText, 
  ShoppingCart, 
  Package, 
  BarChart3, 
  LogOut,
  Menu,
  X,
  User,
  UserCheck
} from 'lucide-react'
import { useAuth } from '@/lib/auth-context'

const navigation = [
  { name: 'Dashboard', href: '/', icon: BarChart3 },
  { name: 'Leads', href: '/leads', icon: Users },
  { name: 'Accounts', href: '/accounts', icon: Building2 },
  { name: 'Contacts', href: '/contacts', icon: UserCheck },
  { name: 'Opportunities', href: '/opportunities', icon: Target },
  { name: 'Quotes', href: '/quotes', icon: FileText },
  { name: 'Products', href: '/products', icon: Package },
]

const Navigation = memo(function Navigation() {
  const { user, isLoading, logout } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  // Debug logging for navigation
  console.log('🧭 [NAVIGATION DEBUG]', {
    pathname,
    isLoading,
    user: !!user,
    mobileMenuOpen,
    timestamp: new Date().toISOString()
  })

  const handleSignOut = useCallback(async () => {
    await logout()
    router.push('/login')
  }, [logout, router])

  if (isLoading) {
    return (
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <div className="flex-shrink-0">
              <h1 className="text-lg font-bold text-gray-900">Carlsbad CRM</h1>
            </div>
            <div className="flex-1 flex items-center justify-center px-2">
              <nav className="flex items-center space-x-1 max-w-6xl">
                {navigation.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => {
                        console.log('🖱️ [LOADING NAVIGATION CLICK]', {
                          item: item.name,
                          href: item.href,
                          currentPath: pathname,
                          timestamp: new Date().toISOString()
                        })
                      }}
                      className={`inline-flex items-center px-2 py-1.5 border-b-2 text-sm font-medium whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                        isActive
                          ? 'border-blue-500 text-gray-900 bg-blue-50'
                          : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 hover:bg-gray-50'
                      }`}
                      style={{ 
                        pointerEvents: 'auto',
                        zIndex: 10,
                        position: 'relative'
                      }}
                    >
                      <item.icon className="h-4 w-4 mr-1" />
                      {item.name}
                    </Link>
                  )
                })}
              </nav>
            </div>
            <div className="flex-shrink-0 flex items-center space-x-3">
              <div className="h-8 w-8 bg-gray-200 rounded animate-pulse" />
            </div>
          </div>
        </div>
      </header>
    )
  }

  // Allow navigation even without authentication for development
  // if (!user) {
  //   return (
  //     <header className="bg-white shadow-sm border-b">
  //       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
  //         <div className="flex justify-between items-center h-16">
  //           <div>
  //             <h1 className="text-2xl font-bold text-gray-900">Carlsbad Manufacturing CRM</h1>
  //             <p className="text-sm text-gray-500">Production-ready CRM system</p>
  //           </div>
  //           <Button asChild>
  //             <Link href="/login">Sign In</Link>
  //           </Button>
  //         </div>
  //       </div>
  //     </header>
  //   )
  // }

  return (
    <>
      {/* Mobile menu */}
      <div className={`lg:hidden ${mobileMenuOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative flex w-full max-w-xs flex-1 flex-col bg-white">
            <div className="absolute top-0 right-0 -mr-12 pt-2">
              <button
                type="button"
                className="ml-1 flex h-10 w-10 items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                <X className="h-6 w-6 text-white" />
              </button>
            </div>
            <div className="flex flex-shrink-0 items-center px-4 py-4">
              <h1 className="text-xl font-bold text-gray-900">CRM</h1>
            </div>
            <div className="mt-5 h-0 flex-1 overflow-y-auto">
              <nav className="space-y-1 px-2">
                {navigation.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => {
                        console.log('🖱️ [MOBILE NAVIGATION CLICK]', {
                          item: item.name,
                          href: item.href,
                          currentPath: pathname,
                          timestamp: new Date().toISOString()
                        })
                        setMobileMenuOpen(false)
                      }}
                      className={`group flex items-center px-3 py-2.5 text-base font-medium rounded-md transition-colors duration-200 ${
                        isActive
                          ? 'bg-gray-100 text-gray-900'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
                      {item.name}
                    </Link>
                  )
                })}
              </nav>
            </div>
            <div className="flex flex-shrink-0 border-t border-gray-200 p-4">
              <div className="flex items-center w-full">
                <div className="ml-3 flex-1 min-w-0">
                  <p className="text-base font-medium text-gray-700 truncate">{user?.email}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSignOut}
                    className="mt-2 w-full"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign out
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop navigation */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            {/* Logo */}
            <div className="flex-shrink-0">
              <h1 className="text-lg font-bold text-gray-900">Carlsbad CRM</h1>
              {/* Debug button */}
              <button 
                onClick={() => {
                  console.log('🔧 [DEBUG BUTTON CLICKED]', {
                    timestamp: new Date().toISOString(),
                    pathname
                  })
                  showErrorAlert('Debug button clicked! Navigation should be working.')
                }}
                className="ml-2 px-2 py-1 text-xs bg-red-500 text-white rounded"
              >
                DEBUG
              </button>
            </div>
            
            {/* Navigation - single line layout */}
            <div className="flex-1 flex items-center justify-center px-2">
              <nav className="flex items-center space-x-1 max-w-6xl">
                {navigation.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={(e) => {
                        console.log('🖱️ [NAVIGATION CLICK]', {
                          item: item.name,
                          href: item.href,
                          currentPath: pathname,
                          timestamp: new Date().toISOString(),
                          event: e.type,
                          target: e.target
                        })
                        // Prevent default to see if that's the issue
                        // e.preventDefault()
                      }}
                      className={`inline-flex items-center px-2 py-1.5 border-b-2 text-sm font-medium whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                        isActive
                          ? 'border-blue-500 text-gray-900 bg-blue-50'
                          : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 hover:bg-gray-50'
                      }`}
                      style={{ 
                        pointerEvents: 'auto',
                        zIndex: 10,
                        position: 'relative'
                      }}
                    >
                      <item.icon className="h-4 w-4 mr-1" />
                      {item.name}
                    </Link>
                  )
                })}
              </nav>
            </div>
            
            {/* User section - username and sign out */}
            <div className="flex-shrink-0 flex items-center space-x-3">
              {/* Username */}
              <div className="hidden lg:block">
                <span className="text-sm font-medium text-gray-700 truncate max-w-32">
                  {user?.name || user?.email || 'User'}
                </span>
              </div>
              
              {/* Sign out button with person icon */}
              <div className="hidden lg:block">
                <button
                  onClick={handleSignOut}
                  className="flex items-center space-x-1 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                  title="Sign out"
                >
                  <User className="h-4 w-4" />
                  <span>Sign out</span>
                </button>
              </div>
              
              <button
                type="button"
                className="lg:hidden rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-500"
                onClick={() => setMobileMenuOpen(true)}
              >
                <Menu className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>
      </header>
    </>
  )
})

export default Navigation
