'use client'

import { useModalHook } from './use-modal-hook'

// Utility functions to replace alert() calls with modals
export function useAlertModals() {
  const { showSuccess, showError, showWarning, showInfo } = useModalHook()

  const showSuccessAlert = (message: string, title: string = 'Success') => {
    showSuccess(title, message)
  }

  const showErrorAlert = (message: string, title: string = 'Error') => {
    showError(title, message)
  }

  const showWarningAlert = (message: string, title: string = 'Warning') => {
    showWarning(title, message)
  }

  const showInfoAlert = (message: string, title: string = 'Information') => {
    showInfo(title, message)
  }

  const showConfirmDialog = async (title: string, message: string): Promise<boolean> => {
    return new Promise((resolve) => {
      const actions = [
        {
          label: 'Cancel',
          onClick: () => resolve(false),
          variant: 'outline' as const
        },
        {
          label: 'Confirm',
          onClick: () => resolve(true),
          variant: 'destructive' as const
        }
      ]
      
      showWarning(title, message, actions)
    })
  }

  // Replace alert() calls with appropriate modals
  const replaceAlert = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    switch (type) {
      case 'success':
        showSuccessAlert(message)
        break
      case 'error':
        showErrorAlert(message)
        break
      case 'warning':
        showWarningAlert(message)
        break
      case 'info':
      default:
        showInfoAlert(message)
        break
    }
  }

  return {
    showSuccessAlert,
    showErrorAlert,
    showWarningAlert,
    showInfoAlert,
    showConfirmDialog,
    replaceAlert
  }
}

// Global alert replacement function (for backward compatibility)
export function createAlertReplacer() {
  return {
    success: (message: string) => {
      // This will be replaced by the modal system
      console.log('Success:', message)
    },
    error: (message: string) => {
      // This will be replaced by the modal system
      console.error('Error:', message)
    },
    warning: (message: string) => {
      // This will be replaced by the modal system
      console.warn('Warning:', message)
    },
    info: (message: string) => {
      // This will be replaced by the modal system
      console.info('Info:', message)
    }
  }
}
