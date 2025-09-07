// schemas/authSchemas.js
const responseWrapper = require('../utils/responseWrapper')
const { userSchema } = require('./userSchema')

module.exports = {
  login: {
    tags: ['Auth'],
    summary: '用户登录',
    body: {
      type: 'object',
      required: ['email', 'password'],
      properties: {
        email: { type: 'string', format: 'email' },
        password: { type: 'string', minLength: 6 },
      },
    },
    response: {
      200: responseWrapper({
        type: 'object',
        properties: {
          user: { type: 'object', properties: userSchema },
          token: { type: 'string' },
        },
      }),
    },
  },

  register: {
    tags: ['Auth'],
    summary: '用户注册',
    body: {
      type: 'object',
      required: ['name', 'email', 'password'],
      properties: {
        name: { type: 'string', minLength: 2 },
        email: { type: 'string', format: 'email' },
        password: { type: 'string', minLength: 6 },
        role: { type: 'string', enum: ['ADMIN', 'USER', 'MANAGER'], default: 'USER' },
      },
    },
    response: {
      201: responseWrapper({
        type: 'object',
        properties: {
          user: { type: 'object', properties: userSchema },
          token: { type: 'string' },
        },
      }),
    },
  },

  profile: {
    tags: ['Auth'],
    summary: '获取用户资料',
    security: [{ bearerAuth: [] }],
    response: {
      200: responseWrapper({ type: 'object', properties: userSchema }),
    },
  },

  refresh: {
    tags: ['Auth'],
    summary: '刷新令牌',
    security: [{ bearerAuth: [] }],
    response: {
      200: responseWrapper({
        type: 'object',
        properties: {
          user: { type: 'object', properties: userSchema },
          token: { type: 'string' },
        },
      }),
    },
  },
}
