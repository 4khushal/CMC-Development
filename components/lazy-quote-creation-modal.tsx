'use client'

import { lazy, Suspense } from 'react'
import { Card, CardContent } from '@/components/ui/card'

// Lazy load the heavy quote creation modal
const QuoteCreationModal = lazy(() => import('./quote-creation-modal'))

interface LazyQuoteCreationModalProps {
  isOpen: boolean
  onClose: () => void
  opportunityId: string
  onSuccess?: () => void
}

export default function LazyQuoteCreationModal(props: LazyQuoteCreationModalProps) {
  if (!props.isOpen) return null

  return (
    <Suspense
      fallback={
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <CardContent className="p-6">
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            </CardContent>
          </Card>
        </div>
      }
    >
      <QuoteCreationModal {...props} />
    </Suspense>
  )
}
