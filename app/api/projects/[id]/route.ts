import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// GET /api/projects/[id] - 获取项目详情
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient()

  try {
    const { id } = await params

    const { data, error } = await supabase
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
      .eq('id', id)
      .single()

    if (error) throw error

    return NextResponse.json({ project: data })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '获取项目详情失败' },
      { status: 500 }
    )
  }
}

// PATCH /api/projects/[id] - 更新项目
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient()

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: '未登录' }, { status: 401 })
    }

    const { id } = await params

    const body = await request.json()

    // 检查用户是否有权限（是创建者或组长）
    const { data: project } = await supabase
      .from('projects')
      .select('created_by')
      .eq('id', id)
      .single()

    if (!project || (project.created_by !== user.id && project.created_by !== body.created_by)) {
      return NextResponse.json({ error: '没有权限修改此项目' }, { status: 403 })
    }

    const { data: updatedProject, error } = await supabase
      .from('projects')
      .update({
        ...body,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ project: updatedProject })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '更新项目失败' },
      { status: 500 }
    )
  }
}

// DELETE /api/projects/[id] - 删除项目
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient()

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: '未登录' }, { status: 401 })
    }

    const { id } = await params

    // 检查用户是否有权限
    const { data: project } = await supabase
      .from('projects')
      .select('created_by')
      .eq('id', id)
      .single()

    if (!project || project.created_by !== user.id) {
      return NextResponse.json({ error: '没有权限删除此项目' }, { status: 403 })
    }

    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '删除项目失败' },
      { status: 500 }
    )
  }
}
