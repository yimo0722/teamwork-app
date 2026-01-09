'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams } from 'next/navigation'
import { MainLayout } from '@/components/layout/MainLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { MessageSquare, Send, Bell, Users, ArrowLeft, Plus, CheckCircle, XCircle, Clock } from 'lucide-react'
import Link from 'next/link'

interface Message {
  id: string
  project_id: string
  sender_id: string
  content: string
  message_type: string
  created_at: string
  profiles: {
    username: string
    avatar_url: string | null
  }
}

interface Announcement {
  id: string
  project_id: string
  title: string
  content: string
  created_by: string
  created_at: string
  profiles: {
    username: string
    avatar_url: string | null
  }
}

interface Vote {
  id: string
  project_id: string
  title: string
  description: string | null
  vote_type: string
  is_anonymous: boolean
  status: string
  end_at: string | null
  created_by: string
  created_at: string
  profiles: {
    username: string
    avatar_url: string | null
  }
  vote_options: {
    id: string
    text: string
    position: number
    vote_count?: number
  }[]
  user_voted: boolean
}

type TabType = 'chat' | 'announcements' | 'votes'

export default function ProjectMessages() {
  const params = useParams()
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [currentTab, setCurrentTab] = useState<TabType>('chat')
  const [messages, setMessages] = useState<Message[]>([])
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [votes, setVotes] = useState<Vote[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [announcementDialogOpen, setAnnouncementDialogOpen] = useState(false)
  const [voteDialogOpen, setVoteDialogOpen] = useState(false)
  const [announcementTitle, setAnnouncementTitle] = useState('')
  const [announcementContent, setAnnouncementContent] = useState('')
  const [voteQuestion, setVoteQuestion] = useState('')
  const [voteOptions, setVoteOptions] = useState<string[]>(['', ''])
  const [sending, setSending] = useState(false)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)

  useEffect(() => {
    fetchCurrentUserId()
    fetchMessages()
    fetchAnnouncements()
    fetchVotes()

    // 实时监听消息
    const messageSubscription = supabase
      .channel('messages')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload: any) => {
        if (payload.new.project_id === params.id) {
          fetchMessages()
        }
      })
      .subscribe()

    return () => {
      messageSubscription.unsubscribe()
    }
  }, [params.id])

  const fetchCurrentUserId = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (user) {
      setCurrentUserId(user.id)
    }
  }

  const fetchMessages = async () => {
    setLoading(true)
    try {
      console.log('获取消息列表, project_id:', params.id)
      const { data, error } = await supabase
        .from('messages')
        .select(`
          *,
          profiles:sender_id (
            username,
            avatar_url
          )
        `)
        .eq('project_id', params.id)
        .order('created_at', { ascending: true })

      console.log('消息查询结果:', { data, error })
      if (error) throw error
      setMessages(data || [])
    } catch (error) {
      console.error('Error fetching messages:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAnnouncements = async () => {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select(`
          *,
          profiles:created_by (
            username,
            avatar_url
          )
        `)
        .eq('project_id', params.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setAnnouncements(data || [])
    } catch (error) {
      console.error('Error fetching announcements:', error)
    }
  }

  const fetchVotes = async () => {
    try {
      console.log('获取投票列表, project_id:', params.id)
      const { data: votesData, error: votesError } = await supabase
        .from('votes')
        .select(`
          *,
          profiles:created_by (
            username,
            avatar_url
          ),
          vote_options (
            id,
            text,
            position
          )
        `)
        .eq('project_id', params.id)
        .order('created_at', { ascending: false })

      console.log('投票查询结果:', { votesData, votesError })
      if (votesError) throw votesError

      // 处理投票数据
      const votesWithUserVoted = await Promise.all(
        (votesData || []).map(async (vote: any) => {
          // 检查用户是否已投票
          const { data: userVote } = await supabase
            .from('vote_records')
            .select('id')
            .eq('vote_id', vote.id)
            .eq('user_id', currentUserId || '')
            .maybeSingle()

          // 查询每个选项的投票数
          const optionsWithCounts = await Promise.all(
            vote.vote_options.map(async (option: any) => {
              const { count } = await supabase
                .from('vote_records')
                .select('*', { count: 'exact', head: true })
                .eq('vote_id', vote.id)
                .eq('option_id', option.id)

              return {
                ...option,
                vote_count: count || 0,
              }
            })
          )

          return {
            ...vote,
            user_voted: !!userVote,
            vote_options: optionsWithCounts,
          }
        })
      )

      console.log('处理后的投票数据:', votesWithUserVoted)
      setVotes(votesWithUserVoted)
    } catch (error) {
      console.error('Error fetching votes:', error)
    }
  }

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !currentUserId) return

    setSending(true)
    try {
      console.log('发送消息:', {
        project_id: params.id,
        sender_id: currentUserId,
        content: newMessage
      })

      const { error } = await supabase.from('messages').insert({
        project_id: params.id,
        sender_id: currentUserId,
        content: newMessage,
        message_type: 'text',
      })

      if (error) {
        console.error('发送消息错误:', error)
        throw error
      }

      console.log('消息发送成功')
      setNewMessage('')
      await fetchMessages()
    } catch (error) {
      console.error('Error sending message:', error)
      const errorMessage = error instanceof Error ? error.message : '未知错误'
      alert(`发送失败: ${errorMessage}`)
    } finally {
      setSending(false)
    }
  }

  const handleCreateAnnouncement = async () => {
    if (!announcementTitle.trim() || !announcementContent.trim() || !currentUserId) return

    try {
      const { error } = await supabase.from('announcements').insert({
        project_id: params.id,
        title: announcementTitle,
        content: announcementContent,
        created_by: currentUserId,
      })

      if (error) throw error
      setAnnouncementDialogOpen(false)
      setAnnouncementTitle('')
      setAnnouncementContent('')
      fetchAnnouncements()
    } catch (error) {
      console.error('Error creating announcement:', error)
      alert('创建失败')
    }
  }

  const handleCreateVote = async () => {
    if (!voteQuestion.trim() || !currentUserId) return

    try {
      console.log('创建投票:', {
        project_id: params.id,
        title: voteQuestion,
        created_by: currentUserId,
      })

      const { data: voteData, error: voteError } = await supabase
        .from('votes')
        .insert({
          project_id: params.id,
          title: voteQuestion,
          vote_type: 'single',
          is_anonymous: false,
          status: 'active',
          created_by: currentUserId,
        })
        .select()
        .single()

      if (voteError) {
        console.error('创建投票错误:', voteError)
        throw voteError
      }

      console.log('投票创建成功,投票ID:', voteData.id)

      // 添加选项
      const validOptions = voteOptions.filter((o) => o.trim())
      for (const [index, option] of validOptions.entries()) {
        await supabase.from('vote_options').insert({
          vote_id: voteData.id,
          text: option,
          position: index,
        })
      }

      console.log('所有选项添加完成')
      setVoteDialogOpen(false)
      setVoteQuestion('')
      setVoteOptions(['', ''])
      await fetchVotes()
    } catch (error) {
      console.error('Error creating vote:', error)
      const errorMessage = error instanceof Error ? error.message : '未知错误'
      alert(`创建失败: ${errorMessage}`)
    }
  }

  const handleVote = async (voteId: string, optionId: string) => {
    if (!currentUserId) return

    try {
      console.log('投票:', { voteId, optionId, userId: currentUserId })

      // 检查是否已经投票
      const { data: existingVote } = await supabase
        .from('vote_records')
        .select()
        .eq('vote_id', voteId)
        .eq('user_id', currentUserId)
        .maybeSingle()

      if (existingVote) {
        alert('您已经投过票了')
        return
      }

      // 记录投票
      const { error: insertError } = await supabase.from('vote_records').insert({
        vote_id: voteId,
        option_id: optionId,
        user_id: currentUserId,
      })

      if (insertError) {
        console.error('记录投票错误:', insertError)
        throw insertError
      }

      console.log('投票成功')
      await fetchVotes()
    } catch (error) {
      console.error('Error voting:', error)
      const errorMessage = error instanceof Error ? error.message : '未知错误'
      alert(`投票失败: ${errorMessage}`)
    }
  }

  const handleDeleteAnnouncement = async (id: string) => {
    if (!confirm('确定要删除这个公告吗？')) return

    try {
      const { error } = await supabase
        .from('announcements')
        .delete()
        .eq('id', id)

      if (error) throw error
      fetchAnnouncements()
    } catch (error) {
      console.error('Error deleting announcement:', error)
      alert('删除失败')
    }
  }

  const handleDeleteVote = async (id: string) => {
    if (!confirm('确定要删除这个投票吗？')) return

    try {
      const { error } = await supabase
        .from('votes')
        .delete()
        .eq('id', id)

      if (error) throw error
      fetchVotes()
    } catch (error) {
      console.error('Error deleting vote:', error)
      alert('删除失败')
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return '刚刚'
    if (diffMins < 60) return `${diffMins}分钟前`
    if (diffHours < 24) return `${diffHours}小时前`
    if (diffDays < 7) return `${diffDays}天前`
    return date.toLocaleDateString('zh-CN')
  }

  return (
    <MainLayout>
      <main className="max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* 返回按钮 */}
        <Link
          href={`/projects/${params.id}`}
          className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          返回项目
        </Link>

        {/* 标题和标签页 */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">消息中心</h1>
              <p className="text-gray-600 mt-1">团队沟通、公告、投票</p>
            </div>
          </div>

          {/* 标签页 */}
          <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setCurrentTab('chat')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                currentTab === 'chat'
                  ? 'bg-white text-blue-600 shadow'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              实时聊天
            </button>
            <button
              onClick={() => setCurrentTab('announcements')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                currentTab === 'announcements'
                  ? 'bg-white text-blue-600 shadow'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Bell className="w-4 h-4" />
              公告板
            </button>
            <button
              onClick={() => setCurrentTab('votes')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                currentTab === 'votes'
                  ? 'bg-white text-blue-600 shadow'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Users className="w-4 h-4" />
              投票决策
            </button>
          </div>
        </div>

        {/* 聊天标签页 */}
        {currentTab === 'chat' && (
          <Card className="bg-white shadow-md">
            <CardContent className="p-6">
              {/* 消息列表 */}
              <div className="h-[500px] overflow-y-auto mb-4 space-y-4">
                {loading ? (
                  <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p>还没有消息，开始聊天吧！</p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${message.sender_id === currentUserId ? 'flex-row-reverse' : ''}`}
                    >
                      <div className="flex-shrink-0">
                        {message.profiles.avatar_url ? (
                          <img
                            src={message.profiles.avatar_url}
                            alt={message.profiles.username}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <span className="text-sm font-semibold text-blue-600">
                              {message.profiles.username.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className={`flex-1 ${message.sender_id === currentUserId ? 'text-right' : ''}`}>
                        <p className="text-sm font-medium text-gray-900 mb-1">
                          {message.profiles.username}
                        </p>
                        <div
                          className={`inline-block max-w-[70%] px-4 py-2 rounded-lg ${
                            message.sender_id === currentUserId
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-100 text-gray-900'
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                        </div>
                        <p className="text-xs text-gray-400 mt-1">{formatDate(message.created_at)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* 输入框 */}
              <div className="flex gap-2">
                <Input
                  type="text"
                  placeholder="输入消息..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  disabled={sending}
                />
                <Button onClick={handleSendMessage} disabled={sending || !newMessage.trim()}>
                  {sending ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 公告板标签页 */}
        {currentTab === 'announcements' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Dialog open={announcementDialogOpen} onOpenChange={setAnnouncementDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    发布公告
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>发布公告</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Input
                      placeholder="公告标题"
                      value={announcementTitle}
                      onChange={(e) => setAnnouncementTitle(e.target.value)}
                    />
                    <Textarea
                      placeholder="公告内容"
                      value={announcementContent}
                      onChange={(e) => setAnnouncementContent(e.target.value)}
                      rows={5}
                    />
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setAnnouncementDialogOpen(false)}>
                        取消
                      </Button>
                      <Button onClick={handleCreateAnnouncement}>
                        发布
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {announcements.length === 0 ? (
              <Card className="bg-white shadow-md">
                <CardContent className="p-12 text-center">
                  <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">暂无公告</h3>
                  <p className="text-gray-600">还没有发布公告</p>
                </CardContent>
              </Card>
            ) : (
              announcements.map((announcement) => (
                <Card key={announcement.id} className="bg-white shadow-md">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="flex items-center gap-2">
                          <Bell className="w-5 h-5 text-blue-600" />
                          {announcement.title}
                        </CardTitle>
                        <div className="flex items-center gap-2 mt-2">
                          {announcement.profiles.avatar_url ? (
                            <img
                              src={announcement.profiles.avatar_url}
                              alt={announcement.profiles.username}
                              className="w-6 h-6 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                              <span className="text-xs font-semibold text-blue-600">
                                {announcement.profiles.username.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          )}
                          <span className="text-sm text-gray-600">{announcement.profiles.username}</span>
                          <span className="text-sm text-gray-400">·</span>
                          <span className="text-sm text-gray-400">{formatDate(announcement.created_at)}</span>
                        </div>
                      </div>
                      {announcement.created_by === currentUserId && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteAnnouncement(announcement.id)}
                        >
                          删除
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 whitespace-pre-wrap">{announcement.content}</p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {/* 投票标签页 */}
        {currentTab === 'votes' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Dialog open={voteDialogOpen} onOpenChange={setVoteDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    创建投票
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>创建投票</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Input
                      placeholder="投票问题"
                      value={voteQuestion}
                      onChange={(e) => setVoteQuestion(e.target.value)}
                    />
                    <div className="space-y-2">
                      <p className="text-sm font-medium">选项</p>
                      {voteOptions.map((option, index) => (
                        <div key={index} className="flex gap-2">
                          <Input
                            placeholder={`选项 ${index + 1}`}
                            value={option}
                            onChange={(e) => {
                              const newOptions = [...voteOptions]
                              newOptions[index] = e.target.value
                              setVoteOptions(newOptions)
                            }}
                          />
                          {voteOptions.length > 2 && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                const newOptions = voteOptions.filter((_, i) => i !== index)
                                setVoteOptions(newOptions)
                              }}
                            >
                              删除
                            </Button>
                          )}
                        </div>
                      ))}
                      {voteOptions.length < 6 && (
                        <Button
                          variant="outline"
                          onClick={() => setVoteOptions([...voteOptions, ''])}
                          className="w-full"
                        >
                          添加选项
                        </Button>
                      )}
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setVoteDialogOpen(false)}>
                        取消
                      </Button>
                      <Button onClick={handleCreateVote}>
                        创建投票
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {votes.length === 0 ? (
              <Card className="bg-white shadow-md">
                <CardContent className="p-12 text-center">
                  <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">暂无投票</h3>
                  <p className="text-gray-600">还没有创建投票</p>
                </CardContent>
              </Card>
            ) : (
              votes.map((vote) => (
                <Card key={vote.id} className="bg-white shadow-md">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{vote.title}</CardTitle>
                        {vote.description && (
                          <p className="text-sm text-gray-600 mt-1">{vote.description}</p>
                        )}
                        <div className="flex items-center gap-2 mt-2">
                          {vote.profiles.avatar_url ? (
                            <img
                              src={vote.profiles.avatar_url}
                              alt={vote.profiles.username}
                              className="w-6 h-6 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                              <span className="text-xs font-semibold text-blue-600">
                                {vote.profiles.username.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          )}
                          <span className="text-sm text-gray-600">{vote.profiles.username}</span>
                          <span className="text-sm text-gray-400">·</span>
                          <span className="text-sm text-gray-400">{formatDate(vote.created_at)}</span>
                          {vote.status === 'active' && (
                            <span className="flex items-center text-xs text-green-600">
                              <Clock className="w-3 h-3 mr-1" />
                              进行中
                            </span>
                          )}
                        </div>
                      </div>
                      {vote.created_by === currentUserId && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteVote(vote.id)}
                        >
                          删除
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {vote.vote_options.map((option) => {
                        const totalVotes = vote.vote_options.reduce((sum: number, o: any) => sum + (o.vote_count || 0), 0)
                        const percentage = totalVotes > 0 ? Math.round(((option.vote_count || 0) / totalVotes) * 100) : 0

                        return (
                          <button
                            key={option.id}
                            onClick={() => handleVote(vote.id, option.id)}
                            className="w-full text-left group"
                            disabled={vote.status !== 'active' || vote.user_voted}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-gray-900">{option.text}</span>
                              <span className="text-sm text-gray-500">{option.vote_count || 0} 票 ({percentage}%)</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full transition-all group-hover:bg-blue-700"
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                            {vote.user_voted && (
                              <div className="flex items-center mt-1 text-xs text-green-600">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                已投票
                              </div>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}
      </main>
    </MainLayout>
  )
}
