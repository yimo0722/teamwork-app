import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// GET /api/projects - 获取项目列表
export async function GET(request: Request) {
  const supabase = await createClient()
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get('userId')

  if (!userId) {
    return NextResponse.json({ error: '未提供用户ID' }, { status: 400 })
  }

  try {
    // 获取用户参与的项目
    const { data, error } = await supabase
      .from('project_members')
      .select(`
        project_id,
        role,
        projects!inner(
          id,
          name,
          description,
          course_name,
          course_code,
          deadline,
          start_date,
          created_at,
          status,
          created_by,
          profiles:created_by (
            username,
            avatar_url
          )
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw error

    const projects = data?.map((item: any) => ({
      ...item.projects,
      member_role: item.role,
    }))

    return NextResponse.json({ projects })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '获取项目列表失败' },
      { status: 500 }
    )
  }
}

// POST /api/projects - 创建项目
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
    const { name, description, course_name, course_code, project_type, deadline, collaboration_rules } = body

    if (!name || !description) {
      return NextResponse.json({ error: '项目名称和描述为必填项' }, { status: 400 })
    }

    const { data: project, error } = await supabase
      .from('projects')
      .insert({
        name: name.trim(),
        description: description.trim(),
        course_name: course_name?.trim() || null,
        course_code: course_code?.trim() || null,
        project_type: project_type || 'assignment',
        deadline: deadline || null,
        created_by: user.id,
        collaboration_rules: collaboration_rules || {},
        status: 'planning',
      })
      .select()
      .single()

    if (error) throw error

    // 添加创建者为组长
    await supabase.from('project_members').insert({
      project_id: project.id,
      user_id: user.id,
      role: 'leader',
      status: 'active',
    })

    return NextResponse.json({ project }, { status: 201 })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '创建项目失败' },
      { status: 500 }
    )
  }
}
