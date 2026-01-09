'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams, useRouter } from 'next/navigation'
import { MainLayout } from '@/components/layout/MainLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Save, Trash2, Users, Plus, X, Settings } from 'lucide-react'
import Link from 'next/link'

interface Project {
  id: string
  name: string
  description: string
  course_name: string | null
  course_code: string | null
  deadline: string | null
  status: string
  created_by: string
}

interface ProjectMember {
  id: string
  user_id: string
  role: string
  status: string
  joined_at: string
  profiles: {
    id: string
    username: string
    avatar_url: string | null
    email: string
  }
}

export default function ProjectSettings() {
  const params = useParams()
  const router = useRouter()
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [project, setProject] = useState<Project | null>(null)
  const [members, setMembers] = useState<ProjectMember[]>([])
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    course_name: '',
    course_code: '',
    deadline: '',
    status: 'active',
  })
  const [inviteEmail, setInviteEmail] = useState('')
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)

  useEffect(() => {
    fetchProjectData()
    fetchCurrentUserId()
  }, [params.id])

  const fetchCurrentUserId = async () => {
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
      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .select('*')
        .eq('id', params.id)
        .single()

      if (projectError) throw projectError
      setProject(projectData)

      setFormData({
        name: projectData.name,
        description: projectData.description,
        course_name: projectData.course_name || '',
        course_code: projectData.course_code || '',
        deadline: projectData.deadline ? projectData.deadline.split('T')[0] : '',
        status: projectData.status,
      })

      const { data: membersData, error: membersError } = await supabase
        .from('project_members')
        .select(`
          *,
          profiles:user_id (
            id,
            username,
            avatar_url,
            email
          )
        `)
        .eq('project_id', params.id)
        .order('joined_at', { ascending: false })

      if (membersError) throw membersError
      setMembers(membersData || [])
    } catch (error) {
      console.error('Error fetching project:', error)
      router.push(`/projects/${params.id}`)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveSettings = async () => {
    if (!project) return

    setSaving(true)
    try {
      const { error } = await supabase
        .from('projects')
        .update({
          name: formData.name,
          description: formData.description,
          course_name: formData.course_name || null,
          course_code: formData.course_code || null,
          deadline: formData.deadline ? formData.deadline + 'T23:59:59' : null,
          status: formData.status,
        })
        .eq('id', project.id)

      if (error) throw error
      alert('保存成功')
      fetchProjectData()
    } catch (error) {
      console.error('Error saving settings:', error)
      alert('保存失败')
    } finally {
      setSaving(false)
    }
  }

  const handleInviteMember = async () => {
    if (!inviteEmail.trim() || !currentUserId) return

    try {
      // 检查邮箱是否存在
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', inviteEmail.trim())
        .single()

      if (profileError || !profileData) {
        alert('该邮箱未注册')
        return
      }

      // 检查是否已经是成员
      const { data: existingMember } = await supabase
        .from('project_members')
        .select('*')
        .eq('project_id', params.id)
        .eq('user_id', profileData.id)
        .single()

      if (existingMember) {
        alert('该用户已经是项目成员')
        return
      }

      // 发送邀请
      const { error } = await supabase.from('project_members').insert({
        project_id: params.id,
        user_id: profileData.id,
        role: 'member',
        status: 'pending',
      })

      if (error) throw error
      setInviteEmail('')
      fetchProjectData()
      alert('邀请已发送')
    } catch (error) {
      console.error('Error inviting member:', error)
      alert('邀请失败')
    }
  }

  const handleRemoveMember = async (memberId: string) => {
    if (!confirm('确定要移除这个成员吗？')) return

    try {
      const { error } = await supabase
        .from('project_members')
        .delete()
        .eq('id', memberId)

      if (error) throw error
      fetchProjectData()
    } catch (error) {
      console.error('Error removing member:', error)
      alert('移除失败')
    }
  }

  const handleChangeRole = async (memberId: string, newRole: string) => {
    try {
      const { error } = await supabase
        .from('project_members')
        .update({ role: newRole })
        .eq('id', memberId)

      if (error) throw error
      fetchProjectData()
    } catch (error) {
      console.error('Error changing role:', error)
      alert('修改失败')
    }
  }

  const handleDeleteProject = async () => {
    if (!confirm('确定要删除这个项目吗？此操作不可恢复！')) return

    try {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', project?.id)

      if (error) throw error
      alert('项目已删除')
      router.push('/')
    } catch (error) {
      console.error('Error deleting project:', error)
      alert('删除失败')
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

  const getMemberStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return '待确认'
      case 'accepted':
        return '已加入'
      case 'rejected':
        return '已拒绝'
      default:
        return status
    }
  }

  if (loading) {
    return (
      <MainLayout>
        <main className="max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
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

  return (
    <MainLayout>
      <main className="max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* 返回按钮 */}
        <Link
          href={`/projects/${params.id}`}
          className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回项目
        </Link>

        {/* 标题 */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">项目设置</h1>
          <p className="text-gray-600 mt-1">管理项目信息、成员和权限</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧：基本设置 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 基本信息 */}
            <Card className="bg-white shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Settings className="w-5 h-5 mr-3 text-gray-600" />
                  基本信息
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      项目名称
                    </label>
                    <Input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      项目描述
                    </label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        课程名称（可选）
                      </label>
                      <Input
                        type="text"
                        value={formData.course_name}
                        onChange={(e) => setFormData({ ...formData, course_name: e.target.value })}
                        placeholder="例如：数据结构与算法"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        课程代码（可选）
                      </label>
                      <Input
                        type="text"
                        value={formData.course_code}
                        onChange={(e) => setFormData({ ...formData, course_code: e.target.value })}
                        placeholder="例如：CS101"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        截止日期（可选）
                      </label>
                      <Input
                        type="date"
                        value={formData.deadline}
                        onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        项目状态
                      </label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="planning">计划中</option>
                        <option value="active">进行中</option>
                        <option value="completed">已完成</option>
                        <option value="archived">已归档</option>
                      </select>
                    </div>
                  </div>

                  <Button onClick={handleSaveSettings} disabled={saving} className="w-full">
                    <Save className="w-4 h-4 mr-2" />
                    {saving ? '保存中...' : '保存设置'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* 成员管理 */}
            <Card className="bg-white shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="w-5 h-5 mr-3 text-gray-600" />
                  成员管理
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* 邀请成员 */}
                <div className="flex gap-2 mb-6">
                  <Input
                    type="email"
                    placeholder="输入邮箱邀请成员"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleInviteMember()}
                  />
                  <Button onClick={handleInviteMember}>
                    <Plus className="w-4 h-4 mr-2" />
                    邀请
                  </Button>
                </div>

                {/* 成员列表 */}
                <div className="space-y-3">
                  {members.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        {member.profiles.avatar_url ? (
                          <img
                            src={member.profiles.avatar_url}
                            alt={member.profiles.username}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <span className="text-sm font-semibold text-blue-600">
                              {member.profiles.username.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-gray-900">{member.profiles.username}</p>
                          <p className="text-sm text-gray-500">{member.profiles.email}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <select
                          value={member.role}
                          onChange={(e) => handleChangeRole(member.id, e.target.value)}
                          disabled={member.user_id === project.created_by}
                          className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="leader">组长</option>
                          <option value="member">成员</option>
                          <option value="observer">观察者</option>
                        </select>

                        <span className={`px-2 py-1 text-xs rounded ${
                          member.status === 'accepted' ? 'bg-green-100 text-green-700' :
                          member.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {getMemberStatusText(member.status)}
                        </span>

                        {member.user_id !== project.created_by && member.user_id !== currentUserId && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRemoveMember(member.id)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 右侧：危险操作 */}
          <div>
            <Card className="bg-white shadow-md border-red-200">
              <CardHeader>
                <CardTitle className="flex items-center text-red-600">
                  <Trash2 className="w-5 h-5 mr-3" />
                  危险操作
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">
                    删除项目将永久删除所有数据，包括任务、文件、消息等。此操作不可恢复。
                  </p>
                  <Button
                    variant="outline"
                    className="w-full text-red-600 border-red-300 hover:bg-red-50"
                    onClick={handleDeleteProject}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    删除项目
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </MainLayout>
  )
}
