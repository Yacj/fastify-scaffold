# Fastify 项目脚手架

一个功能完整的 Node.js Fastify 项目脚手架，包含 MySQL + Prisma、Redis 缓存、JWT 认证、Swagger 文档等功能。

## 📋 功能特性

- 🚀 **Fastify 框架** - 高性能的 Node.js Web 框架
- 🗄️ **MySQL + Prisma** - 类型安全的数据库 ORM
- 🔄 **Redis 缓存** - 高性能缓存解决方案
- 🔐 **JWT 认证** - 安全的用户认证系统
- 📚 **Swagger 文档** - 自动生成的 API 文档
- 🏗️ **模块化架构** - 清晰的项目结构
- 🔍 **全局日志** - 完善的日志记录系统
- 🔒 **权限控制** - B端/C端权限区分

## 🏗️ 项目结构

```
fastify-scaffold/
├── src/
│   ├── app.js                 # 应用入口文件
│   ├── controllers/           # 控制器层
│   │   ├── authController.js  # 认证控制器
│   │   ├── userController.js  # 用户控制器
│   │   └── publicController.js # 公共控制器
│   ├── services/              # 服务层
│   │   ├── userService.js     # 用户服务
│   │   └── apiService.js      # 第三方API服务
│   ├── routes/                # 路由层
│   │   ├── auth.js            # 认证路由
│   │   ├── admin.js           # 管理员路由（B端）
│   │   └── public.js          # 公共路由（C端）
│   ├── plugins/               # 插件
│   │   ├── database.js        # 数据库连接
│   │   ├── auth.js            # 认证插件
│   │   ├── responseHandler.js # 响应处理
│   │   └── errorHandler.js    # 错误处理
│   └── utils/                 # 工具类
│       ├── cache.js           # 缓存工具
│       ├── validation.js      # 验证工具
│       └── logger.js          # 日志工具
├── prisma/
│   ├── schema.prisma          # 数据库模式
│   └── seed.js                # 种子数据
├── nginx/
│   └── nginx.conf             # Nginx 配置
├── logs/                      # 日志文件目录
├── docker-compose.yml         # Docker Compose 配置
├── Dockerfile                 # Docker 镜像配置
└── README.md                  # 项目文档
```

## 🚀 快速开始

### 环境要求

- Node.js 18+
- MySQL 8.0+
- Redis 6.0+

### 本地开发

1. **克隆项目**
```bash
git clone <repository-url>
cd fastify-scaffold
```

2. **安装依赖**
```bash
npm install
```

3. **环境配置**
```bash
cp .env.example .env
# 编辑 .env 文件，配置数据库和Redis连接信息
```

4. **数据库设置**
```bash
# 推送数据库模式
npm run prisma:push

# 生成 Prisma 客户端
npm run prisma:generate

# 填充种子数据
npm run prisma:seed
```

5. **启动开发服务器**
```bash
npm run dev
```

服务器将在 `http://localhost:3000` 启动

- API 文档：`http://localhost:3000/docs`
- 健康检查：`http://localhost:3000/health`

## 📊 宝塔面板部署

### 方式一：Node.js 项目部署

1. **上传代码到宝塔面板**
    - 将项目文件上传到 `/www/wwwroot/your-domain/`

2. **安装 Node.js 环境**
    - 在宝塔面板中安装 PM2 管理器
    - 安装 Node.js 18+

3. **配置环境变量**
```bash
# 在项目根目录创建 .env 文件
cp .env.example .env
# 修改数据库和Redis连接信息
```

4. **安装依赖和初始化**
```bash
cd /www/wwwroot/your-domain/
npm install --production
npm run prisma:generate
npm run prisma:push
npm run prisma:seed
```

5. **使用 PM2 启动应用**
```bash
# 创建 ecosystem.config.js
module.exports = {
  apps: [{
    name: 'fastify-app',
    script: 'src/app.js',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    instances: 'max',
    exec_mode: 'cluster',
    watch: false,
    log_date_format: 'YYYY-MM-DD HH:mm Z'
  }]
}

# 启动应用
pm2 start ecosystem.config.js
```

6. **配置 Nginx 反向代理**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 方式二：Docker 部署

1. **安装 Docker**
    - 在宝塔面板中安装 Docker 管理器

2. **上传项目文件**
    - 上传项目文件到服务器

3. **构建和运行**
```bash
cd /www/wwwroot/your-project/
docker-compose up -d
```

## 📝 API 文档

启动应用后，访问 `http://localhost:3000/docs` 查看完整的 API 文档。

### 主要接口

