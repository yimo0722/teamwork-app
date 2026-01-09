# Vercel 部署指南

## 环境变量配置

请将以下环境变量添加到 Vercel Dashboard：

### Production 环境变量

1. 登录 [Vercel Dashboard](https://vercel.com/dashboard)
2. 进入您的项目设置 → Environment Variables
3. 添加以下变量：

```
NEXT_PUBLIC_SUPABASE_URL=https://lwxhmheiufndpqxtirwx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx3eGhtaGVpdWZuZHBxeHRpcnd4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwNzk4MzcsImV4cCI6MjA4MjY1NTgzN30.5TLoOZTXR6tmts3QNvRuu43hjUUHzlndzvGPTDNOdnM
```

### 环境说明

- `Production`: 生产环境（正式上线）
- `Preview`: 预览环境（Pull Request 自动部署）
- `Development`: 开发环境（本地开发）

建议在 Production、Preview 和 Development 三个环境中都配置相同的变量。

## 下一步

1. 连接 Git 仓库到 Vercel
2. 触发首次部署
3. 验证 API 路由功能
