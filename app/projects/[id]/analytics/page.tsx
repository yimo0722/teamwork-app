'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams } from 'next/navigation'
import { MainLayout } from '@/components/layout/MainLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, TrendingUp, Users, FileText, MessageSquare, CheckCircle, Award, Zap } from 'lucide-react'
import Link from 'next/link'

interface Task {
  id: string
  title: string
  status: string
  priority: string
  assigned_to: string | null
  created_at: string
  completed_at: string | null
}

interface FileRecord {
  id: string
  name: string
  uploaded_by: string
  created_at: string
}

interface Message {
  id: string
  user_id: string
  created_at: string
}

interface ProjectMember {
  id: string
  user_id: string
  role: string
  profiles: {
    id: string
    username: string
    avatar_url: string | null
  }
}

interface MemberStats {
  userId: string
  username: string
  avatar_url: string | null
  role: string
  tasksCompleted: number
  tasksTotal: number
  filesUploaded: number
  messagesSent: number
  points: number
}

export default function ProjectAnalytics() {
  const params = useParams()
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [tasks, setTasks] = useState<Task[]>([])
  const [files, setFiles] = useState<FileRecord[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [members, setMembers] = useState<ProjectMember[]>([])
  const [memberStats, setMemberStats] = useState<MemberStats[]>([])
  const [timeRange, setTimeRange] = useState<'7' | '30' | 'all'>('7')

  useEffect(() => {
    fetchAnalyticsData()
  }, [params.id, timeRange])

  const fetchAnalyticsData = async () => {
    setLoading(true)
    try {
      // 获取任务数据
      const { data: tasksData } = await supabase
        .from('tasks')
        .select('*')
        .eq('project_id', params.id)

      if (tasksData) {
        const filteredTasks = filterByTimeRange(tasksData, timeRange)
        setTasks(filteredTasks as Task[])
      }

      // 获取文件数据
      const { data: filesData } = await supabase
        .from('files')
        .select('*')
        .eq('project_id', params.id)

      if (filesData) {
        const filteredFiles = filterByTimeRange(filesData, timeRange)
        setFiles(filteredFiles as FileRecord[])
      }

      // 获取消息数据
      const { data: messagesData } = await supabase
        .from('messages')
        .select('*')
        .eq('project_id', params.id)

      if (messagesData) {
        const filteredMessages = filterByTimeRange(messagesData, timeRange)
        setMessages(filteredMessages as Message[])
      }

      // 获取团队成员
      const { data: membersData } = await supabase
        .from('project_members')
        .select(`
          *,
          profiles:user_id (
            id,
            username,
            avatar_url
          )
        `)
        .eq('project_id', params.id)

      if (membersData) {
        setMembers(membersData as ProjectMember[])

        // 计算每个成员的统计
        const stats = await Promise.all(
          membersData.map(async (member: any) => {
            // 完成的任务数
            const { count: completedCount } = await supabase
              .from('tasks')
              .select('*', { count: 'exact', head: true })
              .eq('project_id', params.id)
              .eq('assigned_to', member.user_id)
              .eq('status', 'completed')

            // 总任务数
            const { count: totalTasksCount } = await supabase
              .from('tasks')
              .select('*', { count: 'exact', head: true })
              .eq('project_id', params.id)
              .eq('assigned_to', member.user_id)

            // 上传的文件数
            const { count: filesCount } = await supabase
              .from('files')
              .select('*', { count: 'exact', head: true })
              .eq('project_id', params.id)
              .eq('uploaded_by', member.user_id)

            // 发送的消息数
            const { count: messagesCount } = await supabase
              .from('messages')
              .select('*', { count: 'exact', head: true })
              .eq('project_id', params.id)
              .eq('user_id', member.user_id)

            // 获取积分
            const { data: pointsData } = await supabase
              .from('point_records')
              .select('points')
              .eq('project_id', params.id)
              .eq('user_id', member.user_id)

            const totalPoints = pointsData?.reduce((sum: number, p: any) => sum + (p.points || 0), 0) || 0

            return {
              userId: member.user_id,
              username: member.profiles.username,
              avatar_url: member.profiles.avatar_url,
              role: member.role,
              tasksCompleted: completedCount || 0,
              tasksTotal: totalTasksCount || 0,
              filesUploaded: filesCount || 0,
              messagesSent: messagesCount || 0,
              points: totalPoints,
            }
          })
        )

        // 按积分排序
        stats.sort((a, b) => b.points - a.points)
        setMemberStats(stats)
      }
    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterByTimeRange = (data: any[], range: '7' | '30' | 'all') => {
    if (range === 'all') return data

    const days = parseInt(range)
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - days)

    return data.filter(item => new Date(item.created_at) >= cutoffDate)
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

  const calculateCompletionRate = () => {
    if (tasks.length === 0) return 0
    const completed = tasks.filter(t => t.status === 'completed').length
    return Math.round((completed / tasks.length) * 100)
  }

  const calculateAverageTaskDuration = () => {
    const completedTasks = tasks.filter(t => t.status === 'completed' && t.completed_at)
    if (completedTasks.length === 0) return 0

    const durations = completedTasks.map(t => {
      const created = new Date(t.created_at).getTime()
      const completed = new Date(t.completed_at!).getTime()
      return (completed - created) / (1000 * 60 * 60 * 24) // 转换为天
    })

    const avg = durations.reduce((sum: number, d: number) => sum + d, 0) / durations.length
    return Math.round(avg * 10) / 10
  }

  return (
    <MainLayout>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 返回按钮 */}
        <Link
          href={`/projects/${params.id}`}
          className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回项目
        </Link>

        {/* 标题和时间范围选择 */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">数据统计</h1>
              <p className="text-gray-600 mt-1">项目效率分析和团队贡献度</p>
            </div>
            <div className="flex gap-2">
              <Button
                variant={timeRange === '7' ? 'default' : 'outline'}
                onClick={() => setTimeRange('7')}
                size="sm"
              >
                最近7天
              </Button>
              <Button
                variant={timeRange === '30' ? 'default' : 'outline'}
                onClick={() => setTimeRange('30')}
                size="sm"
              >
                最近30天
              </Button>
              <Button
                variant={timeRange === 'all' ? 'default' : 'outline'}
                onClick={() => setTimeRange('all')}
                size="sm"
              >
                全部
              </Button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* 关键指标 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="bg-white shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">任务完成率</p>
                      <p className="text-3xl font-bold text-blue-600 mt-2">
                        {calculateCompletionRate()}%
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    {tasks.filter(t => t.status === 'completed').length} / {tasks.length} 个任务
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">团队成员</p>
                      <p className="text-3xl font-bold text-green-600 mt-2">{members.length}</p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <Users className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">活跃成员</p>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">上传文件</p>
                      <p className="text-3xl font-bold text-purple-600 mt-2">{files.length}</p>
                    </div>
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <FileText className="w-6 h-6 text-purple-600" />
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">文件协作</p>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">消息交流</p>
                      <p className="text-3xl font-bold text-orange-600 mt-2">{messages.length}</p>
                    </div>
                    <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                      <MessageSquare className="w-6 h-6 text-orange-600" />
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">团队沟通</p>
                </CardContent>
              </Card>
            </div>

            {/* 效率分析 */}
            <Card className="bg-white shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Zap className="w-5 h-5 mr-3 text-yellow-600" />
                  效率分析
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-2">平均任务完成时间</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {calculateAverageTaskDuration()} 天
                    </p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-2">已完成任务</p>
                    <p className="text-2xl font-bold text-green-600">
                      {tasks.filter(t => t.status === 'completed').length}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-2">进行中任务</p>
                    <p className="text-2xl font-bold text-yellow-600">
                      {tasks.filter(t => t.status === 'in_progress').length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 成员贡献度 */}
            <Card className="bg-white shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Award className="w-5 h-5 mr-3 text-purple-600" />
                  成员贡献度
                </CardTitle>
              </CardHeader>
              <CardContent>
                {memberStats.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p>暂无成员数据</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {memberStats.map((member, index) => (
                      <div
                        key={member.userId}
                        className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg"
                      >
                        <div className="flex-shrink-0">
                          {index < 3 && (
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                              index === 0 ? 'bg-yellow-400 text-yellow-900' :
                              index === 1 ? 'bg-gray-300 text-gray-700' :
                              'bg-orange-200 text-orange-800'
                            }`}>
                              {index + 1}
                            </div>
                          )}
                        </div>

                        {member.avatar_url ? (
                          <img
                            src={member.avatar_url}
                            alt={member.username}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                            <span className="text-xl font-semibold text-blue-600">
                              {member.username.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}

                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-gray-900">{member.username}</p>
                            <span className={`px-2 py-0.5 text-xs rounded ${
                              member.role === 'leader' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {getRoleText(member.role)}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                            <span className="flex items-center">
                              <CheckCircle className="w-4 h-4 mr-1 text-green-600" />
                              {member.tasksCompleted} 任务
                            </span>
                            <span className="flex items-center">
                              <FileText className="w-4 h-4 mr-1 text-purple-600" />
                              {member.filesUploaded} 文件
                            </span>
                            <span className="flex items-center">
                              <MessageSquare className="w-4 h-4 mr-1 text-blue-600" />
                              {member.messagesSent} 消息
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-sm text-gray-600">贡献积分</p>
                          <p className="text-2xl font-bold text-blue-600">{member.points}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </MainLayout>
  )
}
