'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ArrowLeft, ArrowRight, Plus, X, Users, Calendar } from 'lucide-react'
import Link from 'next/link'

export default function CreateProject() {
  const router = useRouter()
  const supabase = createClient()

  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Step 1: 基础信息
  const [projectName, setProjectName] = useState('')
  const [description, setDescription] = useState('')
  const [courseName, setCourseName] = useState('')
  const [courseCode, setCourseCode] = useState('')
  const [projectType, setProjectType] = useState('assignment')
  const [deadline, setDeadline] = useState('')

  // Step 2: 目标规则
  const [coreGoal, setCoreGoal] = useState('')
  const [deadlineGracePeriod, setDeadlineGracePeriod] = useState(0)
  const [fileNamingConvention, setFileNamingConvention] = useState('')

  // Step 3: 成员邀请
  const [inviteMethod, setInviteMethod] = useState<'direct' | 'public'>('direct')
  const [directInvites, setDirectInvites] = useState<Array<{ studentId: string; name: string }>>([])
  const [newInviteStudentId, setNewInviteStudentId] = useState('')
  const [newInviteName, setNewInviteName] = useState('')
  const [publicRecruitment, setPublicRecruitment] = useState({
    title: '',
    description: '',
    requiredSkills: [] as string[],
    availablePositions: 3,
    expiresAt: '',
  })
  const [newSkill, setNewSkill] = useState('')

  const handleAddDirectInvite = () => {
    if (newInviteStudentId.trim() && newInviteName.trim()) {
      setDirectInvites([...directInvites, { studentId: newInviteStudentId.trim(), name: newInviteName.trim() }])
      setNewInviteStudentId('')
      setNewInviteName('')
    }
  }

  const handleRemoveDirectInvite = (index: number) => {
    setDirectInvites(directInvites.filter((_, i) => i !== index))
  }

  const handleAddSkill = () => {
    if (newSkill.trim() && !publicRecruitment.requiredSkills.includes(newSkill.trim())) {
      setPublicRecruitment({
        ...publicRecruitment,
        requiredSkills: [...publicRecruitment.requiredSkills, newSkill.trim()],
      })
      setNewSkill('')
    }
  }

  const handleRemoveSkill = (skill: string) => {
    setPublicRecruitment({
      ...publicRecruitment,
      requiredSkills: publicRecruitment.requiredSkills.filter((s) => s !== skill),
    })
  }

  const handleNext = () => {
    if (currentStep === 1) {
      if (!projectName.trim() || !description.trim()) {
        setError('请填写项目名称和描述')
        return
      }
      setError('')
      setCurrentStep(2)
    } else if (currentStep === 2) {
      if (!coreGoal.trim()) {
        setError('请填写核心目标')
        return
      }
      setError('')
      setCurrentStep(3)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
      setError('')
    }
  }

  const handleSubmit = async () => {
    if (currentStep === 3) {
      if (inviteMethod === 'direct' && directInvites.length === 0) {
        setError('请至少添加一位成员或选择公开招募')
        return
      }

      setLoading(true)
      setError('')

      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) {
          router.push('/auth/signin')
          return
        }

        // 创建项目
        const { data: project, error: projectError } = await supabase
          .from('projects')
          .insert({
            name: projectName.trim(),
            description: description.trim(),
            course_name: courseName.trim() || null,
            course_code: courseCode.trim() || null,
            project_type: projectType,
            deadline: deadline || null,
            created_by: user.id,
            collaboration_rules: {
              core_goal: coreGoal.trim(),
              deadline_grace_period: deadlineGracePeriod,
              file_naming_convention: fileNamingConvention.trim(),
            },
            status: 'planning',
          })
          .select()
          .single()

        if (projectError) throw projectError

        // 添加创建者为组长
        await supabase.from('project_members').insert({
          project_id: project.id,
          user_id: user.id,
          role: 'leader',
          status: 'active',
        })

        // 直接邀请成员
        if (inviteMethod === 'direct') {
          for (const invite of directInvites) {
            // 这里简化处理，实际应该通过学号/邮箱查找用户
            // 暂时跳过，等待用户实现完整的邀请流程
          }
        }

        // 公开招募
        if (inviteMethod === 'public') {
          await supabase.from('recruitment_posts').insert({
            project_id: project.id,
            posted_by: user.id,
            title: publicRecruitment.title.trim(),
            description: publicRecruitment.description.trim(),
            required_skills: publicRecruitment.requiredSkills,
            available_positions: publicRecruitment.availablePositions,
            current_members: 1,
            course_name: courseName.trim() || null,
            course_code: courseCode.trim() || null,
            status: 'open',
            expires_at: publicRecruitment.expiresAt || null,
          })
        }

        router.push(`/projects/${project.id}`)
      } catch (err: any) {
        setError('创建项目失败：' + (err.message || '未知错误'))
      } finally {
        setLoading(false)
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/"
          className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回首页
        </Link>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">创建新项目</h1>

        {/* 进度指示器 */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex-1 flex items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                    currentStep === step
                      ? 'bg-blue-600 text-white'
                      : currentStep > step
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {currentStep > step ? '✓' : step}
                </div>
                <div className="flex-1 h-1 mx-2">
                  <div
                    className={`h-full ${
                      currentStep > step ? 'bg-green-500' : 'bg-gray-200'
                    }`}
                  ></div>
                </div>
                {step < 3 && <span className="text-sm text-gray-600 ml-2">
                  {step === 1 ? '基础信息' : step === 2 ? '目标规则' : '成员邀请'}
                </span>}
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Step 1: 基础信息 */}
        {currentStep === 1 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-6">基础信息</h2>

            <div className="space-y-6">
              <div>
                <Label htmlFor="projectName">项目名称 *</Label>
                <Input
                  id="projectName"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="例如：数据库课程设计"
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="description">项目描述 *</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="简要描述项目的内容和目标..."
                  rows={4}
                  className="mt-2"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="courseName">课程名称</Label>
                  <Input
                    id="courseName"
                    value={courseName}
                    onChange={(e) => setCourseName(e.target.value)}
                    placeholder="例如：数据库原理"
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="courseCode">课程代码</Label>
                  <Input
                    id="courseCode"
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value)}
                    placeholder="例如：CS301"
                    className="mt-2"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="projectType">项目类型</Label>
                <select
                  id="projectType"
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="assignment">课程作业</option>
                  <option value="presentation">演示汇报</option>
                  <option value="report">研究报告</option>
                  <option value="other">其他</option>
                </select>
              </div>

              <div>
                <Label htmlFor="deadline">截止日期</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="mt-2"
                />
              </div>
            </div>

            <div className="flex justify-end mt-8">
              <Button onClick={handleNext} className="bg-blue-600 hover:bg-blue-700">
                下一步
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: 目标规则 */}
        {currentStep === 2 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-6">目标规则</h2>

            <div className="space-y-6">
              <div>
                <Label htmlFor="coreGoal">核心目标 *</Label>
                <Textarea
                  id="coreGoal"
                  value={coreGoal}
                  onChange={(e) => setCoreGoal(e.target.value)}
                  placeholder="明确项目的核心目标和预期成果..."
                  rows={3}
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="deadlineGracePeriod">截止宽容期（小时）</Label>
                <Input
                  id="deadlineGracePeriod"
                  type="number"
                  value={deadlineGracePeriod}
                  onChange={(e) => setDeadlineGracePeriod(Number(e.target.value))}
                  placeholder="例如：24"
                  className="mt-2"
                />
                <p className="text-sm text-gray-500 mt-1">允许延迟提交的时间范围</p>
              </div>

              <div>
                <Label htmlFor="fileNamingConvention">文件命名规范</Label>
                <Input
                  id="fileNamingConvention"
                  value={fileNamingConvention}
                  onChange={(e) => setFileNamingConvention(e.target.value)}
                  placeholder="例如：[姓名]_[任务名]_[日期].[后缀]"
                  className="mt-2"
                />
              </div>
            </div>

            <div className="flex justify-between mt-8">
              <Button onClick={handleBack} variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                上一步
              </Button>
              <Button onClick={handleNext} className="bg-blue-600 hover:bg-blue-700">
                下一步
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: 成员邀请 */}
        {currentStep === 3 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-6">成员邀请</h2>

            <div className="mb-6">
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setInviteMethod('direct')}
                  className={`flex-1 px-4 py-3 rounded-lg border-2 font-medium transition-colors ${
                    inviteMethod === 'direct'
                      ? 'border-blue-600 bg-blue-50 text-blue-600'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  <Users className="w-5 h-5 mx-auto mb-2" />
                  直接邀请
                </button>
                <button
                  type="button"
                  onClick={() => setInviteMethod('public')}
                  className={`flex-1 px-4 py-3 rounded-lg border-2 font-medium transition-colors ${
                    inviteMethod === 'public'
                      ? 'border-blue-600 bg-blue-50 text-blue-600'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  <Users className="w-5 h-5 mx-auto mb-2" />
                  公开招募
                </button>
              </div>
            </div>

            {inviteMethod === 'direct' ? (
              <div className="space-y-6">
                <div className="flex items-end gap-4">
                  <div className="flex-1">
                    <Label htmlFor="newInviteStudentId">学号</Label>
                    <Input
                      id="newInviteStudentId"
                      value={newInviteStudentId}
                      onChange={(e) => setNewInviteStudentId(e.target.value)}
                      placeholder="输入学号"
                      className="mt-2"
                    />
                  </div>
                  <div className="flex-1">
                    <Label htmlFor="newInviteName">姓名</Label>
                    <Input
                      id="newInviteName"
                      value={newInviteName}
                      onChange={(e) => setNewInviteName(e.target.value)}
                      placeholder="输入姓名"
                      className="mt-2"
                    />
                  </div>
                  <Button onClick={handleAddDirectInvite}>
                    <Plus className="w-4 h-4 mr-2" />
                    添加
                  </Button>
                </div>

                {directInvites.length > 0 && (
                  <div className="space-y-2">
                    <Label>已添加成员</Label>
                    {directInvites.map((invite, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between bg-gray-50 px-4 py-3 rounded-lg"
                      >
                        <span>
                          {invite.name} ({invite.studentId})
                        </span>
                        <Button
                          onClick={() => handleRemoveDirectInvite(index)}
                          variant="ghost"
                          size="sm"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <Label htmlFor="recruitmentTitle">招募标题 *</Label>
                  <Input
                    id="recruitmentTitle"
                    value={publicRecruitment.title}
                    onChange={(e) =>
                      setPublicRecruitment({ ...publicRecruitment, title: e.target.value })
                    }
                    placeholder="例如：数据库课程设计招募队友"
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="recruitmentDescription">招募描述</Label>
                  <Textarea
                    id="recruitmentDescription"
                    value={publicRecruitment.description}
                    onChange={(e) =>
                      setPublicRecruitment({ ...publicRecruitment, description: e.target.value })
                    }
                    placeholder="描述项目内容、所需技能等..."
                    rows={4}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label>所需技能</Label>
                  <div className="flex items-end gap-4 mt-2">
                    <div className="flex-1">
                      <Input
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        placeholder="例如：Python、数据分析"
                        onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                      />
                    </div>
                    <Button onClick={handleAddSkill}>
                      <Plus className="w-4 h-4 mr-2" />
                      添加
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {publicRecruitment.requiredSkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm"
                      >
                        {skill}
                        <button
                          onClick={() => handleRemoveSkill(skill)}
                          className="ml-2 hover:text-blue-900"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="availablePositions">招募人数</Label>
                    <Input
                      id="availablePositions"
                      type="number"
                      value={publicRecruitment.availablePositions}
                      onChange={(e) =>
                        setPublicRecruitment({
                          ...publicRecruitment,
                          availablePositions: Number(e.target.value),
                        })
                      }
                      min={1}
                      max={10}
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="expiresAt">招募截止日期</Label>
                    <Input
                      id="expiresAt"
                      type="date"
                      value={publicRecruitment.expiresAt}
                      onChange={(e) =>
                        setPublicRecruitment({ ...publicRecruitment, expiresAt: e.target.value })
                      }
                      className="mt-2"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-between mt-8">
              <Button onClick={handleBack} variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                上一步
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {loading ? '创建中...' : '创建项目'}
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
