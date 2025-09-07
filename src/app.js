require('dotenv').config()
const path = require('node:path')

const fastify = require('fastify')({
  logger: {
    level: process.env.LOG_LEVEL || 'info',
    transport: process.env.NODE_ENV === 'development'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            ignore: 'pid,hostname',
          },
        }
      : undefined,
  },
})

// 注册插件
async function buildApp() {
  // CORS 支持
  await fastify.register(require('@fastify/cors'), {
    origin: true,
    credentials: true,
  })

  // JWT 支持
  await fastify.register(require('@fastify/jwt'), {
    secret: process.env.JWT_SECRET,
  })

  // Redis 支持
  await fastify.register(require('@fastify/redis'), {
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT,
    password: process.env.REDIS_PASSWORD || undefined,
    db: process.env.REDIS_DB || 0,
  })

  // Swagger 文档
  await fastify.register(require('@fastify/swagger'), {
    swagger: {
      info: {
        title: 'Fastify API',
        description: 'A complete Fastify API with authentication and CRUD operations',
        version: '1.0.0',
      },
      consumes: ['application/json'],
      produces: ['application/json'],
      tags: [
        { name: 'Auth', description: 'Authentication endpoints' },
        { name: 'Users', description: 'User management endpoints' },
        { name: 'Public', description: 'Public endpoints' },
      ],
      securityDefinitions: {
        bearerAuth: {
          type: 'apiKey', // Swagger 2.0 不支持 'http' 类型
          name: 'Authorization', // HTTP Header 名
          in: 'header', // 在 header 中传
        },
      },
    },
  })

  // Swagger UI
  await fastify.register(require('@fastify/swagger-ui'), {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'full',
      deepLinking: false,
    },
    staticCSP: false, // 关闭 CSP，允许加载内联 JS/CSS
  })

  // 注册数据库连接插件
  await fastify.register(require('./plugins/database'))

  // 注册全局中间件
  await fastify.register(require('./plugins/responseHandler'))
  await fastify.register(require('./plugins/errorHandler'))
  await fastify.register(require('./plugins/auth'))

  // 注册路由
  await fastify.register(require('@fastify/autoload'), {
    dir: path.join(__dirname, 'routes'),
    options: {
      prefix: '/api', // 所有路由都会有 /api 前缀
    },
  })

  // 健康检查
  fastify.get('/health', async (request, reply) => {
    return fastify.success({ status: 'OK', timestamp: new Date().toISOString() })
  })

  // 404 处理
  fastify.setNotFoundHandler(async (request, reply) => {
    return fastify.error('Not Found', 404)
  })

  return fastify
}

async function start() {
  try {
    const app = await buildApp()
    const port = process.env.PORT || 3000
    const host = process.env.HOST || '0.0.0.0'

    await app.listen({ port, host })
    console.log(`🚀 Server running at http://${host}:${port}`)
    console.log(`📚 Documentation at http://${host}:${port}/docs`)
  }
  catch (err) {
    console.error('Error starting server:', err)
    process.exit(1)
  }
}

start()
