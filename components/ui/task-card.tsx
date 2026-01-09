'use client'

import { HTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface TaskCardProps extends HTMLAttributes<HTMLDivElement> {
  priority?: 'high' | 'medium' | 'low'
  title: string
  description?: string
  deadline?: string
  assignee?: {
    name: string
    avatar?: string | null
  }
  tag?: string
}

const TaskCard = forwardRef<HTMLDivElement, TaskCardProps>(
  ({ className, priority = 'medium', title, description, deadline, assignee, tag, children, ...props }, ref) => {
    const priorityStyles = {
      high: {
        dot: 'bg-red-500',
        badge: 'bg-red-100 text-red-700',
      },
      medium: {
        dot: 'bg-yellow-500',
        badge: 'bg-yellow-100 text-yellow-700',
      },
      low: {
        dot: 'bg-green-500',
        badge: 'bg-green-100 text-green-700',
      },
    }

    const priorityText = {
      high: '高',
      medium: '中',
      low: '低',
    }

    return (
      <div
        ref={ref}
        className={cn(
          'group relative overflow-hidden rounded-xl bg-white shadow-soft',
          'border border-gray-100 p-5',
          'transition-all duration-300',
          'hover:shadow-medium hover:-translate-y-1',
          'cursor-grab active:cursor-grabbing',
          className
        )}
        {...props}
      >
        <div className="absolute right-0 top-0 h-full w-1 rounded-r-lg" style={{ background: priorityStyles[priority].dot }} />
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <h4 className="flex-1 font-semibold text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
              {title}
            </h4>
          </div>

          {description && (
            <p className="text-sm text-gray-500 line-clamp-2">{description}</p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <span className={cn('px-2.5 py-1 text-xs font-semibold rounded-full', priorityStyles[priority].badge)}>
              {priorityText[priority]}优先级
            </span>
            {tag && (
              <span className="px-2.5 py-1 text-xs font-medium bg-purple-50 text-purple-700 rounded-full">
                {tag}
              </span>
            )}
          </div>

          {deadline && (
            <div className="flex items-center text-xs text-gray-500">
              <svg className="w-3.5 h-3.5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {new Date(deadline).toLocaleDateString()}
            </div>
          )}

          {assignee && (
            <div className="flex items-center pt-2 border-t border-gray-100">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                {assignee.avatar ? (
                  <img src={assignee.avatar} alt={assignee.name} className="w-8 h-8 rounded-full object-cover" />
                ) : (
                  assignee.name.charAt(0).toUpperCase()
                )}
              </div>
              <span className="ml-2 text-xs text-gray-600 font-medium">{assignee.name}</span>
            </div>
          )}

          {children}
        </div>
      </div>
    )
  }
)

TaskCard.displayName = 'TaskCard'

export { TaskCard }
