'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/layout/Navbar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { User, Mail, Calendar, BarChart3, LogOut, Save, TrendingUp, BookOpen, Clock } from 'lucide-react'

interface Profile {
  id: string
  email: string
  username: string
  avatar_url: string | null
  created_at: string
}

interface Stats {
  totalProjects: number
  totalTasks: number
  completedTasks: number
  totalPoints: number
}

export default function ProfilePage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [stats, setStats] = useState<Stats>({
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    totalPoints: 0
  })
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    username: '',
    avatar_url: ''
  })

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/signin')
        return
      }

      // 获取用户资料
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (profileError) throw profileError

      setProfile(profileData)
      setFormData({
        username: profileData.username,
        avatar_url: profileData.avatar_url || ''
      })

      // 获取统计数据
      const [projectsResult, tasksResult, pointsResult] = await Promise.all([
        supabase
          .from('projects')
          .select('id')
          .or(`created_by.eq.${user.id},project_members.user_id.eq.${user.id}`),
        supabase
          .from('tasks')
          .select('status')
          .eq('assigned_to', user.id),
        supabase
          .from('point_records')
          .select('points')
          .eq('user_id', user.id)
      ])

      const completedTasks = (tasksResult.data || []).filter((t: any) => t.status === 'completed').length
      const totalPoints = (pointsResult.data || []).reduce((sum: number, p: any) => sum + (p.points || 0), 0)

      setStats({
        totalProjects: projectsResult.data?.length || 0,
        totalTasks: tasksResult.data?.length || 0,
        completedTasks,
        totalPoints
      })
    } catch (error: any) {
      alert('加载失败：' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.username.trim()) {
      alert('用户名不能为空')
      return
    }

    setSaving(true)

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          username: formData.username.trim(),
          avatar_url: formData.avatar_url.trim() || null
        })
        .eq('id', profile?.id)

      if (error) throw error

      setProfile({
        ...profile!,
        username: formData.username,
        avatar_url: formData.avatar_url || null
      })
      setIsEditing(false)
      alert('更新成功')
    } catch (error: any) {
      alert('更新失败：' + error.message)
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
    if (!confirm('确定要退出登录吗？')) return

    await supabase.auth.signOut()
    router.push('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">个人中心</h1>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">参与项目</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalProjects}</p>
                </div>
                <BookOpen className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">总任务数</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalTasks}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">完成任务</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.completedTasks}</p>
                </div>
                <Clock className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">贡献积分</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalPoints}</p>
                </div>
                <BarChart3 className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 个人信息卡片 */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>个人信息</CardTitle>
                {!isEditing ? (
                  <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                    编辑
                  </Button>
                ) : (
                  <Button variant="outline" size="sm" onClick={() => {
                    setIsEditing(false)
                    setFormData({
                      username: profile?.username || '',
                      avatar_url: profile?.avatar_url || ''
                    })
                  }}>
                    取消
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {isEditing ? (
                <form onSubmit={handleUpdate} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      用户名
                    </label>
                    <Input
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      placeholder="输入用户名"
                      maxLength={50}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      头像 URL
                    </label>
                    <Input
                      value={formData.avatar_url}
                      onChange={(e) => setFormData({ ...formData, avatar_url: e.target.value })}
                      placeholder="输入头像图片链接"
                    />
                  </div>
                  <div className="flex justify-end space-x-3 pt-4">
                    <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
                      取消
                    </Button>
                    <Button type="submit" disabled={saving}>
                      {saving ? (
                        <>
                          <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          保存中...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          保存
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    {profile?.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt="头像"
                        className="w-20 h-20 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center text-white text-2xl font-bold">
                        {profile?.username?.charAt(0).toUpperCase() || 'U'}
                      </div>
                    )}
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">{profile?.username}</h3>
                      <p className="text-gray-500">用户</p>
                    </div>
                  </div>

                  <div className="border-t pt-4 space-y-3">
                    <div className="flex items-center space-x-3 text-gray-600">
                      <Mail className="w-5 h-5" />
                      <span>{profile?.email}</span>
                    </div>
                    <div className="flex items-center space-x-3 text-gray-600">
                      <Calendar className="w-5 h-5" />
                      <span>加入时间：{new Date(profile?.created_at || '').toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 操作卡片 */}
          <Card>
            <CardHeader>
              <CardTitle>账户操作</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => router.push('/')}
              >
                <User className="w-4 h-4 mr-2" />
                返回首页
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4 mr-2" />
                退出登录
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* 快速访问 */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>快速访问</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                variant="outline"
                className="h-auto py-6 flex flex-col space-y-2"
                onClick={() => router.push('/projects/create')}
              >
                <BookOpen className="w-6 h-6" />
                <span>创建项目</span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-6 flex flex-col space-y-2"
                onClick={() => router.push('/')}
              >
                <BarChart3 className="w-6 h-6" />
                <span>我的项目</span>
              </Button>
              <Button
                variant="outline"
                className="h-auto py-6 flex flex-col space-y-2"
                onClick={() => router.push('/recruitment')}
              >
                <TrendingUp className="w-6 h-6" />
                <span>招贤纳士</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
