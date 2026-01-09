'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/layout/Navbar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { ArrowLeft, Save, Trash2 } from 'lucide-react'
import Link from 'next/link'

export default function EditCardSetPage() {
  const router = useRouter()
  const params = useParams()
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [cardSet, setCardSet] = useState<any>(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    is_public: false
  })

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
      setFormData({
        title: data.title,
        description: data.description,
        is_public: data.is_public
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

    if (!formData.title.trim()) {
      alert('请输入卡片集标题')
      return
    }

    setSaving(true)

    try {
      const { error } = await supabase
        .from('card_sets')
        .update({
          title: formData.title,
          description: formData.description,
          is_public: formData.is_public
        })
        .eq('id', params.id)

      if (error) throw error

      alert('保存成功')
      router.push(`/card-sets/${params.id}`)
    } catch (error: any) {
      alert('保存失败：' + error.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('确定要删除这个卡片集吗？此操作不可恢复！')) return

    try {
      const { error } = await supabase
        .from('card_sets')
        .delete()
        .eq('id', params.id)

      if (error) throw error

      alert('删除成功')
      router.push('/')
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
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href={`/card-sets/${params.id}`} className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回卡片集
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">编辑卡片集</h1>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="title">标题 <span className="text-red-500">*</span></Label>
              <Input
                id="title"
                type="text"
                placeholder="例如：英语四级词汇"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="mt-2"
                maxLength={100}
              />
              <p className="text-sm text-gray-500 mt-1">
                {formData.title.length}/100
              </p>
            </div>

            <div>
              <Label htmlFor="description">描述</Label>
              <Textarea
                id="description"
                placeholder="描述这个卡片集的内容和用途..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="mt-2"
                rows={4}
                maxLength={500}
              />
              <p className="text-sm text-gray-500 mt-1">
                {formData.description.length}/500
              </p>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h3 className="font-medium text-gray-900">公开卡片集</h3>
                <p className="text-sm text-gray-500">
                  公开后，其他用户可以查看和学习你的卡片集
                </p>
              </div>
              <Switch
                checked={formData.is_public}
                onCheckedChange={(checked) => setFormData({ ...formData, is_public: checked })}
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
              <div>
                <h3 className="font-medium text-red-900">删除卡片集</h3>
                <p className="text-sm text-red-700">
                  此操作将永久删除卡片集及其所有卡片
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
