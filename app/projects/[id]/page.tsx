'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams, useRouter } from 'next/navigation'
import { MainLayout } from '@/components/layout/MainLayout'
import { GlassCard } from '@/components/ui/glass-card'
import { CircularProgress } from '@/components/ui/circular-progress'
import { StatItem } from '@/components/ui/stat-item'
import { GradientButton } from '@/components/ui/gradient-button'
import { FeatureCard } from '@/components/ui/feature-card'
import { ArrowLeft, Users, Calendar, FileText, MessageSquare, Settings, BarChart3, CheckCircle, Clock, Folder } from 'lucide-react'
import Link from 'next/link'

interface ProjectMember {
  id: string
  user_id: string
  role: string
  status: string
  profiles: {
    id: string
    username: string
    avatar_url: string | null
    email: string
  }
}

interface Project {
  id: string
  name: string
  description: string
  course_name: string | null
  course_code: string | null
  deadline: string | null
  status: string
  created_by: string
  profiles: {
    id: string
    username: string
    avatar_url: string | null
    email: string
  }
  project_members: ProjectMember[]
}

interface DashboardStats {
  totalTasks: number
  completedTasks: number
  inProgressTasks: number
  totalFiles: number
  unreadMessages: number
}

export default function ProjectDetail() {
  const params = useParams()
  const router = useRouter()
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [project, setProject] = useState<Project | null>(null)
  const [stats, setStats] = useState<DashboardStats>({
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    totalFiles: 0,
    unreadMessages: 0,
  })
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)

  useEffect(() => {
    fetchProjectData()
    fetchCurrentUser()
  }, [params.id])

  const fetchCurrentUser = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (user) {
      setCurrentUserId(user.id)
    }
  }

  const fetchProjectData = async () => {
    setLoading(true)

    try {
      // 获取项目信息
      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .select(`
          *,
          profiles:created_by (
            id,
            username,
            avatar_url,
            email
          ),
          project_members (
            id,
            user_id,
            role,
            status,
            joined_at,
            profiles:user_id (
              id,
              username,
              avatar_url,
              email
            )
          )
        `)
        .eq('id', params.id)
        .single()

      if (projectError) throw projectError
      setProject(projectData)

      // 获取任务统计
      const { data: tasksData } = await supabase
        .from('tasks')
        .select('status')
        .eq('project_id', params.id)

      // 获取文件统计
      const { count: filesCount } = await supabase
        .from('files')
        .select('*', { count: 'exact', head: true })
        .eq('project_id', params.id)

      if (tasksData) {
        const total = tasksData.length
        const completed = tasksData.filter((t: any) => t.status === 'completed').length
        const inProgress = tasksData.filter((t: any) => t.status === 'in_progress').length

        setStats({
          totalTasks: total,
          completedTasks: completed,
          inProgressTasks: inProgress,
          totalFiles: filesCount || 0,
          unreadMessages: 0,
        })
      }
    } catch (error: any) {
      console.error('Error fetching project:', error)
      router.push('/')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-700'
      case 'completed':
        return 'bg-gray-100 text-gray-700'
      case 'planning':
        return 'bg-yellow-100 text-yellow-700'
      case 'archived':
        return 'bg-red-100 text-red-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return '进行中'
      case 'completed':
        return '已完成'
      case 'planning':
        return '计划中'
      case 'archived':
        return '已归档'
      default:
        return status
    }
  }

  const getRoleText = (role: string) => {
    switch (role) {
      case 'leader':
        return '组长'
      case 'member':
        return '成员'
      case 'observer':
        return '观察者'
      default:
        return role
    }
  }

  if (loading) {
    return (
      <MainLayout>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </main>
      </MainLayout>
    )
  }

  if (!project) {
    return null
  }

  const progressPercentage = stats.totalTasks > 0
    ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
    : 0

  return (
    <MainLayout projectName={project.name}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 返回按钮 */}
        <Link
          href="/"
          className="inline-flex items-center text-gray-600 hover:text-blue-600 mb-6 font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回首页
        </Link>

        {/* 项目头部 - 现代化设计 */}
        <GlassCard className="p-8 mb-8">
          <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-6">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 bg-clip-text text-transparent">
                  {project.name}
                </h1>
                <span className={`px-4 py-1.5 text-sm font-semibold rounded-full ${getStatusColor(project.status)}`}>
                  {getStatusText(project.status)}
                </span>
              </div>
              <p className="text-gray-600 mb-4 text-lg">{project.description}</p>
              <div className="flex flex-wrap items-center gap-6 text-sm text-gray-500">
                {project.course_name && (
                  <span className="flex items-center font-medium">
                    <FileText className="w-4 h-4 mr-2 text-blue-500" />
                    {project.course_name}
                    {project.course_code && ` (${project.course_code})`}
                  </span>
                )}
                {project.deadline && (
                  <span className="flex items-center font-medium">
                    <Calendar className="w-4 h-4 mr-2 text-purple-500" />
                    截止：{new Date(project.deadline).toLocaleDateString()}
                  </span>
                )}
                <span className="flex items-center font-medium">
                  <Users className="w-4 h-4 mr-2 text-cyan-500" />
                  {project.project_members.length} 位成员
                </span>
              </div>
            </div>
            <div className="flex items-center justify-center lg:justify-end">
              <CircularProgress value={progressPercentage} size={140} strokeWidth={10} color="blue" />
            </div>
            {currentUserId === project.created_by && (
              <Link href={`/projects/${project.id}/settings`}>
                <GradientButton variant="secondary" size="md">
                  <Settings className="w-4 h-4 mr-2" />
                  项目设置
                </GradientButton>
              </Link>
            )}
          </div>
        </GlassCard>

        {/* 统计面板 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatItem label="总任务数" value={stats.totalTasks} icon={<FileText className="w-5 h-5" />} color="blue" />
          <StatItem label="已完成" value={stats.completedTasks} icon={<CheckCircle className="w-5 h-5" />} color="green" />
          <StatItem label="进行中" value={stats.inProgressTasks} icon={<Clock className="w-5 h-5" />} color="orange" />
          <StatItem label="文件数" value={stats.totalFiles} icon={<Folder className="w-5 h-5" />} color="purple" />
        </div>

        {/* 功能入口 - 等大的精美功能卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link href={`/projects/${project.id}/tasks`} className="block">
            <FeatureCard
              icon={<FileText className="h-6 w-6" />}
              title="任务看板"
              description={`${stats.inProgressTasks} 个进行中`}
              color="blue"
            />
          </Link>

          <Link href={`/projects/${project.id}/files`} className="block">
            <FeatureCard
              icon={<Folder className="h-6 w-6" />}
              title="文件库"
              description={`${stats.totalFiles} 个文件`}
              color="green"
            />
          </Link>

          <Link href={`/projects/${project.id}/messages`} className="block">
            <FeatureCard
              icon={<MessageSquare className="h-6 w-6" />}
              title="消息中心"
              description="团队即时沟通"
              color="purple"
            />
          </Link>

          <Link href={`/projects/${project.id}/analytics`} className="block">
            <FeatureCard
              icon={<BarChart3 className="h-6 w-6" />}
              title="数据统计"
              description="效率报表与分析"
              color="orange"
            />
          </Link>
        </div>

        {/* 团队成员 */}
        <GlassCard className="p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <Users className="w-6 h-6 mr-3 text-purple-600" />
            团队成员
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {project.project_members.map((member) => (
              <div
                key={member.id}
                className="group flex items-center space-x-4 bg-white/50 backdrop-blur-sm rounded-2xl p-4 border border-white/50 hover-lift"
              >
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white shadow-lg">
                  {member.profiles.avatar_url ? (
                    <img
                      src={member.profiles.avatar_url}
                      alt={member.profiles.username}
                      className="w-14 h-14 rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl font-bold">
                      {member.profiles.username.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{member.profiles.username}</p>
                  <p className="text-sm text-gray-500">{getRoleText(member.role)}</p>
                </div>
                {member.role === 'leader' && (
                  <span className="px-3 py-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold rounded-full shadow-md">
                    组长
                  </span>
                )}
              </div>
            ))}
          </div>
        </GlassCard>
      </main>
    </MainLayout>
  )
}
