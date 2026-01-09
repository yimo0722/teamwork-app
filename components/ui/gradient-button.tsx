'use client'

import { ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface GradientButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'warm'
  size?: 'sm' | 'md' | 'lg'
  glowing?: boolean
}

const GradientButton = forwardRef<HTMLButtonElement, GradientButtonProps>(
  ({ className, variant = 'primary', size = 'md', glowing = false, children, ...props }, ref) => {
    const variantStyles = {
      primary: 'gradient-primary text-white',
      secondary: 'gradient-secondary text-white',
      accent: 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white',
      warm: 'gradient-warm text-white',
    }

    const sizeStyles = {
      sm: 'px-4 py-2 text-sm',
      md: 'px-6 py-3 text-base',
      lg: 'px-8 py-4 text-lg',
    }

    return (
      <button
        ref={ref}
        className={cn(
          'relative overflow-hidden rounded-xl font-semibold transition-all duration-300',
          'hover:scale-105 hover:shadow-2xl active:scale-95',
          variantStyles[variant],
          sizeStyles[size],
          glowing && 'glow',
          className
        )}
        {...props}
      >
        <span className="relative z-10">{children}</span>
        {glowing && (
          <div className="absolute inset-0 bg-white/20 opacity-0 hover:opacity-100 transition-opacity duration-300" />
        )}
      </button>
    )
  }
)

GradientButton.displayName = 'GradientButton'

export { GradientButton }
