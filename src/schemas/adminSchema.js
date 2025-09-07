// schemas/adminSchemas.js
const responseWrapper = require('../utils/responseWrapper')
const { userSchema } = require('./userSchema')

module.exports = {
  getUsers: {
    tags: ['Users'],
    summary: '获取用户列表（B端）',
    security: [{ bearerAuth: [] }],
    querystring: {
      type: 'object',
      properties: {
        page: { type: 'integer', minimum: 1, default: 1 },
        limit: { type: 'integer', minimum: 1, maximum: 100, default: 10 },
        search: { type: 'string' },
      },
    },
    response: {
      200: responseWrapper({
        type: 'object',
        properties: {
          items: { type: 'array', items: { type: 'object', properties: userSchema } },
          pagination: {
            type: 'object',
            properties: {
              total: { type: 'number' },
              page: { type: 'number' },
              limit: { type: 'number' },
              totalPages: { type: 'number' },
            },
          },
        },
      }),
    },
  },

  getUserById: {
    tags: ['Users'],
    summary: '根据ID获取用户（B端）',
    security: [{ bearerAuth: [] }],
    params: {
      type: 'object',
      required: ['id'],
      properties: { id: { type: 'integer' } },
    },
    response: {
      200: responseWrapper({ type: 'object', properties: userSchema }),
    },
  },

  createUser: {
    tags: ['Users'],
    summary: '创建用户（仅管理员）',
    security: [{ bearerAuth: [] }],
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
      201: responseWrapper({ type: 'object', properties: userSchema }),
    },
  },

  updateUser: {
    tags: ['Users'],
    summary: '更新用户（B端）',
    security: [{ bearerAuth: [] }],
    params: {
      type: 'object',
      required: ['id'],
      properties: { id: { type: 'integer' } },
    },
    body: {
      type: 'object',
      properties: {
        name: { type: 'string', minLength: 2 },
        email: { type: 'string', format: 'email' },
        password: { type: 'string', minLength: 6 },
        role: { type: 'string', enum: ['ADMIN', 'USER', 'MANAGER'] },
      },
    },
    response: {
      200: responseWrapper({ type: 'object', properties: userSchema }),
    },
  },

  deleteUser: {
    tags: ['Users'],
    summary: '删除用户（仅管理员）',
    security: [{ bearerAuth: [] }],
    params: {
      type: 'object',
      required: ['id'],
      properties: { id: { type: 'integer' } },
    },
    response: {
      200: responseWrapper(null),
    },
  },
}
