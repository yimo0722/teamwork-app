## <font style="color:rgb(15, 17, 21);">一、需求和功能描述</font>
### <font style="color:rgb(15, 17, 21);">1. 产品概述</font>
<font style="color:rgb(15, 17, 21);">本产品是一款基于 Web 的知识卡片学习应用，支持用户创建、管理和学习多分类知识卡片集。采用多用户独立数据存储架构，核心功能包括卡片集管理、卡片学习、用户账号体系，满足碎片化知识记忆与分类学习需求。产品区分「未登录公共首页」与「登录后个人首页」，实现公共内容展示与个人数据隔离的双重体验。</font>

### <font style="color:rgb(15, 17, 21);">2. 目标用户</font>
+ **<font style="color:rgb(15, 17, 21);">学生</font>**<font style="color:rgb(15, 17, 21);">：用于学科知识点、单词等内容记忆</font>
+ **<font style="color:rgb(15, 17, 21);">职场人士</font>**<font style="color:rgb(15, 17, 21);">：用于技能、行业术语等知识积累</font>
+ **<font style="color:rgb(15, 17, 21);">知识爱好者</font>**<font style="color:rgb(15, 17, 21);">：用于兴趣类内容的整理与复习</font>

### <font style="color:rgb(15, 17, 21);">3. 核心功能需求</font>
#### <font style="color:rgb(15, 17, 21);">（1）用户账号体系</font>
+ **<font style="color:rgb(15, 17, 21);">注册</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">支持邮箱 + 用户名 + 密码注册</font>
    - <font style="color:rgb(15, 17, 21);">需勾选“服务条款和隐私政策”复选框</font>
    - <font style="color:rgb(15, 17, 21);">注册成功后自动登录并跳转至「登录后个人首页」</font>
+ **<font style="color:rgb(15, 17, 21);">登录</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">支持邮箱/用户名 + 密码登录</font>
    - <font style="color:rgb(15, 17, 21);">提供“记住我”选项（可选）</font>
    - <font style="color:rgb(15, 17, 21);">登录成功跳转至「登录后个人首页」</font>
+ **<font style="color:rgb(15, 17, 21);">退出登录</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">个人中心提供退出登录按钮</font>
    - <font style="color:rgb(15, 17, 21);">退出后清除会话并返回「未登录公共首页」</font>
+ **<font style="color:rgb(15, 17, 21);">个人中心</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">查看/编辑个人信息（用户名、邮箱、头像）</font>
    - <font style="color:rgb(15, 17, 21);">管理个人卡片集</font>
    - <font style="color:rgb(15, 17, 21);">查看学习统计（可选）</font>

#### <font style="color:rgb(15, 17, 21);">（2）卡片集管理</font>
+ **<font style="color:rgb(15, 17, 21);">未登录状态</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">仅可浏览“最新公共卡片集”</font>
    - <font style="color:rgb(15, 17, 21);">无法创建、编辑、收藏卡片集</font>
    - <font style="color:rgb(15, 17, 21);">无法查看个人数据</font>
+ **<font style="color:rgb(15, 17, 21);">登录状态</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - **<font style="color:rgb(15, 17, 21);">搜索</font>**<font style="color:rgb(15, 17, 21);">：支持关键词搜索个人卡片集和公共卡片集</font>
    - **<font style="color:rgb(15, 17, 21);">创建</font>**<font style="color:rgb(15, 17, 21);">：可新建卡片集，需填写分类名称（如“英语学习”）</font>
    - **<font style="color:rgb(15, 17, 21);">查看</font>**<font style="color:rgb(15, 17, 21);">：</font>
        * <font style="color:rgb(15, 17, 21);">展示个人卡片集列表（名称、创建时间、卡片数量）</font>
        * <font style="color:rgb(15, 17, 21);">可切换查看“最新公共卡片集”</font>
        * <font style="color:rgb(15, 17, 21);">支持“查看全部”卡片集</font>
    - **<font style="color:rgb(15, 17, 21);">编辑/删除</font>**<font style="color:rgb(15, 17, 21);">：</font>
        * <font style="color:rgb(15, 17, 21);">可修改自有卡片集名称</font>
        * <font style="color:rgb(15, 17, 21);">可删除自有卡片集</font>
        * <font style="color:rgb(15, 17, 21);">无公共卡片集编辑权限</font>

