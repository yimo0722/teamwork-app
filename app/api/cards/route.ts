import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { card_set_id, front_content, back_content, tags } = body

    if (!card_set_id || !front_content?.trim() || !back_content?.trim()) {
      return NextResponse.json(
        { error: 'card_set_id, front_content, and back_content are required' },
        { status: 400 }
      )
    }

    // 验证卡片集所有权
    const { data: cardSet, error: setError } = await supabase
      .from('card_sets')
      .select('user_id')
      .eq('id', card_set_id)
      .single()

    if (setError) throw setError
    if (cardSet.user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // 创建卡片
    const { data, error } = await supabase
      .from('cards')
      .insert({
        card_set_id,
        front_content: front_content.trim(),
        back_content: back_content.trim(),
        tags: tags || [],
        difficulty_level: 1
      })
      .select()
      .single()

    if (error) throw error

    // 更新卡片集计数
    await supabase.rpc('increment_card_count', { card_set_id })

    return NextResponse.json({ data })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { searchParams } = new URL(request.url)
    const cardSetId = searchParams.get('card_set_id')

    if (!cardSetId) {
      return NextResponse.json({ error: 'card_set_id is required' }, { status: 400 })
    }

    // 获取卡片集信息验证权限
    const { data: cardSet } = await supabase
      .from('card_sets')
      .select('is_public, user_id')
      .eq('id', cardSetId)
      .single()

    if (!cardSet) {
      return NextResponse.json({ error: 'Card set not found' }, { status: 404 })
    }

    // 检查权限
    if (!cardSet.is_public && (!user || cardSet.user_id !== user.id)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { data, error } = await supabase
      .from('cards')
      .select('*')
      .eq('card_set_id', cardSetId)
      .order('created_at', { ascending: true })

    if (error) throw error

    return NextResponse.json({ data })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
