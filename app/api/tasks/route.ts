import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// GET /api/tasks - 获取任务列表
export async function GET(request: Request) {
  const supabase = await createClient()
  const { searchParams } = new URL(request.url)
  const projectId = searchParams.get('projectId')
  const status = searchParams.get('status')

  if (!projectId) {
    return NextResponse.json({ error: '未提供项目ID' }, { status: 400 })
  }

  try {
    let query = supabase
      .from('tasks')
      .select(`
        *,
        assignee:assignee_id (
          username,
          avatar_url
        )
      `)
      .eq('project_id', projectId)
      .order('position', { ascending: true })

    if (status) {
      query = query.eq('status', status)
    }

    const { data, error } = await query

    if (error) throw error

    return NextResponse.json({ tasks: data || [] })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '获取任务列表失败' },
      { status: 500 }
    )
  }
}

// POST /api/tasks - 创建任务
export async function POST(request: Request) {
  const supabase = await createClient()

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: '未登录' }, { status: 401 })
    }

    const body = await request.json()
    const { project_id, title, description, priority, deadline, status } = body

    if (!project_id || !title) {
      return NextResponse.json(
        { error: '项目ID和任务标题为必填项' },
        { status: 400 }
      )
    }

    // 获取当前该状态下的任务数量，用于排序
    const { data: existingTasks } = await supabase
      .from('tasks')
      .select('id')
      .eq('project_id', project_id)
      .eq('status', status || 'todo')

    const { data: task, error } = await supabase
      .from('tasks')
      .insert({
        project_id,
        title: title.trim(),
        description: description?.trim() || null,
        priority: priority || 'medium',
        deadline: deadline || null,
        status: status || 'todo',
        created_by: user.id,
        position: (existingTasks?.length || 0),
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ task }, { status: 201 })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '创建任务失败' },
      { status: 500 }
    )
  }
}
