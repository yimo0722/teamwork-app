'use client'

import { createBrowserClient } from '@supabase/ssr'

let client: any = null

export const createClient = () => {
  // 确保环境变量存在且在客户端
  if (!client && typeof window !== 'undefined') {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (url && key) {
      client = createBrowserClient(url, key)
    }
  }
  // 在服务端渲染时返回一个空对象,避免构建时错误
  return client || { auth: { getUser: () => Promise.resolve({ data: { user: null } }) } }
}
