'use client'

import { useContext } from 'react'
import { ModalContext } from './modal-context'

export function useModalHook() {
  const context = useContext(ModalContext)
  if (!context) {
    // Fallback to console logging if modal context is not available
    return {
      showSuccess: (title: string, message: string) => {
        console.log(`✅ ${title}: ${message}`)
      },
      showError: (title: string, message: string) => {
        console.error(`❌ ${title}: ${message}`)
      },
      showWarning: (title: string, message: string) => {
        console.warn(`⚠️ ${title}: ${message}`)
      },
      showInfo: (title: string, message: string) => {
        console.info(`ℹ️ ${title}: ${message}`)
      },
      closeModal: () => {},
      modalState: { isOpen: false, type: 'info', title: '', message: '' }
    }
  }
  return context
}
