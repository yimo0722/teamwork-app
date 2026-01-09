# Vercel 部署检查清单

## ✅ 已完成的准备步骤

- [x] 创建 `vercel.json` 配置文件
- [x] 配置环境变量文档
- [x] 初始化 Git 仓库
- [x] 创建 `.gitignore` 文件

## 📋 需要您手动完成的步骤

### 1. 推送代码到 GitHub

```bash
# 添加所有文件到暂存区
git add .

# 提交代码
git commit -m "准备部署到 Vercel"

# 如果您还没有 GitHub 仓库，先创建一个
# 然后添加远程仓库
git remote add origin https://github.com/您的用户名/您的仓库名.git

# 推送代码
git branch -M main
git push -u origin main
```

### 2. 在 Vercel 中导入项目

1. 访问 [Vercel Dashboard](https://vercel.com/dashboard)
2. 点击 "Add New" → "Project"
3. 选择 "Continue with GitHub"
4. 授权 Vercel 访问您的 GitHub 仓库
5. 找到您的项目并点击 "Import"

### 3. 配置环境变量

在 Vercel 项目设置的 Environment Variables 中添加：

```
NEXT_PUBLIC_SUPABASE_URL=https://lwxhmheiufndpqxtirwx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx3eGhtaGVpdWZuZHBxeHRpcnd4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwNzk4MzcsImV4cCI6MjA4MjY1NTgzN30.5TLoOZTXR6tmts3QNvRuu43hjUUHzlndzvGPTDNOdnM
```

### 4. 触发部署

1. 点击 "Deploy" 按钮
2. 等待构建完成（通常 2-5 分钟）
3. 部署成功后，Vercel 会提供一个 URL（例如：https://your-project.vercel.app）

### 5. 验证部署

访问您的 Vercel URL，测试以下功能：

- ✅ 页面正常加载
- ✅ 可以访问注册/登录页面
- ✅ API 路由正常响应（/api/auth/*, /api/projects/* 等）
- ✅ Supabase 连接正常

## 🔧 构建配置

您的项目会自动使用以下配置：

- **Framework**: Next.js
- **Build Command**: `npm run build`
- **Output Directory**: `.next`
- **Install Command**: `npm install`

## 📊 部署后检查清单

- [ ] 所有页面正常显示
- [ ] 用户注册/登录功能正常
- [ ] 项目创建/编辑功能正常
- [ ] 任务管理功能正常
- [ ] 卡片管理功能正常
- [ ] Supabase 数据读写正常
- [ ] 图片上传功能正常（如果有）

## ❓ 常见问题

### Q: 部署失败怎么办？
A: 查看 Vercel Dashboard 的 Build Logs，检查错误信息。常见问题：
- 环境变量未配置
- Supabase 连接失败
- 依赖安装失败

### Q: 如何回滚到之前的版本？
A: 在 Vercel Dashboard → Deployments 中，点击之前的部署版本，选择 "Promote to Production" 或 "Redeploy"

### Q: 如何绑定自定义域名？
A: 在项目设置 → Domains 中添加您的域名，Vercel 会自动配置 SSL 证书

## 🎉 部署成功后

您将获得：
- 🌍 全球 CDN 加速
- 🔒 自动 HTTPS
- 📊 实时分析数据
- 🔄 自动 CI/CD
- 📈 性能监控
