'use client'

import { ReactNode } from 'react'
import { useParams } from 'next/navigation'
import { Sidebar } from './Sidebar'

interface MainLayoutProps {
  children: ReactNode
  projectName?: string
}

export function MainLayout({ children, projectName }: MainLayoutProps) {
  const params = useParams()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-cyan-50">
      <Sidebar
        projectName={projectName}
        projectId={params.id as string}
      />
      <div
        className={`transition-all duration-300`}
        style={{ marginLeft: '16rem' }}
      >
        {children}
      </div>
    </div>
  )
}
