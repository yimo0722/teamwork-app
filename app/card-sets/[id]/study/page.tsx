'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/layout/Navbar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ArrowLeft, RotateCcw, CheckCircle, XCircle, ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'

interface StudyCard {
  id: string
  front_content: string
  back_content: string
}

export default function StudyPage() {
  const router = useRouter()
  const params = useParams()
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [cards, setCards] = useState<StudyCard[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [isOwner, setIsOwner] = useState(false)
  const [cardSetId, setCardSetId] = useState<string>('')

  useEffect(() => {
    fetchCards()
  }, [params.id])

  const fetchCards = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()

      // 获取卡片集信息
      const { data: setData, error: setError } = await supabase
        .from('card_sets')
        .select('user_id, is_public')
        .eq('id', params.id)
        .single()

      if (setError) throw setError

      // 检查权限
      if (!setData.is_public && (!user || setData.user_id !== user.id)) {
        alert('无权学习此卡片集')
        router.push('/')
        return
      }

      setCardSetId(params.id as string)
      setIsOwner(user?.id === setData.user_id)

      // 获取卡片
      const { data: cardsData, error: cardsError } = await supabase
        .from('cards')
        .select('*')
        .eq('card_set_id', params.id)
        .order('created_at', { ascending: true })

      if (cardsError) throw cardsError

      if (!cardsData || cardsData.length === 0) {
        alert('这个卡片集还没有卡片')
        router.push(`/card-sets/${params.id}`)
        return
      }

      setCards(cardsData)
    } catch (error: any) {
      alert('加载失败：' + error.message)
      router.push('/')
    } finally {
      setLoading(false)
    }
  }

  const handleFlip = () => {
    setFlipped(!flipped)
  }

  const handleNext = () => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setFlipped(false)
    }
  }

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
      setFlipped(false)
    }
  }

  const handleMark = async (status: 'easy' | 'hard' | 'forgot') => {
    if (!isOwner) {
      handleNext()
      return
    }

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const card = cards[currentIndex]

      // 检查是否已有学习记录
      const { data: existingRecord } = await supabase
        .from('learning_records')
        .select('id, review_count')
        .eq('user_id', user.id)
        .eq('card_id', card.id)
        .single()

      const now = new Date().toISOString()

      if (existingRecord) {
        // 更新学习记录
        const updateData: any = {
          status: status === 'forgot' ? 'unreviewed' : 'reviewed',
          last_reviewed_at: now
        }

        if (status !== 'forgot') {
          updateData.review_count = existingRecord.review_count + 1
        }

        // 根据记忆情况设置下次复习时间
        if (status === 'easy') {
          updateData.next_review_at = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        } else if (status === 'hard') {
          updateData.next_review_at = new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString()
        }

        await supabase
          .from('learning_records')
          .update(updateData)
          .eq('id', existingRecord.id)
      } else {
        // 创建新的学习记录
        const newRecord: any = {
          user_id: user.id,
          card_id: card.id,
          status: status === 'forgot' ? 'unreviewed' : 'reviewed',
          review_count: status === 'forgot' ? 0 : 1,
          last_reviewed_at: now
        }

        if (status === 'easy') {
          newRecord.next_review_at = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        } else if (status === 'hard') {
          newRecord.next_review_at = new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString()
        }

        await supabase.from('learning_records').insert(newRecord)
      }

      handleNext()
    } catch (error: any) {
      console.error('记录学习状态失败:', error)
      handleNext()
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  const currentCard = cards[currentIndex]
  const progress = ((currentIndex + 1) / cards.length) * 100

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href={`/card-sets/${params.id}`} className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回卡片集
          </Link>
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">学习模式</h1>
            <span className="text-gray-600">
              {currentIndex + 1} / {cards.length}
            </span>
          </div>
          <div className="mt-4 bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        <div className="flex justify-center mb-8">
          <Card className="w-full max-w-2xl cursor-pointer" onClick={handleFlip}>
            <CardContent className="p-8 min-h-[300px] flex items-center justify-center">
              {flipped ? (
                <div className="w-full text-center">
                  <p className="text-sm text-gray-500 mb-4">背面</p>
                  <p className="text-xl whitespace-pre-wrap break-words">{currentCard.back_content}</p>
                </div>
              ) : (
                <div className="w-full text-center">
                  <p className="text-sm text-gray-500 mb-4">正面</p>
                  <p className="text-xl whitespace-pre-wrap break-words">{currentCard.front_content}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {flipped ? (
          <div className="flex justify-center space-x-4">
            <Button
              onClick={() => handleMark('forgot')}
              variant="outline"
              className="bg-red-50 border-red-300 text-red-600 hover:bg-red-100"
            >
              <XCircle className="w-5 h-5 mr-2" />
              忘记
            </Button>
            <Button
              onClick={() => handleMark('hard')}
              variant="outline"
              className="bg-yellow-50 border-yellow-300 text-yellow-600 hover:bg-yellow-100"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              困难
            </Button>
            <Button
              onClick={() => handleMark('easy')}
              className="bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="w-5 h-5 mr-2" />
              简单
            </Button>
          </div>
        ) : (
          <div className="flex justify-between items-center px-8">
            <Button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              variant="outline"
              size="lg"
            >
              <ChevronLeft className="w-5 h-5 mr-2" />
              上一张
            </Button>
            <Button onClick={handleFlip} size="lg" className="w-48">
              翻转卡片
            </Button>
            <Button
              onClick={handleNext}
              disabled={currentIndex === cards.length - 1}
              variant="outline"
              size="lg"
            >
              下一张
              <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        )}

        {currentIndex === cards.length - 1 && flipped && (
          <div className="mt-8 text-center">
            <p className="text-lg font-medium text-green-600 mb-4">🎉 恭喜完成学习！</p>
            <Link href={`/card-sets/${params.id}`}>
              <Button>返回卡片集</Button>
            </Link>
          </div>
        )}
      </main>
    </div>
  )
}
