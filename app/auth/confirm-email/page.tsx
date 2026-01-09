'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Mail, CheckCircle, Clock, RefreshCw } from 'lucide-react'
import Link from 'next/link'

export default function ConfirmEmailPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get('email') || ''

  const [resendTimer, setResendTimer] = useState(0)
  const [resendSuccess, setResendSuccess] = useState(false)
  const [resendError, setResendError] = useState('')

  useEffect(() => {
    // 倒计时60秒
    let interval: NodeJS.Timeout
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [resendTimer])

  const handleResendEmail = async () => {
    if (resendTimer > 0) return

    try {
      const response = await fetch('/api/auth/resend-confirmation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '发送失败')
      }

      setResendSuccess(true)
      setResendError('')
      setResendTimer(60) // 60秒倒计时

      setTimeout(() => setResendSuccess(false), 5000)
    } catch (err) {
      setResendError(err instanceof Error ? err.message : '发送失败，请稍后重试')
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-md mx-auto px-4 py-12">
        <Card className="shadow-lg">
          <CardHeader>
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <Mail className="w-8 h-8 text-blue-600" />
              </div>
            </div>
            <CardTitle className="text-2xl text-center">确认您的邮箱</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-gray-700 mb-4">
                  我们已向以下邮箱发送了确认链接：
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <p className="font-semibold text-blue-700">{email}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-gray-700">
                    检查您的收件箱（包括垃圾邮件文件夹）
                  </p>
                </div>

                <div className="flex items-start space-x-3">
                  <Clock className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-gray-700">
                    邮件通常在几秒内到达，但也可能需要几分钟
                  </p>
                </div>

                <div className="flex items-start space-x-3">
                  <RefreshCw className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-gray-700">
                    确认邮件的有效期为24小时
                  </p>
                </div>
              </div>

              {resendSuccess && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                  确认邮件已重新发送！
                </div>
              )}

              {resendError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {resendError}
                </div>
              )}

              <div className="space-y-3">
                <Button
                  onClick={handleResendEmail}
                  disabled={resendTimer > 0}
                  className="w-full"
                  variant="outline"
                >
                  {resendTimer > 0 ? (
                    `请等待 ${formatTime(resendTimer)}`
                  ) : (
                    '重新发送确认邮件'
                  )}
                </Button>

                <Link href="/auth/signin" className="block">
                  <Button variant="outline" className="w-full">
                    返回登录页
                  </Button>
                </Link>

                <p className="text-center text-sm text-gray-600">
                  已确认邮箱？{' '}
                  <Link href="/auth/signin" className="text-blue-600 hover:underline">
                    立即登录
                  </Link>
                </p>
              </div>

              <div className="pt-4 border-t">
                <p className="text-xs text-gray-500 text-center">
                  没有收到邮件？请检查垃圾邮件文件夹，或者点击上方按钮重新发送。
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
