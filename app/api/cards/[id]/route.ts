import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { id } = await params

    const { data, error } = await supabase
      .from('cards')
      .select(`
        *,
        card_sets (
          user_id,
          is_public
        )
      `)
      .eq('id', id)
      .single()

    if (error) throw error

    // 检查权限
    const cardSet = data.card_sets as any
    if (!cardSet.is_public && (!user || cardSet.user_id !== user.id)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    return NextResponse.json({ data })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    // 验证所有权
    const { data: existingCard, error: fetchError } = await supabase
      .from('cards')
      .select(`
        *,
        card_sets (
          user_id
        )
      `)
      .eq('id', id)
      .single()

    if (fetchError) throw fetchError

    const cardSet = existingCard.card_sets as any
    if (cardSet.user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { front_content, back_content, tags, difficulty_level } = body

    const updateData: any = {}
    if (front_content !== undefined) updateData.front_content = front_content.trim()
    if (back_content !== undefined) updateData.back_content = back_content.trim()
    if (tags !== undefined) updateData.tags = tags
    if (difficulty_level !== undefined) updateData.difficulty_level = difficulty_level

    const { data, error } = await supabase
      .from('cards')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ data })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    // 验证所有权
    const { data: existingCard, error: fetchError } = await supabase
      .from('cards')
      .select(`
        *,
        card_sets (
          user_id
        )
      `)
      .eq('id', id)
      .single()

    if (fetchError) throw fetchError

    const cardSet = existingCard.card_sets as any
    if (cardSet.user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const cardSetId = cardSet.id

    const { error } = await supabase
      .from('cards')
      .delete()
      .eq('id', id)

    if (error) throw error

    // 更新卡片集计数
    await supabase.rpc('decrement_card_count', { card_set_id: cardSetId })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
