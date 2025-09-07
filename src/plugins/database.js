const { PrismaClient } = require('@prisma/client')
const fp = require('fastify-plugin')

async function databasePlugin(fastify) {
  const prisma = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['warn', 'error'],
  })

  // 测试数据库连接
  try {
    await prisma.$connect()
    fastify.log.info('✅ Database connected successfully')
  }
  catch (error) {
    fastify.log.error('❌ Database connection failed:', error)
    throw error
  }

  // 注册 Prisma 实例到 Fastify
  fastify.decorate('prisma', prisma)

  // 优雅关闭
  fastify.addHook('onClose', async (instance) => {
    await instance.prisma.$disconnect()
    instance.log.info('Database connection closed')
  })
}

module.exports = fp(databasePlugin, {
  name: 'database',
})
