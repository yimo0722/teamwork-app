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
  Users,
  Search,
  Mail,
  Calendar,
  User,
  FolderKanban,
  Shield,
  MoreVertical
} from 'lucide-react'
import Link from 'next/link'

interface TeamMember {
  user_id: string
  role: string
  profiles: {
    username: string
    email: string
    avatar_url: string | null
    created_at: string
  }
  projects: Array<{
    id: string
    name: string
    role: string
  }>
  _stats?: {
    totalTasks: number
    completedTasks: number
    inProgressTasks: number
  }
}

export default function TeamPage() {
  const supabase = createClient()
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [members, setMembers] = useState<TeamMember[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('all')

  useEffect(() => {
    if (user) {
      fetchTeamMembers()
    }
  }, [roleFilter, user])

  const fetchTeamMembers = async () => {
    setLoading(true)
    try {
      if (!user) return

      // 获取用户所在的所有项目
      const { data: userProjects } = await supabase
        .from('projects')
        .select('id')
        .or(`created_by.eq.${user.id},id.in.(select project_id from project_members where user_id.eq.${user.id})`)

      const projectIds = userProjects?.map(p => p.id) || []

      if (projectIds.length === 0) {
        setLoading(false)
        return
      }

      // 获取所有项目中的成员
      const { data: membersData } = await supabase
        .from('project_members')
        .select(`
          user_id,
          role,
          profiles:user_id (
            username,
            email,
            avatar_url,
            created_at
          ),
          projects:project_id (
            id,
            name
          )
        `)
        .in('project_id', projectIds)

      if (!membersData) {
        setLoading(false)
        return
      }

      // 按用户聚合数据
      const membersMap = new Map<string, TeamMember>()

      for (const memberData of membersData as any[]) {
        const userId = memberData.user_id

        if (!membersMap.has(userId)) {
          membersMap.set(userId, {
            user_id: userId,
            role: memberData.role,
            profiles: memberData.profiles,
            projects: [],
            _stats: {
              totalTasks: 0,
              completedTasks: 0,
              inProgressTasks: 0
            }
          })
        }

        const member = membersMap.get(userId)!
        member.projects.push({
          id: memberData.projects.id,
          name: memberData.projects.name,
          role: memberData.role
        })
      }

      // 计算每个成员的任务统计 - 使用一次查询获取所有任务
      const membersWithStats = Array.from(membersMap.values())
      const allProjectIds = membersWithStats.flatMap(m => m.projects.map(p => p.id))

      if (allProjectIds.length > 0) {
        const { data: allTasksData } = await supabase
          .from('tasks')
          .select('id, status, assignee_id, project_id')
          .in('project_id', allProjectIds)

        // 在客户端计算每个成员的统计
        if (allTasksData) {
          const tasksByMember = new Map<string, any[]>()
          const tasksByProject = new Map<string, any[]>()

          for (const task of allTasksData) {
            // 按成员分组
            if (!tasksByMember.has(task.assignee_id)) {
              tasksByMember.set(task.assignee_id, [])
            }
            tasksByMember.get(task.assignee_id)!.push(task)

            // 按项目分组
            if (!tasksByProject.has(task.project_id)) {
              tasksByProject.set(task.project_id, [])
            }
            tasksByProject.get(task.project_id)!.push(task)
          }

          // 为每个成员分配统计数据
          for (const member of membersWithStats) {
            // 获取该成员分配的任务
            const assignedTasks = tasksByMember.get(member.user_id) || []

            // 获取该成员参与的项目中的所有任务
            const projectTasks = member.projects
              .flatMap(p => tasksByProject.get(p.id) || [])

            // 合并去重
            const allMemberTasks = [...new Map([...assignedTasks, ...projectTasks].map(t => [t.id, t])).values()]

            member._stats!.totalTasks = allMemberTasks.length
            member._stats!.completedTasks = allMemberTasks.filter(t => t.status === 'completed').length
            member._stats!.inProgressTasks = allMemberTasks.filter(t => t.status === 'in_progress').length
          }
        }
      }

      setMembers(membersWithStats)
    } catch (error) {
      console.error('Error fetching team members:', error)
    } finally {
      setLoading(false)
    }
  }

  const getRoleBadge = (role: string) => {
    const variants: Record<string, any> = {
      leader: 'default',
      member: 'secondary',
      guest: 'outline'
    }

    const labels: Record<string, string> = {
      leader: '组长',
      member: '成员',
      guest: '访客'
    }

    return (
      <Badge variant={variants[role] || 'outline'}>
        {labels[role] || role}
      </Badge>
    )
  }

  const filteredMembers = members.filter(member => {
    const matchesSearch =
      member.profiles.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.profiles.email.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesRole = roleFilter === 'all' || member.role === roleFilter

    return matchesSearch && matchesRole
  })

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
          <div>
            <h1 className="text-3xl font-bold text-gray-900">团队成员</h1>
            <p className="text-gray-600 mt-2">查看所有项目中的团队成员</p>
          </div>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">总成员数</CardTitle>
              <Users className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{members.length}</div>
              <p className="text-xs text-gray-500 mt-1">所有项目中的成员</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">组长</CardTitle>
              <Shield className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {members.filter(m => m.role === 'leader').length}
              </div>
              <p className="text-xs text-gray-500 mt-1">项目组长</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">活跃成员</CardTitle>
              <FolderKanban className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {members.filter(m => m._stats && m._stats.inProgressTasks > 0).length}
              </div>
              <p className="text-xs text-gray-500 mt-1">有进行中的任务</p>
            </CardContent>
          </Card>
        </div>

        {/* 搜索和过滤 */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  type="text"
                  placeholder="搜索成员..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant={roleFilter === 'all' ? 'default' : 'outline'}
                  onClick={() => setRoleFilter('all')}
                  size="sm"
                >
                  全部
                </Button>
                <Button
                  variant={roleFilter === 'leader' ? 'default' : 'outline'}
                  onClick={() => setRoleFilter('leader')}
                  size="sm"
                >
                  {getRoleBadge('leader')}
                </Button>
                <Button
                  variant={roleFilter === 'member' ? 'default' : 'outline'}
                  onClick={() => setRoleFilter('member')}
                  size="sm"
                >
                  {getRoleBadge('member')}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 成员列表 */}
        {filteredMembers.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {searchQuery || roleFilter !== 'all' ? '没有找到成员' : '还没有团队成员'}
              </h3>
              <p className="text-gray-500">
                {searchQuery || roleFilter !== 'all'
                  ? '尝试调整搜索条件或过滤器'
                  : '加入项目以查看团队成员'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMembers.map((member) => (
              <Card key={member.user_id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start gap-4">
                    {member.profiles.avatar_url ? (
                      <img
                        src={member.profiles.avatar_url}
                        alt={member.profiles.username}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                        {member.profiles.username.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg">{member.profiles.username}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        {getRoleBadge(member.role)}
                      </div>
                      <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
                        <Mail className="w-3 h-3" />
                        <span className="truncate">{member.profiles.email}</span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* 任务统计 */}
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="text-center p-2 bg-gray-50 rounded-lg">
                      <div className="text-lg font-bold text-blue-600">
                        {member._stats?.totalTasks || 0}
                      </div>
                      <div className="text-xs text-gray-500">任务</div>
                    </div>
                    <div className="text-center p-2 bg-gray-50 rounded-lg">
                      <div className="text-lg font-bold text-green-600">
                        {member._stats?.completedTasks || 0}
                      </div>
                      <div className="text-xs text-gray-500">完成</div>
                    </div>
                    <div className="text-center p-2 bg-gray-50 rounded-lg">
                      <div className="text-lg font-bold text-orange-600">
                        {member._stats?.inProgressTasks || 0}
                      </div>
                      <div className="text-xs text-gray-500">进行中</div>
                    </div>
                  </div>

                  {/* 参与的项目 */}
                  <div className="border-t pt-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-3">
                      参与的项目 ({member.projects.length})
                    </h4>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {member.projects.map((project) => (
                        <Link
                          key={project.id}
                          href={`/projects/${project.id}`}
                          className="block p-2 rounded hover:bg-gray-50 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-900 line-clamp-1">{project.name}</span>
                            {getRoleBadge(project.role)}
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* 加入时间 */}
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Calendar className="w-4 h-4" />
                      <span>
                        加入时间: {new Date(member.profiles.created_at).toLocaleDateString('zh-CN')}
                      </span>
                    </div>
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
