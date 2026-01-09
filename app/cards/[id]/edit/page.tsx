'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/layout/Navbar'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { ArrowLeft, Save, Trash2 } from 'lucide-react'
import Link from 'next/link'

export default function EditCardPage() {
  const router = useRouter()
  const params = useParams()
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [card, setCard] = useState<any>(null)
  const [formData, setFormData] = useState({
    front_content: '',
    back_content: ''
  })

  useEffect(() => {
    fetchCard()
  }, [params.id])

  const fetchCard = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/signin')
        return
      }

      const { data, error } = await supabase
        .from('cards')
        .select(`
          *,
          card_sets (
            user_id,
            id
          )
        `)
        .eq('id', params.id)
        .single()

      if (error) throw error
      if (data.card_sets.user_id !== user.id) {
        alert('无权编辑此卡片')
        router.push('/')
        return
      }

      setCard(data)
      setFormData({
        front_content: data.front_content,
        back_content: data.back_content
      })
    } catch (error: any) {
      alert('加载失败：' + error.message)
      router.push('/')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.front_content.trim() || !formData.back_content.trim()) {
      alert('请填写卡片的正面和背面内容')
      return
    }

    setSaving(true)

    try {
      const { error } = await supabase
        .from('cards')
        .update({
          front_content: formData.front_content.trim(),
          back_content: formData.back_content.trim()
        })
        .eq('id', params.id)

      if (error) throw error

      alert('保存成功')
      router.push(`/card-sets/${card.card_sets.id}`)
    } catch (error: any) {
      alert('保存失败：' + error.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('确定要删除这张卡片吗？')) return

    try {
      const { error } = await supabase
        .from('cards')
        .delete()
        .eq('id', params.id)

      if (error) throw error

      // 更新卡片集的卡片计数
      await supabase.rpc('decrement_card_count', { card_set_id: card.card_sets.id })

      alert('删除成功')
      router.push(`/card-sets/${card.card_sets.id}`)
    } catch (error: any) {
      alert('删除失败：' + error.message)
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
          <Link href={`/card-sets/${card.card_sets.id}`} className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回卡片集
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">编辑卡片</h1>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="front">正面内容 <span className="text-red-500">*</span></Label>
              <Textarea
                id="front"
                placeholder="输入卡片正面的内容..."
                value={formData.front_content}
                onChange={(e) => setFormData({ ...formData, front_content: e.target.value })}
                className="mt-2"
                rows={4}
              />
            </div>

            <div>
              <Label htmlFor="back">背面内容 <span className="text-red-500">*</span></Label>
              <Textarea
                id="back"
                placeholder="输入卡片背面的内容..."
                value={formData.back_content}
                onChange={(e) => setFormData({ ...formData, back_content: e.target.value })}
                className="mt-2"
                rows={4}
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
              <div>
                <h3 className="font-medium text-red-900">删除卡片</h3>
                <p className="text-sm text-red-700">
                  此操作将永久删除这张卡片
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                className="border-red-300 text-red-600 hover:bg-red-100"
                onClick={handleDelete}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                删除
              </Button>
            </div>

            <div className="flex justify-end space-x-4 pt-6 border-t">
              <Link href={`/card-sets/${card.card_sets.id}`}>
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
                    保存更改
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}
