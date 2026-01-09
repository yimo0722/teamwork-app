'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, Users, Clock, ArrowUp, ArrowDown, Plus, Trash2 } from 'lucide-react'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'

interface VoteOption {
  id: string
  text: string
  position: number
  voteCount: number
  hasVoted: boolean
}

interface Vote {
  id: string
  title: string
  description: string | null
  vote_type: 'single' | 'multiple'
  is_anonymous: boolean
  end_at: string | null
  status: 'active' | 'ended'
  created_at: string
  created_by: string
  options: VoteOption[]
  totalVotes: number
  hasVoted?: boolean
}

interface VoteCardProps {
  vote: Vote
  currentUserId: string | null
  isCreator: boolean
  onVote: (voteId: string, optionIds: string[]) => Promise<void>
  onDelete?: (voteId: string) => Promise<void>
}

function VoteCard({ vote, currentUserId, isCreator, onVote, onDelete }: VoteCardProps) {
  const [selectedOptions, setSelectedOptions] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [hasVoted, setHasVoted] = useState(vote.hasVoted || false)

  const handleVote = async () => {
    if (!currentUserId || selectedOptions.length === 0) return
    setIsSubmitting(true)
    await onVote(vote.id, selectedOptions)
    setHasVoted(true)
    setIsSubmitting(false)
  }

  const getPercentage = (count: number) => {
    if (vote.totalVotes === 0) return 0
    return Math.round((count / vote.totalVotes) * 100)
  }

  const isEnded = new Date(vote.end_at || '') < new Date() || vote.status === 'ended'

  return (
    <Card className="bg-white shadow-md">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <CardTitle className="text-lg">{vote.title}</CardTitle>
              {vote.is_anonymous && <Badge variant="secondary">匿名</Badge>}
              {isEnded ? (
                <Badge variant="outline">已结束</Badge>
              ) : (
                <Badge className="bg-green-100 text-green-700">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  进行中
                </Badge>
              )}
            </div>
            {vote.description && <p className="text-sm text-gray-600 mb-2">{vote.description}</p>}
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <span className="flex items-center">
                <Users className="w-3 h-3 mr-1" />
                {vote.totalVotes} 人参与
              </span>
              <span className="flex items-center">
                <Clock className="w-3 h-3 mr-1" />
                {vote.end_at ? new Date(vote.end_at).toLocaleDateString('zh-CN') : '无截止时间'}
              </span>
            </div>
          </div>
          {isCreator && onDelete && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(vote.id)}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {!hasVoted && !isEnded ? (
          <div className="space-y-3">
            {vote.options
              .sort((a, b) => a.position - b.position)
              .map((option) => (
                <button
                  key={option.id}
                  onClick={() => {
                    if (vote.vote_type === 'single') {
                      setSelectedOptions([option.id])
                    } else {
                      setSelectedOptions(prev =>
                        prev.includes(option.id)
                          ? prev.filter(id => id !== option.id)
                          : [...prev, option.id]
                      )
                    }
                  }}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                    selectedOptions.includes(option.id)
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selectedOptions.includes(option.id)
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-gray-300'
                    }`}>
                      {selectedOptions.includes(option.id) && (
                        <div className="w-2 h-2 rounded-full bg-white" />
                      )}
                    </div>
                    <span className="flex-1">{option.text}</span>
                  </div>
                </button>
              ))}
            <Button
              onClick={handleVote}
              disabled={!currentUserId || selectedOptions.length === 0 || isSubmitting}
              className="w-full"
            >
              {isSubmitting ? '投票中...' : '提交投票'}
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {vote.options
              .sort((a, b) => b.voteCount - a.voteCount)
              .map((option, index) => (
                <div key={option.id} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex-1">{option.text}</span>
                    <span className="flex items-center gap-2 text-gray-600">
                      <span>{option.voteCount} 票</span>
                      <span className="font-semibold text-blue-600">{getPercentage(option.voteCount)}%</span>
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-500"
                      style={{ width: `${getPercentage(option.voteCount)}%` }}
                    />
                  </div>
                </div>
              ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

interface CreateVoteFormProps {
  projectId: string
  onCreate: () => void
  onCancel: () => void
}

function CreateVoteForm({ projectId, onCreate, onCancel }: CreateVoteFormProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [voteType, setVoteType] = useState<'single' | 'multiple'>('single')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [endAt, setEndAt] = useState('')
  const [options, setOptions] = useState(['', ''])

  const supabase = createClient()

  const handleAddOption = () => {
    setOptions([...options, ''])
  }

  const handleRemoveOption = (index: number) => {
    if (options.length <= 2) return
    setOptions(options.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // 创建投票
      const { data: voteData, error: voteError } = await supabase
        .from('votes')
        .insert({
          project_id: projectId,
          created_by: user.id,
          title,
          description,
          vote_type: voteType,
          is_anonymous: isAnonymous,
          end_at: endAt || null
        })
        .select()
        .single()

      if (voteError) throw voteError

      // 创建选项
      const optionsToInsert = options
        .map((text, index) => ({
          vote_id: voteData.id,
          text: text.trim(),
          position: index
        }))
        .filter(option => option.text)

      if (optionsToInsert.length > 0) {
        const { error: optionsError } = await supabase
          .from('vote_options')
          .insert(optionsToInsert)

        if (optionsError) throw optionsError
      }

      onCreate()
    } catch (error) {
      console.error('Error creating vote:', error)
      alert('创建投票失败')
    }
  }

  return (
    <Card className="bg-white shadow-md">
      <CardHeader>
        <CardTitle>创建新投票</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-2 block">投票标题</label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="输入投票标题"
          />
        </div>
        <div>
          <label className="text-sm font-medium mb-2 block">投票描述（可选）</label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="描述投票的目的和背景"
            rows={2}
          />
        </div>
        <div>
          <label className="text-sm font-medium mb-2 block">投票选项</label>
          <div className="space-y-2">
            {options.map((option, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  value={option}
                  onChange={(e) => {
                    const newOptions = [...options]
                    newOptions[index] = e.target.value
                    setOptions(newOptions)
                  }}
                  placeholder={`选项 ${index + 1}`}
                />
                {options.length > 2 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemoveOption(index)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ))}
            <Button variant="outline" onClick={handleAddOption} className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              添加选项
            </Button>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="text-sm font-medium mb-2 block">投票类型</label>
            <div className="flex gap-2">
              <Button
                variant={voteType === 'single' ? 'default' : 'outline'}
                onClick={() => setVoteType('single')}
                className="flex-1"
              >
                单选
              </Button>
              <Button
                variant={voteType === 'multiple' ? 'default' : 'outline'}
                onClick={() => setVoteType('multiple')}
                className="flex-1"
              >
                多选
              </Button>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-6">
            <input
              type="checkbox"
              id="anonymous"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="w-4 h-4"
            />
            <label htmlFor="anonymous" className="text-sm">匿名投票</label>
          </div>
        </div>
        <div>
          <label className="text-sm font-medium mb-2 block">截止时间（可选）</label>
          <Input
            type="datetime-local"
            value={endAt}
            onChange={(e) => setEndAt(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Button onClick={handleSubmit} className="flex-1">
            创建投票
          </Button>
          <Button variant="outline" onClick={onCancel} className="flex-1">
            取消
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export { VoteCard, CreateVoteForm }
export type { Vote }