#### <font style="color:rgb(15, 17, 21);">（3）卡片管理</font>
+ **<font style="color:rgb(15, 17, 21);">未登录状态</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">仅可预览公共卡片集的部分卡片内容</font>
    - <font style="color:rgb(15, 17, 21);">无法添加、编辑、删除卡片</font>
    - <font style="color:rgb(15, 17, 21);">无法标记记忆状态</font>
+ **<font style="color:rgb(15, 17, 21);">登录状态</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - **<font style="color:rgb(15, 17, 21);">添加卡片</font>**<font style="color:rgb(15, 17, 21);">：</font>
        * <font style="color:rgb(15, 17, 21);">在个人卡片集内创建单张卡片</font>
        * <font style="color:rgb(15, 17, 21);">支持富文本内容（如单词 + 音标 + 释义 + 示例）</font>
    - **<font style="color:rgb(15, 17, 21);">编辑/删除卡片</font>**<font style="color:rgb(15, 17, 21);">：</font>
        * <font style="color:rgb(15, 17, 21);">修改自有卡片内容</font>
        * <font style="color:rgb(15, 17, 21);">删除单张自有卡片</font>
    - **<font style="color:rgb(15, 17, 21);">学习卡片</font>**<font style="color:rgb(15, 17, 21);">：</font>
        * <font style="color:rgb(15, 17, 21);">支持完整卡片浏览（个人/公共）</font>
        * <font style="color:rgb(15, 17, 21);">可标记“没记住的卡片”</font>
        * <font style="color:rgb(15, 17, 21);">自动生成个人“记忆卡”列表用于重点复习</font>

### <font style="color:rgb(15, 17, 21);">4. 非功能需求</font>
+ **<font style="color:rgb(15, 17, 21);">数据隔离</font>**<font style="color:rgb(15, 17, 21);">：不同用户的卡片集/卡片数据完全独立</font>
+ **<font style="color:rgb(15, 17, 21);">安全性</font>**<font style="color:rgb(15, 17, 21);">：密码加密存储，防止SQL注入和XSS攻击</font>
+ **<font style="color:rgb(15, 17, 21);">兼容性</font>**<font style="color:rgb(15, 17, 21);">：支持Chrome、Safari、Edge等主流浏览器</font>
+ **<font style="color:rgb(15, 17, 21);">响应式设计</font>**<font style="color:rgb(15, 17, 21);">：适配PC、平板、移动端屏幕</font>
+ **<font style="color:rgb(15, 17, 21);">性能要求</font>**<font style="color:rgb(15, 17, 21);">：页面加载时间≤2秒，操作响应时间≤1秒</font>

### <font style="color:rgb(15, 17, 21);">5. 页面流程（修正后）</font>
text

**复制****下载**

```plain
未登录公共首页
    ↓ (点击登录/注册)
注册/登录页
    ↓ (登录/注册成功)
登录后个人首页
    ├─→ 个人卡片集详情页 → 卡片编辑页/记忆卡列表页
    └─→ 公共卡片集详情页（仅预览）
        ↓
个人中心页 → 退出登录 → 返回未登录公共首页
```

---

## <font style="color:rgb(15, 17, 21);">二、更新后的产品原型设计</font>
### <font style="color:rgb(15, 17, 21);">1. 完整页面流程</font>
text

**复制****下载**

```plain
未登录公共首页
    ↓ 点击“登录/注册”
注册/登录页
    ↓ 登录/注册成功
登录后个人首页
    ├─→ 点击个人卡片集 → 个人卡片集详情页 → 卡片编辑页/记忆卡列表页
    └─→ 点击公共卡片集 → 公共卡片集详情页（仅预览）
个人中心页
    ↓ 退出登录
未登录公共首页
```

### <font style="color:rgb(15, 17, 21);">2. 核心界面原型</font>
#### <font style="color:rgb(15, 17, 21);">（1）未登录公共首页</font>
+ **<font style="color:rgb(15, 17, 21);">顶部导航</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">左侧：产品LOGO</font>
    - <font style="color:rgb(15, 17, 21);">右侧：“登录 / 注册”按钮（醒目样式）</font>
