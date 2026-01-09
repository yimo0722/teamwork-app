# TeamWork - 大学生小组作业协作平台

基于 Next.js + Supabase 的大学生小组作业全流程协作平台，解决"组队难、分工乱、进度拖、沟通散、文件乱"五大痛点。

## 功能特性

- ✅ 用户注册/登录/退出
- ✅ 智能组队与项目创建（分步向导）
- ✅ 项目空间管理（核心数据展示）
- ✅ 任务看板（看板/列表/甘特图视图）
- ✅ 文件协作与管理（云端文件库）
- ✅ 实时沟通（即时通讯/公告板/投票）
- ✅ 游戏化激励（积分/成就徽章/排行榜）
- ✅ 数据统计与复盘（效率报表）
- ✅ 响应式设计

## 技术栈

- **前端**: Next.js 15 + React 18 + TypeScript
- **样式**: Tailwind CSS + shadcn/ui
- **后端**: Supabase (PostgreSQL + Auth)
- **图标**: Lucide React

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

已配置在 `.env.local` 文件中：

```env
VITE_SUPABASE_URL=https://lwxhmheiufndpqxtirwx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx3eGhtaGVpdWZuZHBxeHRpcnd4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwNzk4MzcsImV4cCI6MjA4MjY1NTgzN30.5TLoOZTXR6tmts3QNvRuu43hjUUHzlndzvGPTDNOdnM
```

### 3. 运行开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 4. 构建生产版本

```bash
npm run build
npm start
```

## 项目结构

```
├── app/                    # Next.js App Router
│   ├── api/               # API 路由
│   │   ├── auth/          # 认证API
│   │   ├── projects/      # 项目API
│   │   ├── tasks/         # 任务API
│   │   ├── files/         # 文件API
│   │   ├── messages/      # 消息API
│   │   ├── announcements/  # 公告API
│   │   ├── votes/         # 投票API
│   │   └── notifications/  # 通知API
│   ├── auth/              # 认证页面
│   ├── projects/          # 项目页面
│   ├── tasks/             # 任务页面
│   ├── files/             # 文件页面
│   ├── profile/           # 个人中心
│   └── page.tsx          # 首页
├── components/            # React 组件
│   ├── auth/             # 认证组件
│   ├── home/             # 首页组件
│   ├── projects/         # 项目组件
│   ├── tasks/            # 任务组件
│   ├── files/            # 文件组件
│   ├── messages/         # 消息组件
│   ├── layout/           # 布局组件
│   └── ui/               # UI 组件 (shadcn/ui)
├── lib/                   # 工具函数
│   ├── supabase/         # Supabase 客户端
│   └── utils.ts          # 通用工具
└── middleware.ts          # Next.js 中间件
```

## 主要功能

### 用户系统
- 邮箱注册
- 邮箱/用户名登录
- 会话管理
- 退出登录
- 个人资料管理（学号、电话、技能标签）

### 项目管理
- 创建项目（分步向导）
- 编辑项目信息
- 邀请成员（自主邀请/公开招募）
- 项目权限管理
- 项目归档

### 任务管理
- 任务看板（待办/进行中/待验收/已完成）
- 任务详情（子任务、验收标准、关联文件）
- 任务分配与进度跟踪
- 甘特图视图（时间轴展示）
- 自动化提醒（截止前3天/1天/2小时）

### 文件协作
- 云端文件库（预设目录/自定义）
- 文件上传与管理
- 在线预览与编辑
- 权限管理（查看/编辑/下载）
- 文件评论批注

### 实时沟通
- 任务群即时通讯
- 公告板（置顶通知/已读确认）
- 投票决策（单选/多选/匿名）
- 日程同步（日历集成/冲突预警）

### 游戏化激励
- 积分系统（完成任务/按时提交/助人/优质模板）
- 成就徽章（基础/高阶成就）
- 多维排行榜（小组积分/个人贡献/成就收集）

### 数据统计
- 效率报表（任务完成率/成员活跃时段）
- 可视化图表（柱状图/折线图/饼图）
- 延期原因分析
- 成员负载分析

## 数据库表

- `profiles` - 用户资料（含积分、成就、技能）
- `projects` - 项目信息
- `project_members` - 项目成员
- `tasks` - 任务信息
- `task_dependencies` - 任务依赖关系
- `subtasks` - 子任务
- `task_comments` - 任务评论
- `task_attachments` - 任务附件
- `files` - 文件库
- `messages` - 消息记录
- `announcements` - 公告
- `votes` - 投票
- `vote_options` - 投票选项
- `vote_records` - 投票记录
- `point_records` - 积分记录
- `achievements` - 成就定义
- `user_achievements` - 用户成就
- `risk_reports` - 风险上报
- `notifications` - 通知
- `recruitment_posts` - 组队招募帖

## API 路由

### 认证
- `POST /api/auth/signup` - 注册
- `POST /api/auth/signin` - 登录
- `POST /api/auth/signout` - 退出
- `GET /api/auth/user` - 获取用户信息

### 项目
- `GET/POST /api/projects` - 列表/创建
- `GET/PATCH/DELETE /api/projects/[id]` - 详情/更新/删除
- `GET /api/projects/[id]/members` - 获取成员列表
- `POST /api/projects/[id]/members` - 添加成员
- `DELETE /api/projects/[id]/members/[userId]` - 移除成员

### 任务
- `GET/POST /api/tasks` - 列表/创建
- `GET/PATCH/DELETE /api/tasks/[id]` - 详情/更新/删除
- `GET /api/tasks/[id]/subtasks` - 获取子任务
- `POST /api/tasks/[id]/subtasks` - 创建子任务

### 文件
- `GET/POST /api/files` - 列表/上传
- `GET/PATCH/DELETE /api/files/[id]` - 详情/更新/删除

### 消息
- `GET/POST /api/messages` - 列表/发送
- `GET /api/messages/[project-id]` - 获取项目消息

### 公告
- `GET/POST /api/announcements` - 列表/发布
- `PATCH /api/announcements/[id]` - 标记已读

### 投票
- `GET/POST /api/votes` - 列表/创建
- `POST /api/votes/[id]/vote` - 投票

## 开发命令

```bash
npm run dev       # 启动开发服务器
npm run build     # 构建生产版本
npm start         # 启动生产服务器
npm run lint      # 运行 ESLint
```

## 许可证

MIT
