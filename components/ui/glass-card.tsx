'use client'

import { HTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'dark' | 'colored'
  intensity?: 'light' | 'medium' | 'heavy'
}

const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, variant = 'default', intensity = 'medium', children, ...props }, ref) => {
    const variantStyles = {
      default: 'bg-white/60 border-white/20',
      dark: 'bg-black/30 border-white/10',
      colored: 'bg-white/40 border-blue-500/20',
    }

    const intensityStyles = {
      light: 'backdrop-blur-sm shadow-soft',
      medium: 'backdrop-blur-xl shadow-medium',
      heavy: 'backdrop-blur-2xl shadow-large',
    }

    return (
      <div
        ref={ref}
        className={cn(
          'rounded-2xl border',
          variantStyles[variant],
          intensityStyles[intensity],
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)

GlassCard.displayName = 'GlassCard'

export { GlassCard }