+ **<font style="color:rgb(15, 17, 21);">主体内容</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">标题：“热门最新卡片集”（居中）</font>
    - <font style="color:rgb(15, 17, 21);">卡片集展示区：网格/列表展示最新公共卡片集</font>
        * <font style="color:rgb(15, 17, 21);">每项显示：封面图、名称、创建者、卡片数量、创建时间</font>
        * <font style="color:rgb(15, 17, 21);">点击进入预览模式（只读）</font>
    - <font style="color:rgb(15, 17, 21);">引导文案：“登录后创建你的专属知识卡片集，管理个人学习数据”</font>
+ **<font style="color:rgb(15, 17, 21);">底部</font>**<font style="color:rgb(15, 17, 21);">：产品介绍、隐私政策、服务条款链接</font>

#### <font style="color:rgb(15, 17, 21);">（2）登录后个人首页</font>
+ **<font style="color:rgb(15, 17, 21);">顶部导航</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">左侧：产品LOGO</font>
    - <font style="color:rgb(15, 17, 21);">中间：搜索栏（占位符“搜索个人/公共卡片集”）</font>
    - <font style="color:rgb(15, 17, 21);">右侧：用户头像（点击进入个人中心）</font>
+ **<font style="color:rgb(15, 17, 21);">标签切换区</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">“我的卡片集”（默认）</font>
    - <font style="color:rgb(15, 17, 21);">“最新公共卡片集”</font>
+ **<font style="color:rgb(15, 17, 21);">“我的卡片集”区域</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">列表展示：名称、创建时间、卡片数量</font>
    - <font style="color:rgb(15, 17, 21);">操作按钮：编辑、删除</font>
    - <font style="color:rgb(15, 17, 21);">右下角：“+ 创建新卡片集”浮动按钮</font>
+ **<font style="color:rgb(15, 17, 21);">“最新公共卡片集”区域</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">同未登录首页展示形式，支持点击预览</font>
+ **<font style="color:rgb(15, 17, 21);">底部导航栏</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">首页（当前页）</font>
    - <font style="color:rgb(15, 17, 21);">创建（快速创建卡片）</font>
    - <font style="color:rgb(15, 17, 21);">我的（个人中心）</font>

#### <font style="color:rgb(15, 17, 21);">（3）注册/登录页</font>
+ **<font style="color:rgb(15, 17, 21);">标签切换</font>**<font style="color:rgb(15, 17, 21);">：“注册” | “登录”</font>
+ **<font style="color:rgb(15, 17, 21);">注册表单</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">邮箱输入框（带格式验证）</font>
    - <font style="color:rgb(15, 17, 21);">用户名输入框（2-20字符）</font>
    - <font style="color:rgb(15, 17, 21);">密码输入框（强度提示，显隐切换）</font>
    - <font style="color:rgb(15, 17, 21);">“我已阅读并同意服务条款和隐私政策”复选框</font>
    - <font style="color:rgb(15, 17, 21);">注册按钮</font>
    - <font style="color:rgb(15, 17, 21);">“已有账户？立即登录”链接</font>
+ **<font style="color:rgb(15, 17, 21);">登录表单</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">账号输入框（邮箱/用户名）</font>
    - <font style="color:rgb(15, 17, 21);">密码输入框（显隐切换）</font>
    - <font style="color:rgb(15, 17, 21);">“记住我”复选框</font>
    - <font style="color:rgb(15, 17, 21);">登录按钮</font>
    - <font style="color:rgb(15, 17, 21);">“忘记密码？”链接</font>
    - <font style="color:rgb(15, 17, 21);">“暂无账户？立即注册”链接</font>

#### <font style="color:rgb(15, 17, 21);">（4）卡片集详情页</font>
+ **<font style="color:rgb(15, 17, 21);">个人卡片集详情页</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">顶部：返回按钮 + 卡片集名称 + 编辑按钮</font>
    - <font style="color:rgb(15, 17, 21);">统计信息：卡片总数、已掌握数、未掌握数</font>
    - <font style="color:rgb(15, 17, 21);">卡片列表：每张卡片可点击进入学习/编辑</font>
    - <font style="color:rgb(15, 17, 21);">操作栏：“添加卡片”、“标记未记住”、“开始学习”按钮</font>
+ **<font style="color:rgb(15, 17, 21);">公共卡片集详情页</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">顶部：返回按钮 + 卡片集名称 + 创建者信息</font>
    - <font style="color:rgb(15, 17, 21);">提示条：“此为公共卡片集，仅支持预览”</font>
    - <font style="color:rgb(15, 17, 21);">卡片列表（只读）</font>
    - <font style="color:rgb(15, 17, 21);">底部引导：“登录/创建个人卡片集，解锁完整学习功能”</font>

