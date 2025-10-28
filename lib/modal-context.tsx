'use client'

import { createContext, useContext, useState, ReactNode } from 'react'
import { SuccessModal, ErrorModal, WarningModal, InfoModal, ModalAction } from '@/components/ui/modal'

export interface ModalState {
  isOpen: boolean
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message: string
  actions?: ModalAction[]
  showDefaultClose?: boolean
}

interface ModalContextType {
  showSuccess: (title: string, message: string, actions?: ModalAction[]) => void
  showError: (title: string, message: string, actions?: ModalAction[]) => void
  showWarning: (title: string, message: string, actions?: ModalAction[]) => void
  showInfo: (title: string, message: string, actions?: ModalAction[]) => void
  closeModal: () => void
  modalState: ModalState
}

export const ModalContext = createContext<ModalContextType | undefined>(undefined)

export function useModal() {
  const context = useContext(ModalContext)
  if (!context) {
    throw new Error('useModal must be used within a ModalProvider')
  }
  return context
}

interface ModalProviderProps {
  children: ReactNode
}

export function ModalProvider({ children }: ModalProviderProps) {
  const [modalState, setModalState] = useState<ModalState>({
    isOpen: false,
    type: 'info',
    title: '',
    message: '',
    actions: [],
    showDefaultClose: true
  })

  const showSuccess = (title: string, message: string, actions?: ModalAction[]) => {
    setModalState({
      isOpen: true,
      type: 'success',
      title,
      message,
      actions,
      showDefaultClose: true
    })
  }

  const showError = (title: string, message: string, actions?: ModalAction[]) => {
    setModalState({
      isOpen: true,
      type: 'error',
      title,
      message,
      actions,
      showDefaultClose: true
    })
  }

  const showWarning = (title: string, message: string, actions?: ModalAction[]) => {
    setModalState({
      isOpen: true,
      type: 'warning',
      title,
      message,
      actions,
      showDefaultClose: true
    })
  }

  const showInfo = (title: string, message: string, actions?: ModalAction[]) => {
    setModalState({
      isOpen: true,
      type: 'info',
      title,
      message,
      actions,
      showDefaultClose: true
    })
  }

  const closeModal = () => {
    setModalState(prev => ({ ...prev, isOpen: false }))
  }

  const renderModal = () => {
    const { isOpen, type, title, message, actions, showDefaultClose } = modalState

    if (!isOpen) return null

    switch (type) {
      case 'success':
        return (
          <SuccessModal
            isOpen={isOpen}
            onClose={closeModal}
            title={title}
            message={message}
            actions={actions}
            showDefaultClose={showDefaultClose}
          />
        )
      case 'error':
        return (
          <ErrorModal
            isOpen={isOpen}
            onClose={closeModal}
            title={title}
            message={message}
            actions={actions}
            showDefaultClose={showDefaultClose}
          />
        )
      case 'warning':
        return (
          <WarningModal
            isOpen={isOpen}
            onClose={closeModal}
            title={title}
            message={message}
            actions={actions}
            showDefaultClose={showDefaultClose}
          />
        )
      case 'info':
      default:
        return (
          <InfoModal
            isOpen={isOpen}
            onClose={closeModal}
            title={title}
            message={message}
            actions={actions}
            showDefaultClose={showDefaultClose}
          />
        )
    }
  }

  return (
    <ModalContext.Provider
      value={{
        showSuccess,
        showError,
        showWarning,
        showInfo,
        closeModal,
        modalState
      }}
    >
      {children}
      {renderModal()}
    </ModalContext.Provider>
  )
}
