'use client'

import { ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'
import { Plus } from 'lucide-react'

interface FloatingButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  size?: 'sm' | 'md' | 'lg'
  position?: 'bottom-right' | 'top-right'
}

const FloatingButton = forwardRef<HTMLButtonElement, FloatingButtonProps>(
  ({ className, size = 'lg', position = 'bottom-right', children, ...props }, ref) => {
    const sizeStyles = {
      sm: 'h-12 w-12 p-3',
      md: 'h-14 w-14 p-3.5',
      lg: 'h-16 w-16 p-4',
    }

    const positionStyles = {
      'bottom-right': 'fixed bottom-8 right-8',
      'top-right': 'fixed top-8 right-8',
    }

    return (
      <button
        ref={ref}
        className={cn(
          'fixed bottom-8 right-8 flex items-center justify-center rounded-2xl',
          'bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500',
          'text-white shadow-2xl',
          'hover:scale-110 hover:shadow-3xl',
          'active:scale-95',
          'transition-all duration-300',
          'animate-float',
          positionStyles[position],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {children || <Plus className="w-6 h-6" />}
      </button>
    )
  }
)

FloatingButton.displayName = 'FloatingButton'

export { FloatingButton }
