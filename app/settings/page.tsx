'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { MainLayout } from '@/components/layout/MainLayout'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  User,
  Mail,
  Bell,
  Shield,
  Save,
  Camera,
  Eye,
  EyeOff
} from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

export default function SettingsPage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // 个人信息
  const [profile, setProfile] = useState({
    username: '',
    email: '',
    avatar_url: '',
    bio: ''
  })

  // 密码
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  // 通知设置
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    taskReminders: true,
    messageNotifications: true,
    projectUpdates: true
  })

  // 隐私设置
  const [privacy, setPrivacy] = useState({
    showEmail: true,
    showProfile: true,
    allowMessages: true
  })

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    setLoading(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        window.location.href = '/auth/signin'
        return
      }

      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (profileData) {
        setProfile({
          username: profileData.username || user.email?.split('@')[0] || '',
          email: user.email || '',
          avatar_url: profileData.avatar_url || '',
          bio: profileData.bio || ''
        })

        // 加载设置
        if (profileData.settings) {
          const settings = typeof profileData.settings === 'string'
            ? JSON.parse(profileData.settings)
            : profileData.settings

          if (settings.notifications) setNotifications(settings.notifications)
          if (settings.privacy) setPrivacy(settings.privacy)
        }
      }
    } catch (error) {
      console.error('Error fetching settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${Math.random()}.${fileExt}`
      const filePath = `avatars/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath)

      setProfile(prev => ({ ...prev, avatar_url: publicUrl }))
      await saveSettings()
    } catch (error) {
      console.error('Error uploading avatar:', error)
      alert('头像上传失败')
    }
  }

  const saveSettings = async () => {
    setSaving(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { error } = await supabase
        .from('profiles')
        .update({
          username: profile.username,
          avatar_url: profile.avatar_url,
          bio: profile.bio,
          settings: {
            notifications,
            privacy
          }
        })
        .eq('id', user.id)

      if (error) throw error

      alert('设置已保存')
    } catch (error) {
      console.error('Error saving settings:', error)
      alert('保存失败')
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('两次输入的密码不一致')
      return
    }

    if (passwordData.newPassword.length < 6) {
      alert('密码长度至少为6位')
      return
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword
      })

      if (error) throw error

      alert('密码修改成功')
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
    } catch (error) {
      console.error('Error updating password:', error)
      alert('密码修改失败')
    }
  }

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
          <h1 className="text-3xl font-bold text-gray-900">设置</h1>
          <p className="text-gray-600 mt-2">管理您的账户设置和偏好</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧导航 */}
          <div className="space-y-2">
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={() => document.getElementById('profile-section')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <User className="w-4 h-4 mr-2" />
              个人资料
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start"
              onClick={() => document.getElementById('notifications-section')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <Bell className="w-4 h-4 mr-2" />
              通知设置
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start"
              onClick={() => document.getElementById('privacy-section')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <Shield className="w-4 h-4 mr-2" />
              隐私与安全
            </Button>
          </div>

          {/* 右侧内容 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 个人资料 */}
            <Card id="profile-section">
              <CardHeader>
                <CardTitle>个人资料</CardTitle>
                <CardDescription>更新您的个人信息</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* 头像 */}
                <div className="flex items-center gap-4">
                  <Avatar className="w-20 h-20">
                    <AvatarImage src={profile.avatar_url} />
                    <AvatarFallback>
                      {profile.username.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </div>

                {/* 用户名和邮箱 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="username">用户名</Label>
                    <Input
                      id="username"
                      value={profile.username}
                      onChange={(e) => setProfile(prev => ({ ...prev, username: e.target.value }))}
                      placeholder="输入用户名"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">邮箱</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profile.email}
                      disabled
                      className="bg-gray-50"
                    />
                    <p className="text-xs text-gray-500 mt-1">邮箱不可修改</p>
                  </div>
                </div>

                {/* 个人简介 */}
                <div>
                  <Label htmlFor="bio">个人简介</Label>
                  <Textarea
                    id="bio"
                    value={profile.bio}
                    onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
                    placeholder="介绍一下自己..."
                    rows={3}
                  />
                </div>

                <Button onClick={saveSettings} disabled={saving} className="w-full">
                  <Save className="w-4 h-4 mr-2" />
                  {saving ? '保存中...' : '保存更改'}
                </Button>
              </CardContent>
            </Card>

            {/* 密码修改 */}
            <Card>
              <CardHeader>
                <CardTitle>修改密码</CardTitle>
                <CardDescription>更改您的账户密码</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="new-password">新密码</Label>
                  <div className="relative">
                    <Input
                      id="new-password"
                      type={showPassword ? 'text' : 'password'}
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                      placeholder="输入新密码"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <Label htmlFor="confirm-password">确认密码</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    placeholder="再次输入新密码"
                  />
                </div>

                <Button
                  onClick={handlePasswordChange}
                  disabled={!passwordData.newPassword || passwordData.newPassword !== passwordData.confirmPassword}
                  className="w-full"
                >
                  更新密码
                </Button>
              </CardContent>
            </Card>

            {/* 通知设置 */}
            <Card id="notifications-section">
              <CardHeader>
                <CardTitle>通知设置</CardTitle>
                <CardDescription>管理您的通知偏好</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">邮件通知</div>
                    <div className="text-sm text-gray-500">通过邮件接收项目更新</div>
                  </div>
                  <Switch
                    checked={notifications.emailNotifications}
                    onCheckedChange={(checked) =>
                      setNotifications(prev => ({ ...prev, emailNotifications: checked }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">任务提醒</div>
                    <div className="text-sm text-gray-500">任务即将到期时收到提醒</div>
                  </div>
                  <Switch
                    checked={notifications.taskReminders}
                    onCheckedChange={(checked) =>
                      setNotifications(prev => ({ ...prev, taskReminders: checked }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">消息通知</div>
                    <div className="text-sm text-gray-500">收到新消息时通知</div>
                  </div>
                  <Switch
                    checked={notifications.messageNotifications}
                    onCheckedChange={(checked) =>
                      setNotifications(prev => ({ ...prev, messageNotifications: checked }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">项目更新</div>
                    <div className="text-sm text-gray-500">项目状态变化时通知</div>
                  </div>
                  <Switch
                    checked={notifications.projectUpdates}
                    onCheckedChange={(checked) =>
                      setNotifications(prev => ({ ...prev, projectUpdates: checked }))
                    }
                  />
                </div>

                <Button onClick={saveSettings} disabled={saving} className="w-full">
                  <Save className="w-4 h-4 mr-2" />
                  {saving ? '保存中...' : '保存设置'}
                </Button>
              </CardContent>
            </Card>

            {/* 隐私设置 */}
            <Card id="privacy-section">
              <CardHeader>
                <CardTitle>隐私设置</CardTitle>
                <CardDescription>管理您的隐私偏好</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">显示邮箱</div>
                    <div className="text-sm text-gray-500">让其他成员看到您的邮箱</div>
                  </div>
                  <Switch
                    checked={privacy.showEmail}
                    onCheckedChange={(checked) =>
                      setPrivacy(prev => ({ ...prev, showEmail: checked }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">显示个人资料</div>
                    <div className="text-sm text-gray-500">允许其他成员查看您的主页</div>
                  </div>
                  <Switch
                    checked={privacy.showProfile}
                    onCheckedChange={(checked) =>
                      setPrivacy(prev => ({ ...prev, showProfile: checked }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">接收消息</div>
                    <div className="text-sm text-gray-500">允许其他成员发送消息给您</div>
                  </div>
                  <Switch
                    checked={privacy.allowMessages}
                    onCheckedChange={(checked) =>
                      setPrivacy(prev => ({ ...prev, allowMessages: checked }))
                    }
                  />
                </div>

                <Button onClick={saveSettings} disabled={saving} className="w-full">
                  <Save className="w-4 h-4 mr-2" />
                  {saving ? '保存中...' : '保存设置'}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </MainLayout>
  )
}
