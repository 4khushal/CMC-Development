'use client'

import { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react'
import { Button } from './button'
import { cn } from '@/lib/utils'

export interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: ReactNode
  type?: 'success' | 'error' | 'warning' | 'info'
  showCloseButton?: boolean
  className?: string
}

export interface ModalAction {
  label: string
  onClick: () => void
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
  className?: string
}

export interface ModalWithActionsProps extends Omit<ModalProps, 'children'> {
  message: string
  actions?: ModalAction[]
  showDefaultClose?: boolean
}

const getModalIcon = (type: ModalProps['type']) => {
  switch (type) {
    case 'success':
      return <CheckCircle className="h-6 w-6 text-green-600" />
    case 'error':
      return <AlertCircle className="h-6 w-6 text-red-600" />
    case 'warning':
      return <AlertTriangle className="h-6 w-6 text-yellow-600" />
    case 'info':
    default:
      return <Info className="h-6 w-6 text-blue-600" />
  }
}

const getModalStyles = (type: ModalProps['type']) => {
  switch (type) {
    case 'success':
      return {
        borderColor: 'border-green-200',
        bgColor: 'bg-green-50',
        titleColor: 'text-green-900'
      }
    case 'error':
      return {
        borderColor: 'border-red-200',
        bgColor: 'bg-red-50',
        titleColor: 'text-red-900'
      }
    case 'warning':
      return {
        borderColor: 'border-yellow-200',
        bgColor: 'bg-yellow-50',
        titleColor: 'text-yellow-900'
      }
    case 'info':
    default:
      return {
        borderColor: 'border-blue-200',
        bgColor: 'bg-blue-50',
        titleColor: 'text-blue-900'
      }
  }
}

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  type = 'info',
  showCloseButton = true,
  className
}: ModalProps) {
  if (!isOpen) return null

  const styles = getModalStyles(type)
  const icon = getModalIcon(type)

  const modalContent = (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className={cn(
        "relative w-full max-w-md mx-4 transform transition-all duration-300 ease-out",
        "bg-white rounded-lg shadow-xl border",
        styles.borderColor,
        className
      )}>
        {/* Header */}
        <div className={cn(
          "flex items-center justify-between p-6 border-b rounded-t-lg",
          styles.borderColor,
          styles.bgColor
        )}>
          <div className="flex items-center space-x-3">
            {icon}
            <h3 className={cn("text-lg font-semibold", styles.titleColor)}>
              {title}
            </h3>
          </div>
          {showCloseButton && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0 hover:bg-white/50"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        
        {/* Content */}
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  )

  // Render modal in portal
  if (typeof window !== 'undefined') {
    return createPortal(modalContent, document.body)
  }
  
  return null
}

export function ModalWithActions({
  isOpen,
  onClose,
  title,
  message,
  type = 'info',
  actions = [],
  showDefaultClose = true,
  className
}: ModalWithActionsProps) {
  const defaultActions: ModalAction[] = showDefaultClose 
    ? [{ label: 'Close', onClick: onClose, variant: 'outline' }]
    : []

  const allActions = [...actions, ...defaultActions]

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      type={type}
      showCloseButton={false}
      className={className}
    >
      <div className="space-y-4">
        <p className="text-gray-700 leading-relaxed">
          {message}
        </p>
        
        {allActions.length > 0 && (
          <div className="flex justify-end space-x-3 pt-4">
            {allActions.map((action, index) => (
              <Button
                key={index}
                variant={action.variant || 'default'}
                onClick={action.onClick}
                className={action.className}
              >
                {action.label}
              </Button>
            ))}
          </div>
        )}
      </div>
    </Modal>
  )
}

// Convenience components for common modal types
export function SuccessModal({
  isOpen,
  onClose,
  title = 'Success',
  message,
  actions,
  showDefaultClose = true
}: Omit<ModalWithActionsProps, 'type'>) {
  return (
    <ModalWithActions
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      message={message}
      type="success"
      actions={actions}
      showDefaultClose={showDefaultClose}
    />
  )
}

export function ErrorModal({
  isOpen,
  onClose,
  title = 'Error',
  message,
  actions,
  showDefaultClose = true
}: Omit<ModalWithActionsProps, 'type'>) {
  return (
    <ModalWithActions
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      message={message}
      type="error"
      actions={actions}
      showDefaultClose={showDefaultClose}
    />
  )
}

export function WarningModal({
  isOpen,
  onClose,
  title = 'Warning',
  message,
  actions,
  showDefaultClose = true
}: Omit<ModalWithActionsProps, 'type'>) {
  return (
    <ModalWithActions
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      message={message}
      type="warning"
      actions={actions}
      showDefaultClose={showDefaultClose}
    />
  )
}

export function InfoModal({
  isOpen,
  onClose,
  title = 'Information',
  message,
  actions,
  showDefaultClose = true
}: Omit<ModalWithActionsProps, 'type'>) {
  return (
    <ModalWithActions
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      message={message}
      type="info"
      actions={actions}
      showDefaultClose={showDefaultClose}
    />
  )
}
