import SigninForm from '@/components/auth/SigninForm'
import { GlassCard } from '@/components/ui/glass-card'
import { GradientButton } from '@/components/ui/gradient-button'
import { FeatureCard } from '@/components/ui/feature-card'
import { Users, Sparkles, Zap, Rocket } from 'lucide-react'

export default function SigninPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-cyan-50 px-4 relative overflow-hidden">
      {/* 动态背景装饰 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-blue-500/5 via-purple-500/5 to-transparent animate-pulse-slow" />
      </div>

      <div className="w-full max-w-6xl relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* 左侧 - 品牌展示 */}
          <div className="space-y-8 animate-fade-in">
            <div className="space-y-4">
              <h1 className="text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 bg-clip-text text-transparent animate-gradient">
                TeamWork
              </h1>
              <p className="text-2xl text-gray-700 font-medium">
                智能组队 · 高效协作 · 共创未来
              </p>
              <p className="text-gray-500 max-w-md">
                专为大学生打造的团队协作平台，让每一次项目合作都变得简单高效
              </p>
            </div>

            {/* 功能特性卡片 */}
            <div className="grid grid-cols-2 gap-4">
              <FeatureCard
                icon={<Users className="h-6 w-6" />}
                title="智能组队"
                description="根据专业和技能自动匹配"
                color="blue"
              />
              <FeatureCard
                icon={<Sparkles className="h-6 w-6" />}
                title="任务管理"
                description="可视化看板，高效追踪进度"
                color="purple"
              />
              <FeatureCard
                icon={<Zap className="h-6 w-6" />}
                title="实时协作"
                description="团队沟通零延迟"
                color="cyan"
              />
              <FeatureCard
                icon={<Rocket className="h-6 w-6" />}
                title="积分系统"
                description="完成任务奖励机制"
                color="orange"
              />
            </div>
          </div>

          {/* 右侧 - 登录表单 */}
          <div className="animate-slide-up">
            <GlassCard className="p-8 space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold text-gray-900">欢迎回来</h2>
                <p className="text-gray-500">登录到你的 TeamWork 账户</p>
              </div>
              <SigninForm />
              <div className="pt-6 border-t border-gray-200">
                <p className="text-center text-sm text-gray-500">
                  还没有账户？{' '}
                  <a href="/auth/signup" className="text-blue-600 hover:text-blue-700 font-medium">
                    立即注册
                  </a>
                </p>
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </div>
  )
}
