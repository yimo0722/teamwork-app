'use client'

import { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface KanbanColumnProps extends HTMLAttributes<HTMLDivElement> {
  color?: 'blue' | 'purple' | 'green' | 'orange'
  title: string
  count: number
}

export function KanbanColumn({ children, color = 'blue', title, count, className, ...props }: KanbanColumnProps) {
  const colorStyles = {
    blue: 'from-blue-500/10 to-blue-600/5 border-blue-200/50',
    purple: 'from-purple-500/10 to-purple-600/5 border-purple-200/50',
    green: 'from-green-500/10 to-green-600/5 border-green-200/50',
    orange: 'from-orange-500/10 to-orange-600/5 border-orange-200/50',
  }

  const headerStyles = {
    blue: 'bg-gradient-to-r from-blue-500 to-blue-600',
    purple: 'bg-gradient-to-r from-purple-500 to-purple-600',
    green: 'bg-gradient-to-r from-green-500 to-green-600',
    orange: 'bg-gradient-to-r from-orange-500 to-orange-600',
  }

  return (
    <div
      className={cn(
        'flex h-full min-w-[320px] flex-col rounded-2xl border bg-gradient-to-br backdrop-blur-xl',
        colorStyles[color],
        className
      )}
      {...props}
    >
      <div className={cn('rounded-t-2xl px-4 py-3', headerStyles[color])}>
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-white">{title}</h3>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-sm font-semibold text-white">
            {count}
          </span>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 scrollbar-hide">
        {children}
      </div>
    </div>
  )
}
