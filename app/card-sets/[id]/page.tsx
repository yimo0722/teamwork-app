'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/layout/Navbar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Edit, BookOpen, Share, Lock, Users } from 'lucide-react'
import Link from 'next/link'

interface CardItem {
  id: string
  front_content: string
  back_content: string
}

interface CardSet {
  id: string
  title: string
  description: string
  card_count: number
  is_public: boolean
  created_at: string
  profiles?: {
    username: string
  }
}

export default function CardSetDetailPage() {
  const router = useRouter()
  const params = useParams()
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [cardSet, setCardSet] = useState<CardSet | null>(null)
  const [cards, setCards] = useState<CardItem[]>([])
  const [isOwner, setIsOwner] = useState(false)

  useEffect(() => {
    fetchData()
  }, [params.id])

  const fetchData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()

      // 获取卡片集信息
      const { data: setData, error: setError } = await supabase
        .from('card_sets')
        .select(`
          *,
          profiles:user_id (
            username
          )
        `)
        .eq('id', params.id)
        .single()

      if (setError) throw setError

      // 检查权限
      if (!setData.is_public && (!user || setData.user_id !== user.id)) {
        alert('此卡片集为私有，您无权查看')
        router.push('/')
        return
      }

      setCardSet(setData)
      setIsOwner(user?.id === setData.user_id)

      // 获取卡片
      const { data: cardsData, error: cardsError } = await supabase
        .from('cards')
        .select('*')
        .eq('card_set_id', params.id)
        .order('created_at', { ascending: true })

      if (cardsError) throw cardsError

      setCards(cardsData || [])
    } catch (error: any) {
      alert('加载失败：' + error.message)
      router.push('/')
    } finally {
      setLoading(false)
    }
  }

  const handleStudy = () => {
    router.push(`/card-sets/${params.id}/study`)
  }

  const handleCopy = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/signin')
        return
      }

      // 创建新的卡片集
      const { data: newSet, error: setError } = await supabase
        .from('card_sets')
        .insert({
          user_id: user.id,
          title: cardSet?.title + ' (副本)',
          description: cardSet?.description,
          is_public: false,
          card_count: cardSet?.card_count || 0
        })
        .select()
        .single()

      if (setError) throw setError

      // 复制所有卡片
      if (cards.length > 0) {
        const cardsToInsert = cards.map(card => ({
          card_set_id: newSet.id,
          front_content: card.front_content,
          back_content: card.back_content,
          tags: [],
          difficulty_level: 1
        }))

        await supabase.from('cards').insert(cardsToInsert)
      }

      alert('复制成功！')
      router.push(`/card-sets/${newSet.id}`)
    } catch (error: any) {
      alert('复制失败：' + error.message)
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
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回首页
          </Link>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h1 className="text-3xl font-bold text-gray-900">{cardSet?.title}</h1>
                {cardSet?.is_public ? (
                  <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800">
                    <Users className="w-3 h-3 mr-1" />
                    公开
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800">
                    <Lock className="w-3 h-3 mr-1" />
                    私有
                  </span>
                )}
              </div>
              <p className="text-gray-600">{cardSet?.description || '暂无描述'}</p>
              <div className="mt-2 text-sm text-gray-500">
                <span>创建者：{cardSet?.profiles?.username || '匿名用户'}</span>
                {' · '}
                <span>{new Date(cardSet?.created_at || '').toLocaleDateString()}</span>
              </div>
            </div>
            <div className="flex items-center space-x-2 ml-4">
              {isOwner && (
                <Link href={`/card-sets/${params.id}/edit`}>
                  <Button variant="outline">
                    <Edit className="w-4 h-4 mr-2" />
                    编辑
                  </Button>
                </Link>
              )}
              {cards.length > 0 && (
                <Button onClick={handleStudy}>
                  <BookOpen className="w-4 h-4 mr-2" />
                  开始学习
                </Button>
              )}
              {!isOwner && (
                <Button variant="outline" onClick={handleCopy}>
                  <Share className="w-4 h-4 mr-2" />
                  复制
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* 卡片统计 */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">卡片总数</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{cards.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">状态</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-semibold">
                {cardSet?.is_public ? '公开' : '私有'}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">创建时间</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-semibold">
                {new Date(cardSet?.created_at || '').toLocaleDateString()}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 卡片列表 */}
        {cards.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-600 mb-4">这个卡片集还没有卡片</p>
              {isOwner && (
                <Link href={`/card-sets/${params.id}/cards/new`}>
                  <Button>添加第一张卡片</Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cards.map((card, index) => (
              <Card key={card.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-gray-500">#{index + 1}</span>
                    {isOwner && (
                      <Link href={`/cards/${card.id}/edit`}>
                        <Button variant="ghost" size="sm" className="text-gray-500 hover:text-gray-700">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </Link>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                    <strong>正面：</strong>{card.front_content}
                  </p>
                  <p className="text-sm text-gray-600 line-clamp-2">
                    <strong>背面：</strong>{card.back_content}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {isOwner && cards.length > 0 && (
          <div className="mt-6 flex justify-center">
            <Link href={`/card-sets/${params.id}/cards/new`}>
              <Button>
                添加卡片
              </Button>
            </Link>
          </div>
        )}
      </main>
    </div>
  )
}
