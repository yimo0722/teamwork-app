'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { MainLayout } from '@/components/layout/MainLayout'
import { StatCard } from '@/components/ui/stat-card'
import { GradientButton } from '@/components/ui/gradient-button'
import { GlassCard } from '@/components/ui/glass-card'
import { Plus, Search, Users, Calendar, MessageSquare, TrendingUp, Star, Award } from 'lucide-react'
import Link from 'next/link'

interface Project {
  id: string
  name: string
  description: string
  course_name: string
  deadline: string
  created_at: string
  status: string
}

interface DashboardStats {
  totalProjects: number
  activeProjects: number
  totalTasks: number
  completedTasks: number
  totalPoints: number
}

export default function Home() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'projects' | 'recruitment'>('projects')
  const [projects, setProjects] = useState<Project[]>([])
  const [recruitmentPosts, setRecruitmentPosts] = useState<any[]>([])
  const [greeting, setGreeting] = useState('')
  const [stats, setStats] = useState<DashboardStats>({
    totalProjects: 0,
    activeProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    totalPoints: 0,
  })

  useEffect(() => {
    fetchData()
    setGreeting(getGreeting())
  }, [])

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return '早上好'
    if (hour < 18) return '下午好'
    return '晚上好'
  }

  const fetchData = async () => {
    setLoading(true)
    
    try {
      // 获取当前用户
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        window.location.href = '/auth/signin'
        return
      }

      // 获取用户参与的项目
      const { data: projectData } = await supabase
        .from('project_members')
        .select(`
          project_id,
          projects!inner(
            id,
            name,
            description,
            course_name,
            deadline,
            created_at,
            status
          )
        `)
        .eq('user_id', user.id)

      const projectsList = projectData?.map((item: any) => item.projects) || []
      setProjects(projectsList)

      // 获取用户的任务统计
      const projectIds = projectsList.map((p: Project) => p.id)

      // 获取所有任务
      const { data: tasksData } = await supabase
        .from('tasks')
        .select('id, status, assignee_id')
        .in('project_id', projectIds)

      // 计算任务统计
      const inProgressTasks = tasksData?.filter((t: any) => t.status === 'in_progress' && t.assignee_id === user.id).length || 0
      const completedTasks = tasksData?.filter((t: any) => t.status === 'completed' && t.assignee_id === user.id).length || 0

      // 活跃项目 = 参与项目数量
      const totalProjects = projectsList.length

      // 计算积分: 每个完成任务10分
      const calculatedPoints = completedTasks * 10

      setStats({
        totalProjects: totalProjects,
        activeProjects: totalProjects, // 活跃项目 = 参与项目数量
        totalTasks: inProgressTasks, // 显示进行中的任务数
        completedTasks: completedTasks,
        totalPoints: calculatedPoints, // 使用计算出的积分
      })

      // 获取招募帖子
      const { data: recruitmentData } = await supabase
        .from('recruitment_posts')
        .select(`
          *,
          profiles:posted_by (
            username
          )
        `)
        .eq('status', 'open')
        .order('created_at', { ascending: false })
        .limit(12)

      setRecruitmentPosts(recruitmentData || [])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <MainLayout>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 个性化欢迎横幅 */}
        <div className="mb-8 animate-fade-in">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 p-8 text-white shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold mb-2">{greeting}！👋</h1>
                <p className="text-white/80 text-lg">今天是新的开始，让我们一起创造精彩</p>
              </div>
              <div className="hidden lg:block">
                <div className="w-32 h-32 bg-white/20 rounded-2xl flex items-center justify-center">
                  <Star className="w-16 h-16 text-white" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 创建项目按钮 */}
        <div className="flex justify-end mb-8">
          <Link href="/projects/create">
            <GradientButton variant="primary" glowing>
              <Plus className="w-5 h-5 mr-2" />
              创建项目
            </GradientButton>
          </Link>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="参与项目"
            value={stats.totalProjects}
            icon={<Users className="w-6 h-6" />}
            color="blue"
            trend={{ value: 12, isPositive: true }}
          />
          <StatCard
            title="活跃项目"
            value={stats.activeProjects}
            icon={<TrendingUp className="w-6 h-6" />}
            color="green"
            trend={{ value: 8, isPositive: true }}
          />
          <StatCard
            title="积分总数"
            value={stats.totalPoints}
            icon={<Award className="w-6 h-6" />}
            color="orange"
            trend={{ value: 25, isPositive: true }}
          />
          <StatCard
            title="进行中任务"
            value={stats.totalTasks}
            icon={<Calendar className="w-6 h-6" />}
            color="purple"
            trend={{ value: 5, isPositive: false }}
          />
        </div>

        {/* 搜索栏 */}
        <div className="mb-8">
          <GlassCard className="p-4">
            <div className="relative max-w-md mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="搜索项目或招募帖子..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border-0 bg-white/50 focus:bg-white/80 transition-colors outline-none"
              />
            </div>
          </GlassCard>
        </div>

        {/* 标签切换 */}
        <div className="flex space-x-4 mb-6">
          <button
            onClick={() => setActiveTab('projects')}
            className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
              activeTab === 'projects'
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            我的项目
          </button>
          <button
            onClick={() => setActiveTab('recruitment')}
            className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
              activeTab === 'recruitment'
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            组队招募
          </button>
        </div>

        {/* 我的项目 */}
        {activeTab === 'projects' && (
          <div>
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600"></div>
              </div>
            ) : projects.length === 0 ? (
              <div className="text-center py-16 animate-scale-in">
                <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-100 to-purple-100 rounded-3xl flex items-center justify-center">
                  <Users className="w-12 h-12 text-blue-600" />
                </div>
                <p className="text-gray-600 mb-6 text-lg">
                  {searchQuery ? '没有找到匹配的项目' : '还没有参与任何项目'}
                </p>
                <Link href="/projects/create">
                  <GradientButton variant="primary" size="lg">
                    <Plus className="w-5 h-5 mr-2" />
                    创建第一个项目
                  </GradientButton>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project, index) => (
                  <GlassCard
                    key={project.id}
                    className="group p-6 hover-lift animate-slide-up"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white">
                        <Users className="w-6 h-6" />
                      </div>
                      <span className={`px-3 py-1.5 text-xs font-semibold rounded-full ${
                        project.status === 'active' ? 'bg-green-100 text-green-700' :
                        project.status === 'completed' ? 'bg-gray-100 text-gray-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {project.status === 'active' ? '进行中' :
                         project.status === 'completed' ? '已完成' : '计划中'}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors">
                      {project.name}
                    </h3>
                    <p className="text-sm text-gray-500 mb-4">{project.course_name}</p>
                    <p className="text-gray-600 mb-6 line-clamp-2 text-sm">
                      {project.description || '暂无描述'}
                    </p>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center text-sm text-gray-500">
                        <Calendar className="w-4 h-4 mr-2" />
                        {project.deadline ? new Date(project.deadline).toLocaleDateString() : '无截止日期'}
                      </div>
                    </div>
                    <Link href={`/projects/${project.id}`} className="block">
                      <div className="relative group/btn overflow-hidden rounded-xl">
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 transition-transform duration-300 group-hover/btn:scale-105" />
                        <div className="relative px-6 py-3 text-center text-white font-semibold transition-transform duration-300 group-hover/btn:scale-105">
                          进入项目
                        </div>
                      </div>
                    </Link>
                  </GlassCard>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 组队招募 */}
        {activeTab === 'recruitment' && (
          <div>
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-4 border-purple-600"></div>
              </div>
            ) : recruitmentPosts.length === 0 ? (
              <div className="text-center py-16 animate-scale-in">
                <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-purple-100 to-cyan-100 rounded-3xl flex items-center justify-center">
                  <MessageSquare className="w-12 h-12 text-purple-600" />
                </div>
                <p className="text-gray-600 text-lg">
                  {searchQuery ? '没有找到匹配的招募帖子' : '暂无招募帖子'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recruitmentPosts.map((post, index) => (
                  <GlassCard
                    key={post.id}
                    className="group p-6 hover-lift animate-slide-up"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-cyan-600 rounded-xl flex items-center justify-center text-white">
                        <Users className="w-6 h-6" />
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="flex -space-x-2">
                          {Array(Math.min(3, post.current_members)).fill(0).map((_, i) => (
                            <div
                              key={i}
                              className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 border-2 border-white"
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1 group-hover:text-purple-600 transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-sm text-gray-500 mb-4">by {post.profiles?.username || '匿名用户'}</p>
                    <p className="text-gray-600 mb-6 line-clamp-2 text-sm">
                      {post.description || '暂无描述'}
                    </p>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-medium text-gray-500">{post.course_name}</span>
                      <span className={`text-sm font-semibold px-3 py-1 rounded-full ${
                        post.current_members >= post.available_positions
                          ? 'bg-gray-100 text-gray-600'
                          : 'bg-cyan-100 text-cyan-700'
                      }`}>
                        {post.current_members}/{post.available_positions}
                      </span>
                    </div>
                    {post.required_skills && post.required_skills.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-6">
                        {post.required_skills.slice(0, 3).map((skill: string, idx: number) => (
                          <span
                            key={idx}
                            className="px-3 py-1.5 bg-gradient-to-r from-purple-50 to-cyan-50 text-purple-700 text-xs font-semibold rounded-lg"
                          >
                            {skill}
                          </span>
                        ))}
                        {post.required_skills.length > 3 && (
                          <span className="px-3 py-1.5 bg-gray-100 text-gray-600 text-xs font-semibold rounded-lg">
                            +{post.required_skills.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                    <Link href={`/recruitment/${post.id}`} className="block">
                      <div className="relative group/btn overflow-hidden rounded-xl">
                        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-cyan-600 transition-transform duration-300 group-hover/btn:scale-105" />
                        <div className="relative px-6 py-3 text-center text-white font-semibold transition-transform duration-300 group-hover/btn:scale-105">
                          查看详情
                        </div>
                      </div>
                    </Link>
                  </GlassCard>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </MainLayout>
  )
}
