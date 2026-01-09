'use client'

import { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface StatCardProps extends HTMLAttributes<HTMLDivElement> {
  title: string
  value: number | string
  icon?: React.ReactNode
  color?: 'blue' | 'purple' | 'cyan' | 'green' | 'orange' | 'pink'
  trend?: {
    value: number
    isPositive: boolean
  }
}

export function StatCard({ title, value, icon, color = 'blue', trend, className, ...props }: StatCardProps) {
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
    <div
      className={cn(
        'group relative overflow-hidden rounded-2xl border bg-gradient-to-br from-white to-gray-50 p-6',
        'transition-all duration-300 ease-out hover:scale-105 hover:shadow-medium',
        className
      )}
      {...props}
    >
      <div
        className={cn(
          'absolute right-0 top-0 h-24 w-24 rounded-bl-3xl bg-gradient-to-br opacity-10 transition-opacity duration-300 group-hover:opacity-20',
          colorStyles[color]
        )}
      />
      <div className="relative">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="mt-2 text-4xl font-bold text-gray-900">{value}</p>
            {trend && (
              <p className={cn('mt-2 flex items-center text-sm', trend.isPositive ? 'text-green-600' : 'text-red-600')}>
                <span className="mr-1">{trend.isPositive ? '↑' : '↓'}</span>
                <span>{Math.abs(trend.value)}%</span>
                <span className="ml-1 text-gray-500">vs 上周</span>
              </p>
            )}
          </div>
          {icon && (
            <div className={cn('flex h-14 w-14 items-center justify-center rounded-2xl shadow-sm', bgStyles[color])}>
              <div className={cn('text-2xl', colorStyles[color].split(' ')[0].replace('from-', 'text-'))}>
                {icon}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
