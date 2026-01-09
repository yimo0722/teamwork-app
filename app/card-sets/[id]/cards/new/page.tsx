'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/layout/Navbar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { ArrowLeft, Save, Plus, Trash2 } from 'lucide-react'
import Link from 'next/link'

interface CardFormData {
  front_content: string
  back_content: string
  tags: string[]
}

export default function NewCardPage() {
  const router = useRouter()
  const params = useParams()
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [cardSet, setCardSet] = useState<any>(null)
  const [cards, setCards] = useState<CardFormData[]>([
    { front_content: '', back_content: '', tags: [] }
  ])

  useEffect(() => {
    fetchCardSet()
  }, [params.id])

  const fetchCardSet = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/signin')
        return
      }

      const { data, error } = await supabase
        .from('card_sets')
        .select('*')
        .eq('id', params.id)
        .single()

      if (error) throw error
      if (data.user_id !== user.id) {
        alert('无权编辑此卡片集')
        router.push('/')
        return
      }

      setCardSet(data)
    } catch (error: any) {
      alert('加载失败：' + error.message)
      router.push('/')
    } finally {
      setLoading(false)
    }
  }

  const handleCardChange = (index: number, field: keyof CardFormData, value: string | string[]) => {
    const newCards = [...cards]
    newCards[index][field] = value as any
    setCards(newCards)
  }

  const handleAddCard = () => {
    setCards([...cards, { front_content: '', back_content: '', tags: [] }])
  }

  const handleRemoveCard = (index: number) => {
    if (cards.length === 1) {
      alert('至少需要一张卡片')
      return
    }
    setCards(cards.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // 验证
    const invalidCard = cards.find(
      card => !card.front_content.trim() || !card.back_content.trim()
    )
    if (invalidCard) {
      alert('请填写所有卡片的正面和背面内容')
      return
    }

    setSaving(true)

    try {
      // 批量插入卡片
      const cardsToInsert = cards.map(card => ({
        card_set_id: params.id,
        front_content: card.front_content.trim(),
        back_content: card.back_content.trim(),
        tags: [],
        difficulty_level: 1
      }))

      const { error } = await supabase.from('cards').insert(cardsToInsert)

      if (error) throw error

      // 更新卡片集的卡片计数
      const { data: currentSet } = await supabase
        .from('card_sets')
        .select('card_count')
        .eq('id', params.id)
        .single()

      await supabase
        .from('card_sets')
        .update({ card_count: (currentSet?.card_count || 0) + cards.length })
        .eq('id', params.id)

      alert('添加成功！')
      router.push(`/card-sets/${params.id}`)
    } catch (error: any) {
      alert('添加失败：' + error.message)
    } finally {
      setSaving(false)
    }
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
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href={`/card-sets/${params.id}`} className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回卡片集
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">添加卡片</h1>
          <p className="text-gray-600 mt-1">
            卡片集：{cardSet?.title}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {cards.map((card, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm p-6 relative">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-gray-500">卡片 #{index + 1}</span>
                {cards.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={() => handleRemoveCard(index)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor={`front-${index}`}>正面内容 <span className="text-red-500">*</span></Label>
                  <Textarea
                    id={`front-${index}`}
                    placeholder="输入卡片正面的内容..."
                    value={card.front_content}
                    onChange={(e) => handleCardChange(index, 'front_content', e.target.value)}
                    className="mt-2"
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor={`back-${index}`}>背面内容 <span className="text-red-500">*</span></Label>
                  <Textarea
                    id={`back-${index}`}
                    placeholder="输入卡片背面的内容..."
                    value={card.back_content}
                    onChange={(e) => handleCardChange(index, 'back_content', e.target.value)}
                    className="mt-2"
                    rows={3}
                  />
                </div>
              </div>
            </div>
          ))}

          <div className="flex justify-center">
            <Button
              type="button"
              variant="outline"
              onClick={handleAddCard}
              className="w-full"
            >
              <Plus className="w-4 h-4 mr-2" />
              添加另一张卡片
            </Button>
          </div>

          <div className="flex justify-end space-x-4 pt-6 border-t">
            <Link href={`/card-sets/${params.id}`}>
              <Button type="button" variant="outline">
                取消
              </Button>
            </Link>
            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  保存中...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  保存卡片
                </>
              )}
            </Button>
          </div>
        </form>
      </main>
    </div>
  )
}