#### 认证接口 (`/api/auth`)
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/register` - 用户注册
- `GET /api/auth/profile` - 获取用户信息 🔐
- `POST /api/auth/refresh` - 刷新令牌 🔐

#### 管理员接口 (`/api/admin`) 🔐
- `GET /api/admin/users` - 获取用户列表
- `GET /api/admin/users/:id` - 获取用户详情
- `POST /api/admin/users` - 创建用户 (仅管理员)
- `PUT /api/admin/users/:id` - 更新用户
- `DELETE /api/admin/users/:id` - 删除用户 (仅管理员)

#### 公共接口 (`/api/public`)
- `GET /api/public/posts` - 获取帖子列表
- `GET /api/public/posts/:id` - 获取帖子详情
- `POST /api/public/posts` - 创建帖子 (可选认证)
- `GET /api/public/external-users/:userId` - 获取外部用户信息
- `GET /api/public/weather` - 获取天气信息

> 🔐 表示需要 JWT 认证

## 🔧 配置说明

### 环境变量配置

| 变量名 | 描述 | 默认值 | 必填 |
|--------|------|--------|------|
| `PORT` | 服务器端口 | `3000` | ❌ |
| `NODE_ENV` | 运行环境 | `development` | ❌ |
| `DATABASE_URL` | MySQL 连接字符串 | - | ✅ |
| `REDIS_HOST` | Redis 主机 | `localhost` | ✅ |
| `REDIS_PORT` | Redis 端口 | `6379` | ❌ |
| `REDIS_PASSWORD` | Redis 密码 | - | ❌ |
| `JWT_SECRET` | JWT 密钥 | - | ✅ |
| `JWT_EXPIRES_IN` | JWT 过期时间 | `7d` | ❌ |
| `THIRD_PARTY_API_URL` | 第三方API地址 | - | ❌ |
| `LOG_LEVEL` | 日志级别 | `info` | ❌ |

### 数据库配置

项目使用 Prisma ORM 连接 MySQL 数据库。数据库模式定义在 `prisma/schema.prisma` 中。

#### 用户表结构

```prisma
model User {
  id        Int      @id @default(autoincrement())
  name      String
  email     String   @unique
  password  String
  role      Role     @default(USER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

enum Role {
  ADMIN    // 管理员
  USER     // 普通用户
  MANAGER  // 经理
}
```

### 缓存策略

- 用户列表：缓存 5 分钟
- 用户详情：缓存 10 分钟
- 第三方API数据：缓存 15-30 分钟
- 天气信息：缓存 30 分钟

## 🔐 权限系统

### 角色说明

- **ADMIN** - 管理员，拥有所有权限
- **MANAGER** - 经理，拥有B端业务权限
- **USER** - 普通用户，基础权限

### 权限控制

- **B端接口** (`/api/admin/*`) - 需要 ADMIN 或 MANAGER 权限
- **C端接口** (`/api/public/*`) - 无需认证或可选认证
- **认证接口** (`/api/auth/*`) - 部分需要认证

## 📊 日志系统

项目使用 Pino 作为日志库，支持结构化日志记录。

### 日志类型

- **应用日志** - 一般业务日志
- **错误日志** - 错误和异常日志
- **SQL日志** - 数据库查询日志
- **认证日志** - 用户认证相关日志
- **API日志** - 接口调用日志

### 日志文件

- 开发环境：控制台输出（彩色）
- 生产环境：文件输出
    - `logs/app.log` - 应用日志
    - `logs/error.log` - 错误日志
    - `logs/sql.log` - SQL日志

## 🧪 测试

### 种子数据

运行 `npm run prisma:seed` 会创建以下测试用户：

| 邮箱 | 密码 | 角色 |
|------|------|------|
| admin@example.com | admin123 | ADMIN |
| manager@example.com | manager123 | MANAGER |
| user@example.com | user123 | USER |

### API 测试

使用生成的测试用户登录获取 JWT token，然后测试各个接口。

## 🛠️ 开发指南

### 添加新的路由

1. 在 `src/controllers/` 中创建控制器
2. 在 `src/services/` 中创建服务（如需要）
3. 在 `src/routes/` 中创建路由文件
4. 在 `src/app.js` 中注册路由

### 添加新的中间件

1. 在 `src/plugins/` 中创建插件文件
2. 在 `src/app.js` 中注册插件

### 数据库迁移

```bash
# 创建迁移文件
npx prisma migrate dev --name your_migration_name

# 应用迁移
npx prisma migrate deploy

# 重置数据库
npx prisma migrate reset
```

## 🚨 故障排除

### 常见问题

1. **数据库连接失败**
    - 检查 DATABASE_URL 配置
    - 确认 MySQL 服务是否运行
    - 检查数据库用户权限

2. **Redis 连接失败**
    - 检查 Redis 服务状态
    - 验证连接配置

3. **JWT 认证失败**
    - 检查 JWT_SECRET 配置
    - 确认 token 格式正确

4. **端口占用**
    - 使用 `lsof -i :3000` 检查端口占用
    - 修改 .env 中的 PORT 配置

### 日志查看

```bash
# 查看实时日志
tail -f logs/app.log

# 查看错误日志
tail -f logs/error.log

# Docker 环境查看日志
docker-compose logs -f app
```

## 📜 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

**开发愉快！** 🎉
