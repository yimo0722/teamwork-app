'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { MainLayout } from '@/components/layout/MainLayout'
import { useAuth } from '@/components/auth/AuthProvider'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  FolderKanban,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Users,
  Calendar,
  MoreVertical,
  Eye
} from 'lucide-react'
import Link from 'next/link'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface Project {
  id: string
  name: string
  description: string | null
  status: string
  created_at: string
  created_by: string
  _count?: {
    tasks: number
    members: number
  }
  creator?: {
    username: string
    avatar_url: string | null
  }
}

interface Task {
  id: string
  title: string
  status: string
  priority: string
}

export default function ProjectsPage() {
  const supabase = createClient()
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [projects, setProjects] = useState<Project[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [projectsWithTasks, setProjectsWithTasks] = useState<Record<string, Task[]>>({})

  useEffect(() => {
    if (user) {
      fetchProjects()
    }
  }, [statusFilter, user])

  const fetchProjects = async () => {
    setLoading(true)
    try {
      if (!user) return

      // 构建查询
      let query = supabase
        .from('projects')
        .select(`
          *,
          creator:created_by (username, avatar_url),
          tasks(count),
          project_members(count)
        `)
        .or(`created_by.eq.${user.id},id.in.(select project_id from project_members where user_id.eq.${user.id})`)
        .order('created_at', { ascending: false })

      // 应用状态过滤
      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter)
      }

      const { data: projectsData } = await query

      if (projectsData) {
        setProjects(projectsData as Project[])

        // 优化：一次性获取所有项目的最近任务
        const projectIds = projectsData.map((p: any) => p.id)
        if (projectIds.length > 0) {
          const { data: allTasksData } = await supabase
            .from('tasks')
            .select('*, project_id')
            .in('project_id', projectIds)
            .order('created_at', { ascending: false })

          // 在客户端按项目分组任务
          const tasksMap: Record<string, Task[]> = {}
          if (allTasksData) {
            for (const task of allTasksData as any[]) {
              if (!tasksMap[task.project_id]) {
                tasksMap[task.project_id] = []
              }
              if (tasksMap[task.project_id].length < 3) {
                tasksMap[task.project_id].push(task)
              }
            }
          }
          setProjectsWithTasks(tasksMap)
        }
      }
    } catch (error) {
      console.error('Error fetching projects:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      active: 'default',
      completed: 'secondary',
      archived: 'outline'
    }

    const labels: Record<string, string> = {
      active: '进行中',
      completed: '已完成',
      archived: '已归档'
    }

    return (
      <Badge variant={variants[status] || 'outline'}>
        {labels[status] || status}
      </Badge>
    )
  }

  const getPriorityBadge = (priority: string) => {
    const variants: Record<string, any> = {
      high: 'destructive',
      medium: 'default',
      low: 'secondary'
    }

    const labels: Record<string, string> = {
      high: '高',
      medium: '中',
      low: '低'
    }

    return (
      <Badge variant={variants[priority] || 'outline'} className="text-xs">
        {labels[priority] || priority}
      </Badge>
    )
  }

  const filteredProjects = projects.filter(project =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (project.description && project.description.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">我的项目</h1>
              <p className="text-gray-600 mt-2">管理和查看您的所有项目</p>
            </div>
            <Link href="/projects/create">
              <Button className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                新建项目
              </Button>
            </Link>
          </div>
        </div>

        {/* 搜索和过滤 */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  type="text"
                  placeholder="搜索项目..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="flex items-center gap-2">
                      <Filter className="w-4 h-4" />
                      {statusFilter === 'all' ? '全部状态' : getStatusBadge(statusFilter)}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => setStatusFilter('all')}>
                      全部状态
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter('active')}>
                      {getStatusBadge('active')}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter('completed')}>
                      {getStatusBadge('completed')}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setStatusFilter('archived')}>
                      {getStatusBadge('archived')}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 项目列表 */}
        {filteredProjects.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <FolderKanban className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {searchQuery || statusFilter !== 'all' ? '没有找到项目' : '还没有项目'}
              </h3>
              <p className="text-gray-500 mb-4">
                {searchQuery || statusFilter !== 'all'
                  ? '尝试调整搜索条件或过滤器'
                  : '创建一个新项目，开始团队协作'}
              </p>
              {!searchQuery && statusFilter === 'all' && (
                <Link href="/projects/create">
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    创建项目
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredProjects.map((project) => (
              <Card key={project.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CardTitle className="text-xl">{project.name}</CardTitle>
                        {getStatusBadge(project.status)}
                      </div>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {project.description || '暂无描述'}
                      </p>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem asChild>
                          <Link href={`/projects/${project.id}`}>
                            <Eye className="w-4 h-4 mr-2" />
                            查看详情
                          </Link>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* 项目统计 */}
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {project._count?.tasks || 0}
                      </div>
                      <div className="text-xs text-gray-500">任务</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">
                        {project._count?.members || 0}
                      </div>
                      <div className="text-xs text-gray-500">成员</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {new Date(project.created_at).toLocaleDateString('zh-CN', {
                          month: '2-digit',
                          day: '2-digit'
                        })}
                      </div>
                      <div className="text-xs text-gray-500">创建日期</div>
                    </div>
                  </div>

                  {/* 最近任务 */}
                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-medium text-gray-700">最近任务</h4>
                      <Link href={`/projects/${project.id}/tasks`}>
                        <Button variant="link" size="sm" className="h-auto p-0">
                          查看全部
                        </Button>
                      </Link>
                    </div>
                    <div className="space-y-2">
                      {projectsWithTasks[project.id]?.length === 0 ? (
                        <p className="text-sm text-gray-500">暂无任务</p>
                      ) : (
                        projectsWithTasks[project.id].slice(0, 3).map((task) => (
                          <Link
                            key={task.id}
                            href={`/projects/${project.id}/tasks`}
                            className="block p-2 rounded hover:bg-gray-50 transition-colors"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-900 line-clamp-1">{task.title}</span>
                              <div className="flex items-center gap-2">
                                {getPriorityBadge(task.priority)}
                              </div>
                            </div>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>

                  {/* 操作按钮 */}
                  <div className="mt-4 pt-4 border-t">
                    <Link href={`/projects/${project.id}`} className="block">
                      <Button className="w-full">
                        <Eye className="w-4 h-4 mr-2" />
                        查看项目详情
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </MainLayout>
  )
}
