'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Home,
  FolderKanban,
  Users,
  FileText,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

interface SidebarProps {
  projectName?: string
  projectId?: string
}

export function Sidebar({ projectName, projectId }: SidebarProps) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [showLogoutDialog, setShowLogoutDialog] = useState(false)
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/auth/signin'
  }

  const handleLogoutClick = () => {
    setShowLogoutDialog(true)
  }

  const confirmLogout = async () => {
    await handleLogout()
    setShowLogoutDialog(false)
  }

  const cancelLogout = () => {
    setShowLogoutDialog(false)
  }

  const mainNavItems = [
    { href: '/home', icon: Home, label: '首页' },
    { href: '/settings', icon: Settings, label: '设置' },
  ]

  const projectNavItems = projectId ? [
    { href: `/projects/${projectId}`, icon: FileText, label: '项目详情' },
    { href: `/projects/${projectId}/tasks`, icon: FolderKanban, label: '任务' },
    { href: `/projects/${projectId}/files`, icon: FileText, label: '文件' },
    { href: `/projects/${projectId}/messages`, icon: Users, label: '消息' },
    { href: `/projects/${projectId}/analytics`, icon: BarChart3, label: '分析' },
    { href: `/projects/${projectId}/settings`, icon: Settings, label: '项目设置' },
  ] : []

  return (
    <div
      className={`fixed left-0 top-0 h-screen bg-gradient-to-b from-blue-600 to-purple-600 text-white transition-all duration-300 z-50 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-white/20">
        {!collapsed && (
          <Link href="/home" className="text-2xl font-bold">
            TeamWork
          </Link>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 hover:bg-white/10 rounded-lg transition-colors"
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        {/* Main Navigation */}
        <div className="space-y-1 px-3">
          {mainNavItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-white/20 shadow-lg scale-105'
                    : 'hover:bg-white/10'
                }`}
                title={collapsed ? item.label : ''}
              >
                <Icon size={20} className="flex-shrink-0" />
                {!collapsed && (
                  <span className="font-medium">{item.label}</span>
                )}
              </Link>
            )
          })}
        </div>

        {/* Project Navigation */}
        {projectNavItems.length > 0 && (
          <div className="mt-6">
            {!collapsed && (
              <div className="px-6 py-2 text-sm font-medium text-white/80">
                {projectName || '项目导航'}
              </div>
            )}
            <div className="space-y-1 px-3 mt-2">
              {projectNavItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                      isActive
                        ? 'bg-white/20 shadow-lg scale-105'
                        : 'hover:bg-white/10'
                    }`}
                    title={collapsed ? item.label : ''}
                  >
                    <Icon size={20} className="flex-shrink-0" />
                    {!collapsed && (
                      <span className="font-medium">{item.label}</span>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        )}
      </nav>

      {/* 提示框 - 只在首页显示且无项目时 */}
      {!projectId && pathname === '/home' && !collapsed && (
        <div className="mx-3 mb-3 p-3 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
          <div className="flex items-start gap-2">
            <div className="text-2xl">💡</div>
            <div className="flex-1 text-xs text-white/90 leading-relaxed">
              <p className="font-medium mb-1">导航栏初始状态</p>
              <p>请点击进入项目，导航栏会自动丰富</p>
            </div>
          </div>
        </div>
      )}

      {/* 退出按钮 */}
      <div className="border-t border-white/20 p-4">
        <button
          onClick={handleLogoutClick}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 hover:bg-white/10 w-full ${
            collapsed ? 'justify-center' : ''
          }`}
          title={collapsed ? '退出' : ''}
        >
          <LogOut size={20} className="flex-shrink-0" />
          {!collapsed && <span className="font-medium">退出</span>}
        </button>

        {/* 退出确认对话框 */}
        <Dialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>确认退出</DialogTitle>
              <DialogDescription>
                您确定要退出登录吗？
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={cancelLogout}>
                取消
              </Button>
              <Button variant="destructive" onClick={confirmLogout}>
                确认退出
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
