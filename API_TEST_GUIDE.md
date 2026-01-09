# API 路由验证指南

部署成功后，请按以下步骤验证 14 个 API 路由：

## 🔐 认证 API（6 个）

### 1. 用户注册
```
POST /api/auth/signup
Body: {
  "email": "test@example.com",
  "password": "password123"
}
```

### 2. 用户登录
```
POST /api/auth/signin
Body: {
  "email": "test@example.com",
  "password": "password123"
}
```

### 3. 用户登出
```
POST /api/auth/signout
```

### 4. 获取用户信息
```
GET /api/auth/user
```

### 5. 重新发送确认邮件
```
POST /api/auth/resend-confirmation
Body: {
  "email": "test@example.com"
}
```

### 6. Supabase 认证回调
```
GET /api/auth/callback
```

## 📊 项目 API（2 个）

### 7. 创建项目
```
POST /api/projects
Body: {
  "name": "测试项目",
  "description": "这是一个测试项目"
}
```

### 8. 获取项目详情
```
GET /api/projects/[id]
```

## ✅ 任务 API（2 个）

### 9. 创建任务
```
POST /api/tasks
Body: {
  "title": "测试任务",
  "project_id": "项目ID",
  "description": "任务描述"
}
```

### 10. 获取/更新任务
```
GET /api/tasks/[id]
PUT /api/tasks/[id]
Body: {
  "title": "更新的任务标题",
  "status": "completed"
}
```

## 📝 卡片 API（2 个）

### 11. 创建卡片
```
POST /api/cards
Body: {
  "title": "测试卡片",
  "content": "卡片内容"
}
```

### 12. 获取/更新卡片
```
GET /api/cards/[id]
PUT /api/cards/[id]
Body: {
  "title": "更新的卡片"
}
```

## 🎴 卡片集合 API（2 个）

### 13. 创建卡片集合
```
POST /api/card-sets
Body: {
  "name": "测试集合",
  "description": "集合描述"
}
```

### 14. 获取/更新卡片集合
```
GET /api/card-sets/[id]
PUT /api/card-sets/[id]
Body: {
  "name": "更新的集合名称"
}
```

## 🧪 测试方法

### 方法 1：使用浏览器开发者工具

1. 打开您的 Vercel 部署 URL
2. 按 F12 打开开发者工具
3. 切换到 Console 标签
4. 使用 fetch 测试：

```javascript
// 测试注册
fetch('/api/auth/signup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'test@example.com',
    password: 'password123'
  })
}).then(r => r.json()).then(console.log)

// 测试登录
fetch('/api/auth/signin', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'test@example.com',
    password: 'password123'
  })
}).then(r => r.json()).then(console.log)
```

### 方法 2：使用 Postman 或类似工具

1. 导入上述 API 端点
2. 设置请求方法和 Body
3. 发送请求并检查响应

### 方法 3：使用 curl

```bash
curl -X POST https://your-project.vercel.app/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## ✅ 验证标准

每个 API 应该满足以下标准：

- ✅ 返回状态码 200（成功）或适当的错误码
- ✅ 响应格式为 JSON
- ✅ Supabase 连接正常，可以读写数据
- ✅ 错误信息清晰易懂
- ✅ 认证 API 正确处理用户会话

## 🐛 常见问题排查

### API 返回 500 错误
- 检查 Vercel Function Logs
- 确认环境变量已正确配置
- 验证 Supabase 连接

### 认证失败
- 检查 Supabase Auth 设置
- 确认邮箱已验证（如果启用）
- 检查密码格式是否正确

### 数据库操作失败
- 检查 Supabase RLS 策略
- 确认表结构和权限
- 验证数据类型是否正确

## 📊 性能监控

在 Vercel Dashboard 中查看：
- API 响应时间
- 错误率
- 流量统计
- Function Logs

## 🎉 完成验证后

如果所有 API 都正常工作：
1. ✅ 您的应用已成功部署
2. ✅ 可以开始分享您的 Vercel URL 给他人使用
3. ✅ 考虑添加自定义域名
4. ✅ 设置域名 DNS 配置