#### <font style="color:rgb(15, 17, 21);">（5）个人中心页</font>
+ **<font style="color:rgb(15, 17, 21);">顶部</font>**<font style="color:rgb(15, 17, 21);">：返回按钮 + “个人中心”标题</font>
+ **<font style="color:rgb(15, 17, 21);">个人信息区</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">头像（可上传）</font>
    - <font style="color:rgb(15, 17, 21);">用户名（可编辑）</font>
    - <font style="color:rgb(15, 17, 21);">邮箱（可编辑）</font>
+ **<font style="color:rgb(15, 17, 21);">功能入口</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">“我的卡片集管理”</font>
    - <font style="color:rgb(15, 17, 21);">“记忆卡列表”</font>
    - <font style="color:rgb(15, 17, 21);">“学习统计”</font>
+ **<font style="color:rgb(15, 17, 21);">账户操作</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">“退出登录”按钮（红色警示样式）</font>
    - <font style="color:rgb(15, 17, 21);">点击后弹出确认对话框</font>
    - <font style="color:rgb(15, 17, 21);">确认后清除登录状态，返回未登录首页</font>
+ **<font style="color:rgb(15, 17, 21);">辅助设置</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">隐私设置</font>
    - <font style="color:rgb(15, 17, 21);">帮助中心</font>
    - <font style="color:rgb(15, 17, 21);">关于我们</font>

---

## <font style="color:rgb(15, 17, 21);">三、技术架构方案</font>
### <font style="color:rgb(15, 17, 21);">1. 系统架构设计</font>
text

**复制****下载**

```plain
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   前端客户端    │    │   后端API服务   │    │     数据库       │
│  (React/Vue)    │◄──►│  (Node.js/      │◄──►│  (PostgreSQL/   │
│                 │    │   Python/Java)  │    │    MongoDB)     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                        │                       │
         ▼                        ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   静态资源托管  │    │   身份认证服务   │    │   文件存储      │
│   (CDN/OSS)     │    │   (JWT/OAuth)   │    │   (S3/OSS)     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### <font style="color:rgb(15, 17, 21);">2. 技术栈选型</font>
#### <font style="color:rgb(15, 17, 21);">前端:</font>
+ **<font style="color:rgb(15, 17, 21);">技术架构：</font>**<font style="color:rgb(15, 17, 21);">Next.js + React 18 + TypeScript  +Tailwind CSS, shadcn/ui, Lucide React + Supabase</font>
+ **<font style="color:rgb(15, 17, 21);">路由</font>**<font style="color:rgb(15, 17, 21);">：React Router</font>
+ **<font style="color:rgb(15, 17, 21);">构建工具</font>**<font style="color:rgb(15, 17, 21);">：Next.js </font>
+ **<font style="color:rgb(15, 17, 21);">代码规范</font>**<font style="color:rgb(15, 17, 21);">：ESLint + Prettier</font>



### <font style="color:rgb(15, 17, 21);">3. 数据库设计</font>


**复制****下载**

```plain
-- 用户表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 卡片集表
CREATE TABLE card_sets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    is_public BOOLEAN DEFAULT FALSE,
    cover_image_url VARCHAR(500),
    card_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_public_created (is_public, created_at DESC)
);

-- 卡片表
CREATE TABLE cards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    card_set_id UUID REFERENCES card_sets(id) ON DELETE CASCADE,
    front_content TEXT NOT NULL,  -- 卡片正面内容
    back_content TEXT NOT NULL,   -- 卡片背面内容
    tags VARCHAR(100)[],          -- 标签数组
    difficulty_level INTEGER DEFAULT 1,  -- 难度等级 1-5
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_card_set_id (card_set_id)
);

-- 学习记录表
CREATE TABLE learning_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    card_id UUID REFERENCES cards(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'unreviewed',  -- reviewed, remembered, forgotten
    review_count INTEGER DEFAULT 0,
    last_reviewed_at TIMESTAMP,
    next_review_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, card_id),
    INDEX idx_user_review (user_id, next_review_at)
);
```

### <font style="color:rgb(15, 17, 21);">4. API接口设计（核心部分）</font>
yaml

**复制****下载**

```plain
# 用户认证
POST /api/auth/register    # 用户注册
POST /api/auth/login       # 用户登录
POST /api/auth/logout      # 用户退出
GET  /api/auth/me          # 获取当前用户信息

