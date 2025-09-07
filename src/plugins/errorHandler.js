const fp = require('fastify-plugin')

async function errorHandlerPlugin(fastify) {
  // 全局错误处理器
  fastify.setErrorHandler(async (error, request, reply) => {
    fastify.log.error({
      error: {
        message: error.message,
        // stack: error.stack,
        code: error.code,
      },
      request: {
        method: request.method,
        url: request.url,
        ip: request.ip,
        headers: request.headers,
      },
    }, 'Unhandled error occurred')

    let statusCode = 500
    let message = 'Internal Server Error'

    // 处理不同类型的错误
    if (error.statusCode) {
      statusCode = error.statusCode
      message = error.message
    }
    else if (error.code === 'FST_JWT_NO_AUTHORIZATION_IN_HEADER') {
      statusCode = 401
      message = '授权标头是必需的'
    }
    else if (error.code === 'FST_JWT_AUTHORIZATION_TOKEN_INVALID') {
      statusCode = 401
      message = 'Invalid token'
    }
    else if (error.code === 'FST_JWT_AUTHORIZATION_TOKEN_EXPIRED') {
      statusCode = 401
      message = 'Token expired'
    }
    else if (error.code === 'P2002') { // Prisma unique constraint
      statusCode = 409
      message = 'Resource already exists'
    }
    else if (error.code === 'P2025') { // Prisma record not found
      statusCode = 404
      message = 'Resource not found'
    }
    else if (error.code === 'FST_ERR_VALIDATION') {
      statusCode = 400
      message = 'Validation error'
    }

    return reply.error(message, statusCode, process.env.NODE_ENV === 'development'
      ? {
          originalError: error.message,
          stack: error.stack,
        }
      : null)
  })

  // 自定义错误类
  class AppError extends Error {
    constructor(message, statusCode = 500, code = null) {
      super(message)
      this.statusCode = statusCode
      this.code = code
      this.name = 'AppError'
    }
  }

  // 将错误类添加到 Fastify 实例
  fastify.decorate('AppError', AppError)
}

module.exports = fp(errorHandlerPlugin, {
  name: 'errorHandler',
})
