'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams, useRouter } from 'next/navigation'
import { MainLayout } from '@/components/layout/MainLayout'
import { GlassCard } from '@/components/ui/glass-card'
import { GradientButton } from '@/components/ui/gradient-button'
import { FloatingButton } from '@/components/ui/floating-button'
import { KanbanColumn } from '@/components/ui/kanban-column'
import { TaskCard } from '@/components/ui/task-card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { ArrowLeft, LayoutGrid, List, GanttChart, X } from 'lucide-react'
import Link from 'next/link'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface Task {
  id: string
  title: string
  description: string
  status: 'todo' | 'in_progress' | 'review' | 'completed' | 'blocked'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  assignee_id: string | null
  deadline: string | null
  created_at: string
  position: number
  assignee?: {
    username: string
    avatar_url: string | null
  }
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

interface ViewMode {
  value: 'kanban' | 'list' | 'gantt'
  label: string
  icon: React.ElementType
}

const VIEW_MODES: ViewMode[] = [
  { value: 'kanban', label: '看板视图', icon: LayoutGrid },
  { value: 'list', label: '列表视图', icon: List },
  { value: 'gantt', label: '甘特图', icon: GanttChart },
]

const COLUMNS = [
  { id: 'todo', title: '待办', color: 'purple' as const },
  { id: 'in_progress', title: '进行中', color: 'blue' as const },
  { id: 'review', title: '待验收', color: 'orange' as const },
  { id: 'completed', title: '已完成', color: 'green' as const },
  { id: 'blocked', title: '阻塞', color: 'orange' as const },
]

const PRIORITIES = {
  low: { label: '低', color: 'low' as const },
  medium: { label: '中', color: 'medium' as const },
  high: { label: '高', color: 'high' as const },
  urgent: { label: '紧急', color: 'high' as const },
}

export default function TaskBoard() {
  const params = useParams()
  const router = useRouter()
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [tasks, setTasks] = useState<Task[]>([])
  const [viewMode, setViewMode] = useState<'kanban' | 'list' | 'gantt'>('kanban')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showTaskDetail, setShowTaskDetail] = useState<Task | null>(null)
  const [projectName, setProjectName] = useState('')
  const [projectMembers, setProjectMembers] = useState<ProjectMember[]>([])
  const [editingAssignee, setEditingAssignee] = useState<{ taskId: string; assigneeId: string | null } | null>(null)

  // 新建任务表单
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium' as Task['priority'],
    deadline: '',
    assigneeId: '' as string | null,
  })

  useEffect(() => {
    fetchTasks()
    fetchProjectMembers()
  }, [params.id])

  const fetchTasks = async () => {
    setLoading(true)

    try {
      const { data, error } = await supabase
        .from('tasks')
        .select(`
          *,
          assignee:assignee_id (
            username,
            avatar_url
          )
        `)
        .eq('project_id', params.id)
        .order('position', { ascending: true })

      if (error) throw error
      setTasks(data || [])

      // 获取项目名称
      const { data: project } = await supabase
        .from('projects')
        .select('name')
        .eq('id', params.id)
        .single()

      if (project) {
        setProjectName(project.name)
      }
    } catch (error: any) {
      console.error('Error fetching tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchProjectMembers = async () => {
    try {
      const { data, error } = await supabase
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
        .eq('status', 'active')

      if (error) throw error
      setProjectMembers(data || [])
    } catch (error: any) {
      console.error('Error fetching project members:', error)
    }
  }

  const handleCreateTask = async () => {
    if (!newTask.title.trim()) return

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push('/auth/signin')
        return
      }

      const { data: newTaskData, error } = await supabase
        .from('tasks')
        .insert({
          project_id: params.id,
          title: newTask.title.trim(),
          description: newTask.description.trim(),
          status: 'todo',
          priority: newTask.priority,
          deadline: newTask.deadline || null,
          assignee_id: newTask.assigneeId || null,
          created_by: user.id,
          position: tasks.filter((t) => t.status === 'todo').length,
        })
        .select(`
          *,
          assignee:assignee_id (
            username,
            avatar_url
          )
        `)
        .single()

      if (error) throw error

      setShowCreateModal(false)
      setNewTask({ title: '', description: '', priority: 'medium', deadline: '', assigneeId: '' })

      // 本地添加新任务,避免重新获取数据
      if (newTaskData) {
        setTasks(prevTasks => [...prevTasks, newTaskData as Task])
      }
    } catch (error: any) {
      console.error('Error creating task:', error)
      alert('创建任务失败：' + error.message)
    }
  }

  const handleAssigneeChange = async (taskId: string, assigneeId: string | null) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ assignee_id: assigneeId })
        .eq('id', taskId)

      if (error) throw error

      // 本地更新状态,避免重新获取数据
      setTasks(prevTasks => prevTasks.map(task =>
        task.id === taskId
          ? {
              ...task,
              assignee_id: assigneeId,
              assignee: assigneeId
                ? (() => {
                    const member = projectMembers.find(m => m.profiles.id === assigneeId)
                    return member ? {
                      username: member.profiles.username,
                      avatar_url: member.profiles.avatar_url
                    } : undefined
                  })()
                : undefined
            }
          : task
      ))
      setEditingAssignee(null)
    } catch (error: any) {
      alert('分配任务失败：' + error.message)
    }
  }

  const handleStatusChange = async (taskId: string, newStatus: Task['status']) => {
    try {
      // 先获取当前任务信息
      const { data: currentTask } = await supabase
        .from('tasks')
        .select('*, profiles:assignee_id (id)')
        .eq('id', taskId)
        .single()

      const { error } = await supabase
        .from('tasks')
        .update({ status: newStatus })
        .eq('id', taskId)

      if (error) throw error

      // 如果任务状态变为已完成,并且有分配人,则给用户加10分
      if (newStatus === 'completed' && currentTask?.assignee_id) {
        const assigneeId = currentTask.assignee_id

        // 更新用户积分
        const { data: profile } = await supabase
          .from('profiles')
          .select('total_points')
          .eq('id', assigneeId)
          .single()

        if (profile) {
          await supabase
            .from('profiles')
            .update({ total_points: (profile.total_points || 0) + 10 })
            .eq('id', assigneeId)
        }

        // 添加积分记录
        await supabase
          .from('point_records')
          .insert({
            user_id: assigneeId,
            project_id: params.id,
            points: 10,
            reason: '完成任务',
            related_id: taskId,
            related_type: 'task'
          })
      }

      // 本地更新状态,避免重新获取数据
      setTasks(prevTasks => prevTasks.map(task =>
        task.id === taskId ? { ...task, status: newStatus } : task
      ))
    } catch (error: any) {
      alert('更新任务状态失败：' + error.message)
    }
  }

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('确定要删除这个任务吗？')) return

    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId)

      if (error) throw error

      // 本地更新状态,避免重新获取数据
      setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId))
    } catch (error: any) {
      console.error('Error deleting task:', error)
    }
  }

  const getTasksByStatus = (status: Task['status']) => {
    return tasks.filter((task) => task.status === status)
  }

  const isOverdue = (deadline: string | null) => {
    if (!deadline) return false
    return new Date(deadline) < new Date()
  }

  // 渲染看板视图
  const renderKanbanView = () => (
    <div className="flex gap-6 overflow-x-auto pb-4">
      {COLUMNS.map((column) => (
        <KanbanColumn
          key={column.id}
          color={column.color}
          title={column.title}
          count={getTasksByStatus(column.id as Task['status']).length}
        >
          <div className="space-y-3">
            {getTasksByStatus(column.id as Task['status']).map((task) => (
              <TaskCard
                key={task.id}
                priority={PRIORITIES[task.priority].color}
                title={task.title}
                description={task.description}
                deadline={task.deadline || undefined}
                assignee={task.assignee ? {
                  name: task.assignee.username,
                  avatar: task.assignee.avatar_url,
                } : undefined}
                tag={isOverdue(task.deadline || '') ? '已逾期' : undefined}
                onClick={() => setShowTaskDetail(task)}
              />
            ))}
          </div>
        </KanbanColumn>
      ))}
    </div>
  )

  // 渲染列表视图
  const renderListView = () => (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50 border-b">
          <tr>
            <th className="text-left px-6 py-3 text-sm font-medium text-gray-900">任务</th>
            <th className="text-left px-6 py-3 text-sm font-medium text-gray-900">优先级</th>
            <th className="text-left px-6 py-3 text-sm font-medium text-gray-900">负责人</th>
            <th className="text-left px-6 py-3 text-sm font-medium text-gray-900">截止日期</th>
            <th className="text-left px-6 py-3 text-sm font-medium text-gray-900">状态</th>
            <th className="text-right px-6 py-3 text-sm font-medium text-gray-900">操作</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {tasks.map((task) => (
            <tr key={task.id} className="hover:bg-gray-50">
              <td className="px-6 py-4">
                <div>
                  <p className="font-medium text-gray-900">{task.title}</p>
                  {task.description && (
                    <p className="text-sm text-gray-600 line-clamp-1">{task.description}</p>
                  )}
                </div>
              </td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 text-xs font-medium rounded ${PRIORITIES[task.priority].color}`}>
                  {PRIORITIES[task.priority].label}
                </span>
              </td>
              <td className="px-6 py-4">
                {task.assignee ? task.assignee.username : '-'}
              </td>
              <td className="px-6 py-4">
                {task.deadline ? (
                  <span className={isOverdue(task.deadline) ? 'text-red-600' : ''}>
                    {new Date(task.deadline).toLocaleDateString()}
                  </span>
                ) : '-'}
              </td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 text-xs font-medium rounded ${
                  task.status === 'completed' ? 'bg-green-100 text-green-700' :
                  task.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                  task.status === 'review' ? 'bg-yellow-100 text-yellow-700' :
                  task.status === 'blocked' ? 'bg-red-100 text-red-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {COLUMNS.find(c => c.id === task.status)?.title}
                </span>
              </td>
              <td className="px-6 py-4 text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowTaskDetail(task)}
                >
                  查看详情
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

  // 渲染甘特图视图
  const renderGanttView = () => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4">甘特图视图</h3>
      <p className="text-gray-600">甘特图功能开发中...</p>
    </div>
  )

  if (loading) {
    return (
      <MainLayout>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600"></div>
          </div>
        </main>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 头部 - 现代化设计 */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8">
          <div className="flex items-center space-x-4">
            <Link
              href={`/projects/${params.id}`}
              className="p-2 hover:bg-white/50 rounded-xl transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                任务看板
              </h1>
              <p className="text-gray-600">{projectName}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {/* 视图切换 */}
            <div className="flex bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm p-1.5 border border-white/50">
              {VIEW_MODES.map((mode) => {
                const Icon = mode.icon
                return (
                  <button
                    key={mode.value}
                    onClick={() => setViewMode(mode.value as any)}
                    className={`px-4 py-2 rounded-xl transition-all duration-300 ${
                      viewMode === mode.value
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                    title={mode.label}
                  >
                    <Icon className="w-5 h-5" />
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* 悬浮的新建任务按钮 */}
        <FloatingButton onClick={() => setShowCreateModal(true)} />

        {/* 视图内容 */}
        {viewMode === 'kanban' && renderKanbanView()}
        {viewMode === 'list' && renderListView()}
        {viewMode === 'gantt' && renderGanttView()}

        {/* 新建任务弹窗 */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <GlassCard className="max-w-2xl w-full p-6 animate-scale-in">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">新建任务</h2>
                <button
                  onClick={() => {
                    setShowCreateModal(false)
                    setNewTask({ title: '', description: '', priority: 'medium', deadline: '', assigneeId: '' })
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <div className="space-y-5">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="taskTitle">任务标题 *</Label>
                    <Input
                      id="taskTitle"
                      value={newTask.title}
                      onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                      placeholder="输入任务标题"
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="taskDescription">任务描述</Label>
                    <Textarea
                      id="taskDescription"
                      value={newTask.description}
                      onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                      placeholder="输入任务描述"
                      rows={4}
                      className="mt-2"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="taskPriority">优先级</Label>
                      <Select
                        value={newTask.priority}
                        onValueChange={(value: any) => setNewTask({ ...newTask, priority: value })}
                      >
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">低</SelectItem>
                          <SelectItem value="medium">中</SelectItem>
                          <SelectItem value="high">高</SelectItem>
                          <SelectItem value="urgent">紧急</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="taskDeadline">截止日期</Label>
                      <Input
                        id="taskDeadline"
                        type="date"
                        value={newTask.deadline}
                        onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })}
                        className="mt-2"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="taskAssignee">负责人</Label>
                    <Select
                      value={newTask.assigneeId || 'unassigned'}
                      onValueChange={(value) => setNewTask({ ...newTask, assigneeId: value === 'unassigned' ? null : value })}
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="选择负责人" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unassigned">未分配</SelectItem>
                        {projectMembers.map((member) => (
                          <SelectItem key={member.profiles.id} value={member.profiles.id}>
                            {member.profiles.username}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      onClick={() => {
                        setShowCreateModal(false)
                        setNewTask({ title: '', description: '', priority: 'medium', deadline: '', assigneeId: '' })
                      }}
                      className="px-6 py-3 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                    >
                      取消
                    </button>
                    <GradientButton onClick={handleCreateTask} variant="primary">
                      创建任务
                    </GradientButton>
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>
        )}

        {/* 任务详情弹窗 */}
        {showTaskDetail && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <GlassCard className="max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 animate-scale-in">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-gray-900">{showTaskDetail.title}</h2>
                <button
                  onClick={() => setShowTaskDetail(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <div className="space-y-5">
                <div className="space-y-4">
                  <div>
                    <Label>状态</Label>
                    <div className="mt-2">
                      <Select
                        value={showTaskDetail.status}
                        onValueChange={(value: any) => {
                          handleStatusChange(showTaskDetail.id, value)
                          setShowTaskDetail({ ...showTaskDetail, status: value })
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {COLUMNS.map((col) => (
                            <SelectItem key={col.id} value={col.id}>
                              {col.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label>优先级</Label>
                    <div className="mt-2">
                      <span className={`px-3 py-1 text-sm font-medium rounded ${PRIORITIES[showTaskDetail.priority].color}`}>
                        {PRIORITIES[showTaskDetail.priority].label}
                      </span>
                    </div>
                  </div>

                  <div>
                    <Label>负责人</Label>
                    <div className="mt-2">
                      {editingAssignee?.taskId === showTaskDetail.id ? (
                        <div className="flex gap-2">
                          <Select
                            value={editingAssignee.assigneeId || 'unassigned'}
                            onValueChange={(value) => {
                              const newAssigneeId = value === 'unassigned' ? null : value
                              setEditingAssignee({ ...editingAssignee, assigneeId: newAssigneeId })
                            }}
                          >
                            <SelectTrigger className="w-48">
                              <SelectValue placeholder="选择负责人" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="unassigned">未分配</SelectItem>
                              {projectMembers.map((member) => (
                                <SelectItem key={member.profiles.id} value={member.profiles.id}>
                                  {member.profiles.username}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Button size="sm" onClick={() => handleAssigneeChange(showTaskDetail.id, editingAssignee.assigneeId)}>
                            确认
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setEditingAssignee(null)}>
                            取消
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          {showTaskDetail.assignee ? (
                            <div className="flex items-center gap-2">
                              {showTaskDetail.assignee.avatar_url ? (
                                <img
                                  src={showTaskDetail.assignee.avatar_url}
                                  alt={showTaskDetail.assignee.username}
                                  className="w-8 h-8 rounded-full object-cover"
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                                  <span className="text-sm font-semibold text-blue-600">
                                    {showTaskDetail.assignee.username.charAt(0).toUpperCase()}
                                  </span>
                                </div>
                              )}
                              <span className="text-gray-700">{showTaskDetail.assignee.username}</span>
                            </div>
                          ) : (
                            <span className="text-gray-400">未分配</span>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingAssignee({ taskId: showTaskDetail.id, assigneeId: showTaskDetail.assignee_id })}
                          >
                            更改
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  {showTaskDetail.description && (
                    <div>
                      <Label>描述</Label>
                      <p className="mt-2 text-gray-700">{showTaskDetail.description}</p>
                    </div>
                  )}

                  {showTaskDetail.deadline && (
                    <div>
                      <Label>截止日期</Label>
                      <p className={`mt-2 ${isOverdue(showTaskDetail.deadline) ? 'text-red-600' : 'text-gray-700'}`}>
                        {new Date(showTaskDetail.deadline).toLocaleString()}
                      </p>
                    </div>
                  )}

                  {showTaskDetail.assignee && (
                    <div>
                      <Label>负责人</Label>
                      <p className="mt-2 text-gray-700">{showTaskDetail.assignee.username}</p>
                    </div>
                  )}

                  <div className="flex justify-between pt-6 border-t">
                    <button
                      onClick={() => handleDeleteTask(showTaskDetail.id)}
                      className="px-6 py-3 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 transition-colors font-medium"
                    >
                      删除任务
                    </button>
                    <button
                      onClick={() => setShowTaskDetail(null)}
                      className="px-6 py-3 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                    >
                      关闭
                    </button>
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>
        )}
      </main>
    </MainLayout>
  )
}
