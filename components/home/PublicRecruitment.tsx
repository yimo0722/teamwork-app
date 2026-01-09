import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, Clock } from 'lucide-react'
import Link from 'next/link'

export default async function PublicRecruitment() {
  const supabase = await createClient()

  // 获取最新的公开招募帖子
  const { data: posts, error } = await supabase
    .from('recruitment_posts')
    .select(`
      *,
      profiles:posted_by (
        username,
        avatar_url
      )
    `)
    .order('created_at', { ascending: false })
    .limit(6)

  if (error) {
    console.error('Error fetching recruitment posts:', error)
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">加载招募信息失败</p>
      </div>
    )
  }

  if (!posts || posts.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">暂无公开招募信息</p>
      </div>
    )
  }

  return (
    <section>
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold text-gray-900">
          热门组队招募
        </h2>
        <Link href="/recruitment">
          <Button variant="outline">查看全部</Button>
        </Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((post) => (
          <Card key={post.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="line-clamp-1">{post.title}</CardTitle>
              <CardDescription>
                <div className="flex items-center space-x-2">
                  <span>
                    {post.profiles?.username || '匿名用户'}
                  </span>
                  <span>•</span>
                  <span className="flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {new Date(post.created_at).toLocaleDateString()}
                  </span>
                </div>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4 line-clamp-2">
                {post.description || '暂无描述'}
              </p>
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-gray-500">{post.course_name}</span>
                <span className="flex items-center text-sm text-blue-600">
                  <Users className="w-4 h-4 mr-1" />
                  {post.current_members}/{post.available_positions}
                </span>
              </div>
              <div className="flex items-center justify-between">
                {post.required_skills && post.required_skills.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {post.required_skills.slice(0, 3).map((skill: string, idx: number) => (
                      <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
                <Link href="/recruitment">
                  <Button variant="outline" size="sm">
                    查看详情
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}
