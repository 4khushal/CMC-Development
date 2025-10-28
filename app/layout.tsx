import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ReactQueryProvider } from '@/lib/react-query'
import { ErrorBoundary } from '@/components/error-boundary'
import { AuthProvider } from '@/lib/auth-context'
import { ModalProvider } from '@/lib/modal-context'
import { Toaster } from 'sonner'
import { ConditionalLayout } from '@/components/conditional-layout'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Carlsbad Manufacturing CRM',
  description: 'Production-ready CRM for Carlsbad Manufacturing',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ErrorBoundary>
          <AuthProvider>
            <ModalProvider>
              <ReactQueryProvider>
                <ConditionalLayout>
                  {children}
                </ConditionalLayout>
                <Toaster position="top-right" richColors />
              </ReactQueryProvider>
            </ModalProvider>
          </AuthProvider>
        </ErrorBoundary>
      </body>
    </html>
  )
}
