const fp = require('fastify-plugin')

async function authPlugin(fastify) {
  // JWT 验证装饰器
  fastify.decorate('authenticate', async (request, reply) => {
    try {
      await request.jwtVerify()
    }
    catch (err) {
      throw new fastify.AppError('需要身份验证', 401)
    }
  })

  fastify.decorate('authorize', (allowedRoles = []) => {
    return async function (request, reply) {
      try {
        await request.jwtVerify()
        if (allowedRoles.length > 0 && !allowedRoles.includes(request.user.role)) {
          throw new fastify.AppError('权限不足', 403)
        }
      }
      catch (err) {
        if (err.statusCode)
          throw err
        throw new fastify.AppError('需要身份验证', 401)
      }
    }
  })

  fastify.decorate('adminOnly', async (request, reply) => {
    try {
      await request.jwtVerify()
      if (request.user.role !== 'ADMIN') {
        throw new fastify.AppError('需要管理员访问权限', 403)
      }
    }
    catch (err) {
      console.log(err)
      if (err.statusCode)
        throw err
      throw new fastify.AppError('需要身份验证', 401)
    }
  })

  fastify.decorate('bAuth', async (request, reply) => {
    try {
      await request.jwtVerify()
      if (!['ADMIN', 'MANAGER'].includes(request.user.role)) {
        throw new fastify.AppError('需要B端访问', 403)
      }
    }
    catch (err) {
      if (err.statusCode)
        throw err
      throw new fastify.AppError('需要身份验证', 401)
    }
  })

  fastify.decorate('optionalAuth', async (request, reply) => {
    try {
      if (request.headers.authorization) {
        await request.jwtVerify()
      }
    }
    catch (err) {
      // 忽略JWT错误，允许匿名访问
    }
  })
}

module.exports = fp(authPlugin)
