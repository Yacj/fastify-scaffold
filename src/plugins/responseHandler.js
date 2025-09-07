const fp = require('fastify-plugin')

async function responseHandlerPlugin(fastify) {
  // 成功响应装饰器
  fastify.decorateReply('success', function (data = null, message = 'Success', code = 200) {
    const response = {
      success: true,
      code,
      message,
      data,
      timestamp: new Date().toISOString(),
    }

    this.code(code).send(response)
  })

  fastify.decorate('success', (data, message = 'OK') => {
    return {
      success: true,
      message,
      data,
    }
  })
  // 错误响应装饰器
  fastify.decorateReply('error', function (message = 'Internal Server Error', code = 500, data = null) {
    const response = {
      success: false,
      code,
      message,
      data,
      timestamp: new Date().toISOString(),
    }

    this.code(code).send(response)
  })

  fastify.decorate('error', (message = 'Error', code = 500) => {
    return {
      success: false,
      message,
      code,
    }
  })
  // 分页响应装饰器
  fastify.decorateReply('paginate', function (data, total, page, limit, message = 'Success') {
    const response = {
      success: true,
      code: 200,
      message,
      data: {
        items: data,
        pagination: {
          total,
          page: Number.parseInt(page),
          limit: Number.parseInt(limit),
          totalPages: Math.ceil(total / limit),
        },
      },
      timestamp: new Date().toISOString(),
    }

    this.code(200).send(response)
  })

  // 请求日志记录
  fastify.addHook('onRequest', async (request, reply) => {
    request.startTime = Date.now()
    fastify.log.info({
      method: request.method,
      url: request.url,
      ip: request.ip,
      userAgent: request.headers['user-agent'],
    }, 'Incoming request')
  })

  // 响应日志记录
  fastify.addHook('onSend', async (request, reply, payload) => {
    const responseTime = Date.now() - request.startTime
    fastify.log.info({
      method: request.method,
      url: request.url,
      statusCode: reply.statusCode,
      responseTime: `${responseTime}ms`,
    }, 'Request completed')
  })
}

module.exports = fp(responseHandlerPlugin, {
  name: 'responseHandler',
})
