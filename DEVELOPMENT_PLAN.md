# FlashCard 应用开发计划

## 项目概述
基于 Next.js + Supabase 的知识卡片学习应用

## 已完成的工作

### 1. 项目初始化 ✅
- Next.js 15 项目配置
- TypeScript 配置
- Tailwind CSS 配置
- shadcn/ui 组件库配置

### 2. 数据库设计 ✅
创建的数据库表：
- `profiles`: 用户资料表
- `card_sets`: 卡片集表
- `cards`: 卡片表
- `learning_records`: 学习记录表

数据库触发器：
- `handle_new_user`: 新用户自动创建 profile
- `update_updated_at_column`: 自动更新时间戳

### 3. Supabase 集成 ✅
- 服务端和客户端 Supabase 配置
- Middleware 会话管理
- 环境变量配置

### 4. 身份认证功能 ✅
- API 路由：
  - `/api/auth/signup`: 用户注册
  - `/api/auth/signin`: 用户登录
  - `/api/auth/signout`: 用户登出
  - `/api/auth/user`: 获取当前用户信息

- 页面：
  - `/auth/signup`: 注册页面
  - `/auth/signin`: 登录页面

- 组件：
  - `SignupForm`: 注册表单
  - `SigninForm`: 登录表单
  - `Navbar`: 导航栏（根据登录状态显示不同内容）

### 5. 首页功能 ✅
- 未登录公共首页（`PublicCardSets`）
- 登录后个人首页（`AuthenticatedHome`）
- 标签切换（我的卡片集 / 公共卡片集）
- 搜索功能

## 待开发功能

### 6. 卡片集管理功能
- [ ] 创建卡片集页面 `/card-sets/create`
- [ ] 编辑卡片集页面 `/card-sets/[id]/edit`
- [ ] 卡片集详情页面 `/card-sets/[id]`
- [ ] 卡片集删除功能
- [ ] API 路由

### 7. 卡片管理功能
- [ ] 添加卡片表单
- [ ] 编辑卡片表单
- [ ] 卡片列表展示
- [ ] 卡片删除功能
- [ ] 富文本内容支持

### 8. 学习功能
- [ ] 卡片学习模式（翻转卡片）
- [ ] 标记"没记住的卡片"
- [ ] 记忆卡列表页面
- [ ] 学习统计展示

### 9. 个人中心
- [ ] 个人信息编辑页面
- [ ] 头像上传功能
- [ ] 学习统计数据
- [ ] 设置页面

### 10. 其他功能
- [ ] 响应式设计优化
- [ ] 加载状态优化
- [ ] 错误处理优化
- [ ] 性能优化

## 技术栈
- **前端框架**: Next.js 15
- **UI 库**: shadcn/ui + Tailwind CSS
- **图标**: Lucide React
- **后端/数据库**: Supabase (PostgreSQL + Auth)
- **语言**: TypeScript

## 部署建议
1. 使用 Vercel 部署 Next.js 前端
2. Supabase 已提供后端服务
3. 配置环境变量：
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY

## 开发命令
```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm start
```

## 数据库迁移记录
1. create_profiles_table - 创建用户资料表
2. create_card_sets_table - 创建卡片集表
3. create_cards_table - 创建卡片表
4. create_learning_records_table - 创建学习记录表
5. create_profile_trigger - 创建新用户触发器
