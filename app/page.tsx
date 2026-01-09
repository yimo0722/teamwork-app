import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/layout/Navbar'
import PublicRecruitment from '@/components/home/PublicRecruitment'
import AuthenticatedHome from '@/components/home/AuthenticatedHome'
import FeatureCard from '@/components/home/FeatureCard'

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // 如果用户已登录，显示登录后的首页
  if (user) {
    return <AuthenticatedHome userId={user.id} />
  }

  // 未登录用户，显示公共首页
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center py-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            TeamWork
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            大学生小组作业协作平台，解决组队难、分工乱、进度拖、沟通散、文件乱五大痛点
          </p>
          <div className="flex justify-center">
            <a
              href="/auth/signin"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition"
            >
              立即登录
            </a>
          </div>
        </div>

        {/* 功能特色 */}
        <div className="mt-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">平台核心功能</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              点击下方功能卡片,查看详细介绍。登录后即可使用所有功能,开启高效协作之旅!
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <FeatureCard
            title="智能组队"
            description="自主邀请或公开招募，同课程智能推荐，快速组建优秀团队"
            alertMessage="登录后，在「组队招募」板块中创建招募帖子或加入他人团队"
            icon={<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
            bgColor="bg-blue-100"
            hoverBgColor="bg-blue-200"
            iconColor="text-blue-600"
          />

          <FeatureCard
            title="任务管理"
            description="看板、列表、甘特图多视图，任务分配、进度跟踪、自动化提醒"
            alertMessage="请先登录，然后在项目设置中邀请成员"
            icon={<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>}
            bgColor="bg-green-100"
            hoverBgColor="bg-green-200"
            iconColor="text-green-600"
          />

          <FeatureCard
            title="实时协作"
            description="即时通讯、公告板、投票决策，团队沟通高效顺畅"
            alertMessage="请先登录，然后在项目消息中心使用实时协作功能"
            icon={<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>}
            bgColor="bg-purple-100"
            hoverBgColor="bg-purple-200"
            iconColor="text-purple-600"
          />

          <FeatureCard
            title="文件协作"
            description="云端文件库、在线预览编辑、权限管理、评论批注"
            alertMessage="请先登录，然后在项目文件库使用文件协作功能"
            icon={<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>}
            bgColor="bg-yellow-100"
            hoverBgColor="bg-yellow-200"
            iconColor="text-yellow-600"
          />

          <FeatureCard
            title="游戏化激励"
            description="积分系统、成就徽章、排行榜，激发团队协作热情"
            alertMessage="请先登录，在项目数据统计中查看游戏化积分和排行榜"
            icon={<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
            bgColor="bg-red-100"
            hoverBgColor="bg-red-200"
            iconColor="text-red-600"
          />

          <FeatureCard
            title="数据统计"
            description="效率报表、可视化图表、延期分析，团队成长一目了然"
            alertMessage="请先登录，然后在项目数据统计中查看效率分析"
            icon={<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
            bgColor="bg-indigo-100"
            hoverBgColor="bg-indigo-200"
            iconColor="text-indigo-600"
          />
          </div>
        </div>

        {/* 公共招募信息列表 */}
        <PublicRecruitment />

        {/* 引导文案 */}
        <div className="mt-16 text-center bg-blue-50 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            开始你的高效协作之旅
          </h2>
          <p className="text-gray-600 mb-6 max-w-xl mx-auto">
            智能组队、任务管理、文件协作、实时沟通、游戏化激励一站式解决
          </p>
          <a
            href="/auth/signup"
            className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition"
          >
            立即注册
          </a>
        </div>

        {/* 底部链接 */}
        <footer className="mt-16 pt-8 border-t border-gray-200 text-center text-sm text-gray-600">
          <div className="flex justify-center space-x-6">
            <a href="/about" className="hover:text-gray-900">
              关于我们
            </a>
            <a href="/privacy" className="hover:text-gray-900">
              隐私政策
            </a>
            <a href="/terms" className="hover:text-gray-900">
              服务条款
            </a>
          </div>
          <p className="mt-4">© 2026 TeamWork. All rights reserved.</p>
        </footer>
      </main>
    </div>
  )
}