# 卡片集管理
GET    /api/card-sets                 # 获取卡片集列表
POST   /api/card-sets                 # 创建卡片集
GET    /api/card-sets/:id             # 获取卡片集详情
PUT    /api/card-sets/:id             # 更新卡片集
DELETE /api/card-sets/:id             # 删除卡片集
GET    /api/card-sets/public/latest   # 获取最新公共卡片集

# 卡片管理
GET    /api/card-sets/:setId/cards    # 获取卡片列表
POST   /api/card-sets/:setId/cards    # 创建卡片
GET    /api/cards/:id                 # 获取卡片详情
PUT    /api/cards/:id                 # 更新卡片
DELETE /api/cards/:id                 # 删除卡片

# 学习功能
POST   /api/learn/record              # 记录学习结果
GET    /api/learn/review-cards        # 获取待复习卡片
GET    /api/learn/stats               # 获取学习统计
```

### <font style="color:rgb(15, 17, 21);">5. 安全设计</font>
+ **<font style="color:rgb(15, 17, 21);">密码安全</font>**<font style="color:rgb(15, 17, 21);">：bcrypt加密存储</font>
+ **<font style="color:rgb(15, 17, 21);">API安全</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">JWT令牌验证</font>
    - <font style="color:rgb(15, 17, 21);">请求频率限制</font>
    - <font style="color:rgb(15, 17, 21);">SQL注入防护</font>
    - <font style="color:rgb(15, 17, 21);">XSS/CSRF防护</font>
+ **<font style="color:rgb(15, 17, 21);">数据权限</font>**<font style="color:rgb(15, 17, 21);">：</font>
    - <font style="color:rgb(15, 17, 21);">用户只能访问自己的数据</font>
    - <font style="color:rgb(15, 17, 21);">公共数据只读访问</font>
    - <font style="color:rgb(15, 17, 21);">接口级权限验证</font>

### <font style="color:rgb(15, 17, 21);">6. 部署架构</font>
text

**复制****下载**

```plain
用户请求 → CloudFlare/CDN → 负载均衡器 (Nginx)
                               │
                      ┌────────┴────────┐
                      │                 │
                Web服务器组       静态资源服务器
                (Node.js实例)      (OSS/CDN)
                      │
                      ▼
               数据库集群
            (PostgreSQL + Redis)
```

### <font style="color:rgb(15, 17, 21);">7. 开发与部署流程</font>
1. **<font style="color:rgb(15, 17, 21);">本地开发</font>**<font style="color:rgb(15, 17, 21);">：Docker Compose搭建完整环境</font>
2. **<font style="color:rgb(15, 17, 21);">版本控制</font>**<font style="color:rgb(15, 17, 21);">：Git + GitHub/GitLab</font>
3. **<font style="color:rgb(15, 17, 21);">CI/CD</font>**<font style="color:rgb(15, 17, 21);">：GitHub Actions / GitLab CI</font>
4. **<font style="color:rgb(15, 17, 21);">测试</font>**<font style="color:rgb(15, 17, 21);">：Jest/Vitest（单元测试）+ Cypress（E2E测试）</font>
5. **<font style="color:rgb(15, 17, 21);">部署</font>**<font style="color:rgb(15, 17, 21);">：Docker容器化部署到云服务器/Kubernetes</font>
6. **<font style="color:rgb(15, 17, 21);">监控</font>**<font style="color:rgb(15, 17, 21);">：日志收集 + 性能监控 + 错误追踪</font>

### <font style="color:rgb(15, 17, 21);">8. 扩展性考虑</font>
+ <font style="color:rgb(15, 17, 21);">支持未来移动端APP（React Native/Flutter）</font>
+ <font style="color:rgb(15, 17, 21);">支持第三方登录（Google/GitHub）</font>
+ <font style="color:rgb(15, 17, 21);">支持卡片导入/导出（CSV/JSON）</font>
+ <font style="color:rgb(15, 17, 21);">支持学习算法优化（基于记忆曲线）</font>
+ <font style="color:rgb(15, 17, 21);">支持多人协作卡片集</font>
+ <font style="color:rgb(15, 17, 21);">支持离线学习（PWA特性）</font>

