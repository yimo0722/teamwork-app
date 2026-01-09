'use client'

import { ReactNode } from 'react'

interface FeatureCardProps {
  title: string
  description: string
  icon: ReactNode
  href?: string
  alertMessage?: string
  bgColor: string
  hoverBgColor: string
  iconColor: string
}

export default function FeatureCard({
  title,
  description,
  icon,
  href,
  alertMessage,
  bgColor,
  hoverBgColor,
  iconColor,
}: FeatureCardProps) {
  if (href) {
    return (
      <a
        href={href}
        className="bg-white rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow cursor-pointer group"
      >
        <div className={`w-12 h-12 ${bgColor} rounded-lg flex items-center justify-center mb-4 group-hover:${hoverBgColor} transition`}>
          <div className={`w-6 h-6 ${iconColor}`}>
            {icon}
          </div>
        </div>
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <p className="text-gray-600">{description}</p>
      </a>
    )
  }

  return (
    <button
      onClick={() => alertMessage && alert(alertMessage)}
      className="bg-white rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow cursor-pointer group text-left w-full"
    >
      <div className={`w-12 h-12 ${bgColor} rounded-lg flex items-center justify-center mb-4 group-hover:${hoverBgColor} transition`}>
        <div className={`w-6 h-6 ${iconColor}`}>
          {icon}
        </div>
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </button>
  )
}
