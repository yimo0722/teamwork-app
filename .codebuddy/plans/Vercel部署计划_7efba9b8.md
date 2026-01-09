---
name: Vercel部署计划
overview: 将 Next.js + Supabase 全栈应用部署到 Vercel，包括环境变量配置、构建优化和上线流程
todos:
  - id: prepare-config
    content: 准备并检查 vercel.json 配置文件
    status: completed
  - id: migrate-env
    content: 迁移 .env.local 环境变量到 Vercel Dashboard
    status: completed
  - id: setup-git
    content: 连接 Git 仓库并启用自动部署
    status: completed
  - id: deploy-prod
    content: 触发生产环境构建并验证部署状态
    status: completed
    dependencies:
      - prepare-config
      - migrate-env
      - setup-git
  - id: verify-api
    content: 验证 14 个 API 路由及 Supabase 连接
    status: completed
    dependencies:
      - deploy-prod
---

## 产品概述

将现有的 Next.js 15.0.3 全栈应用部署至 Vercel 平台，确保应用在生产环境中稳定运行。

## 核心功能

- Vercel 项目导入与配置
- Supabase 环境变量同步与验证
- 生产环境构建配置与优化
- 自动化部署流程设置
- 域名绑定与上线检查

## 技术栈

- 部署平台: Vercel
- 框架: Next.js 15.0.3
- 后端服务: Supabase
- 环境管理: Vercel Environment Variables

## 技术架构

### 系统架构

- 架构模式: Serverless Edge Deployment (无服务器边缘部署)
- 组件结构: Vercel Edge Network -> Next.js Application -> Supabase Database/Auth

```mermaid
graph LR
    A[User Browser] --> B[Vercel Edge Network]
    B --> C[Next.js App]
    C --> D[Supabase API]
    D --> E[Supabase Database]
    C --> F[Vercel KV/Storage]
```

### 模块划分

- **部署配置模块**: 负责项目导入、框架检测和构建设置
- **环境变量模块**: 管理 `.env.local` 到 Vercel 的迁移与加密
- **CI/CD 模块**: Git 集成与自动触发部署流程
- **监控模块**: Vercel Analytics 与日志追踪

### 数据流

代码推送 -> 触发 Vercel 构建 -> 拉取环境变量 -> 执行 `next build` -> 部署至 Edge Network -> 用户访问

## 实施细节

### 核心目录结构

针对现有 Next.js 项目部署，无需修改目录结构，仅需确认配置文件：

```
project-root/
├── .env.local          # 本地环境变量（需迁移）
├── next.config.js      # 构建配置（可能需优化）
├── vercel.json         # Vercel 配置文件（需创建）
└── package.json        # 依赖管理
```

### 关键代码结构

**vercel.json**: 定义 Vercel 部署规则，重定向和头部设置。

```
{
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "nextjs",
  "regions": ["hkg1"]
}
```

**环境变量映射**:

- `NEXT_PUBLIC_SUPABASE_URL` -> Supabase 项目 URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` -> Supabase 匿名访问密钥
- 其他服务端私有变量需在 Vercel 后台单独配置

### 技术实施计划

1. **构建配置验证**: 确保 Next.js 15.0.3 与 Vercel 构建命令兼容，调整 `output` 模式以支持 Edge Runtime（如适用）。
2. **环境变量迁移**: 将 `.env.local` 中的关键变量复制到 Vercel Dashboard 的 Environment Variables 设置中，区分 Production、Preview 和 Development 环境。
3. **部署与测试**: 触发首次 Production 部署，检查 API 路由响应和 Supabase 连通性。

### 集成点

- **Git Provider**: GitHub/GitLab/Bitbucket 集成，实现自动部署
- **Supabase**: 确保 Vercel 服务器 IP 已加入 Supabase 允许列表（如有网络限制）
- **域名管理**: 配置自定义域名并自动生成 SSL 证书

## 技术考量

### 性能优化

- 利用 Vercel Edge Network 缓存静态资源
- 配置  `ISR (Incremental Static Regeneration)` 优化页面加载
- 启用 `Image Optimization` 加速图片加载

### 安全措施

- 环境变量加密存储，避免在前端暴露敏感 Key
- 配置 `X-Frame-Options` 和 `CSP` 头部
- 确保 Supabase RLS (Row Level Security) 策略在生产环境生效

## Agent Extensions

### Integration

- **eop**
- 目的: 利用 EdgeOne Pages 快速部署前端项目能力作为备选或对比方案（若 Vercel 部署遇阻）
- 预期结果: 了解项目在 EdgeOne 的部署状态或迁移可行性