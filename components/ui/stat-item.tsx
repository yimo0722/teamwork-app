'use client'

import { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface StatItemProps extends HTMLAttributes<HTMLDivElement> {
  label: string
  value: number
  icon?: React.ReactNode
  color?: 'blue' | 'purple' | 'cyan' | 'green' | 'orange' | 'pink'
}

export function StatItem({ label, value, icon, color = 'blue', className, ...props }: StatItemProps) {
  const colorStyles = {
    blue: 'from-blue-500 to-blue-600',
    purple: 'from-purple-500 to-purple-600',
    cyan: 'from-cyan-500 to-cyan-600',
    green: 'from-green-500 to-green-600',
    orange: 'from-orange-500 to-orange-600',
    pink: 'from-pink-500 to-pink-600',
  }

  const bgStyles = {
    blue: 'bg-blue-50',
    purple: 'bg-purple-50',
    cyan: 'bg-cyan-50',
    green: 'bg-green-50',
    orange: 'bg-orange-50',
    pink: 'bg-pink-50',
  }

  return (
    <div className={cn('flex items-center space-x-4 p-4 rounded-xl', bgStyles[color], className)} {...props}>
      {icon && (
        <div className={cn('flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-sm')}>
          <div className={cn('text-xl', {
            'text-blue-500': color === 'blue',
            'text-purple-500': color === 'purple',
            'text-cyan-500': color === 'cyan',
            'text-green-500': color === 'green',
            'text-orange-500': color === 'orange',
            'text-pink-500': color === 'pink',
          })}>
            {icon}
          </div>
        </div>
      )}
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-600">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  )
}
