'use client'

import { HTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface FeatureCardProps extends HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode
  title?: string
  description?: string
  color?: 'blue' | 'purple' | 'cyan' | 'orange' | 'green' | 'pink'
  onClick?: () => void
}

const FeatureCard = forwardRef<HTMLDivElement, FeatureCardProps>(
  ({ className, icon, title, description, color = 'blue', onClick, children, ...props }, ref) => {
    const colorStyles = {
      blue: 'from-blue-500/10 to-blue-600/5 border-blue-200/50 hover:border-blue-400/50',
      purple: 'from-purple-500/10 to-purple-600/5 border-purple-200/50 hover:border-purple-400/50',
      cyan: 'from-cyan-500/10 to-cyan-600/5 border-cyan-200/50 hover:border-cyan-400/50',
      orange: 'from-orange-500/10 to-orange-600/5 border-orange-200/50 hover:border-orange-400/50',
      green: 'from-green-500/10 to-green-600/5 border-green-200/50 hover:border-green-400/50',
      pink: 'from-pink-500/10 to-pink-600/5 border-pink-200/50 hover:border-pink-400/50',
    }

    const iconBgStyles = {
      blue: 'bg-blue-500/10',
      purple: 'bg-purple-500/10',
      cyan: 'bg-cyan-500/10',
      orange: 'bg-orange-500/10',
      green: 'bg-green-500/10',
      pink: 'bg-pink-500/10',
    }

    return (
      <div
        ref={ref}
        onClick={onClick}
        className={cn(
          'group relative overflow-hidden rounded-2xl border bg-gradient-to-br p-6',
          'transition-all duration-300 ease-out',
          'hover:scale-105 hover:shadow-medium',
          colorStyles[color],
          className
        )}
        {...props}
      >
        {icon && (
          <div className={cn('mb-4 flex h-12 w-12 items-center justify-center rounded-xl', iconBgStyles[color])}>
            {icon}
          </div>
        )}
        {title && <h3 className="mb-2 text-xl font-bold text-gray-900">{title}</h3>}
        {description && <p className="text-sm text-gray-600">{description}</p>}
        {children}
      </div>
    )
  }
)

FeatureCard.displayName = 'FeatureCard'

export { FeatureCard }
