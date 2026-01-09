import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const type = searchParams.get('type')
  const error = searchParams.get('error')
  const errorDescription = searchParams.get('error_description')
  const next = searchParams.get('next') ?? '/'

  const cookieStore = cookies()

  // 如果有错误，重定向到登录页并显示错误
  if (error) {
    const errorMessage = errorDescription || error
    return redirect(`/auth/signin?error=${encodeURIComponent(errorMessage)}`)
  }

  // 处理邮箱确认
  if (type === 'signup' && code) {
    const supabase = await createClient()
    const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)

    if (exchangeError) {
      console.error('Exchange code error:', exchangeError)
      return redirect(`/auth/signin?error=${encodeURIComponent('确认失败，请重新注册或联系支持')}`)
    }

    if (data.session) {
      // 确保用户有profile
      const userId = data.user.id
      const userEmail = data.user.email
      const userName = data.user.user_metadata?.username

      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (!existingProfile) {
        // 创建profile
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: userId,
            username: userName || 'User',
            email: userEmail || '',
          })

        if (profileError) {
          console.error('Profile creation error:', profileError)
        }
      }

      // 重定向到首页
      return redirect('/')
    }
  }

  // 通用code处理（登录等）
  if (code) {
    const supabase = await createClient()
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)

    if (exchangeError) {
      console.error('Exchange code error:', exchangeError)
      return redirect(`/auth/signin?error=${encodeURIComponent(exchangeError.message)}`)
    }

    // 成功，重定向
    return redirect(next)
  }

  // 未知情况，重定向到登录页
  return redirect('/auth/signin')
}
