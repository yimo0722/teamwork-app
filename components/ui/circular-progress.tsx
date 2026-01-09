'use client'

import { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface CircularProgressProps extends HTMLAttributes<HTMLDivElement> {
  value: number
  size?: number
  strokeWidth?: number
  color?: 'blue' | 'purple' | 'cyan' | 'green' | 'orange'
  showLabel?: boolean
}

export function CircularProgress({
  value,
  size = 120,
  strokeWidth = 8,
  color = 'blue',
  showLabel = true,
  className,
  ...props
}: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (value / 100) * circumference

  const colors = {
    blue: '#2563eb',
    purple: '#8b5cf6',
    cyan: '#06b6d4',
    green: '#10b981',
    orange: '#f97316',
  }

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)} {...props}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* 背景圆环 */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {/* 进度圆环 */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colors[color]}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
          style={{
            filter: `drop-shadow(0 0 6px ${colors[color]}40)`,
          }}
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <span className="text-2xl font-bold text-gray-900">{Math.round(value)}%</span>
          </div>
        </div>
      )}
    </div>
  )
}
