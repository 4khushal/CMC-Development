import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Navigation from '@/components/navigation'
import { ReactQueryProvider } from '@/lib/react-query'
import { ErrorBoundary } from '@/components/error-boundary'
import { PerformanceMonitor } from '@/components/performance-monitor'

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
          <ReactQueryProvider>
            <PerformanceMonitor />
            <Navigation />
            <main>{children}</main>
          </ReactQueryProvider>
        </ErrorBoundary>
      </body>
    </html>
  )
}
