const UserService = require('../services/userService')

class UserController {
  constructor() {
    // 控制器方法需要绑定this上下文
    this.getUsers = this.getUsers.bind(this)
    this.getUserById = this.getUserById.bind(this)
    this.createUser = this.createUser.bind(this)
    this.updateUser = this.updateUser.bind(this)
    this.deleteUser = this.deleteUser.bind(this)
  }

  // 获取用户列表
  async getUsers(request, reply) {
    const { page = 1, limit = 10, search = '' } = request.query
    const userService = new UserService(request.server.prisma, request.server.redis)

    try {
      const { users, total } = await userService.getUsers(page, limit, search)
      return reply.paginate(users, total, page, limit, '成功获取用户列表')
    }
    catch (error) {
      request.server.log.error('Error fetching users:', error)
      throw new request.server.AppError('Failed to fetch users', 500)
    }
  }

  // 根据ID获取用户
  async getUserById(request, reply) {
    const { id } = request.params
    const userService = new UserService(request.server.prisma, request.server.redis)

    try {
      const user = await userService.getUserById(id)
      return reply.success(user, 'User retrieved successfully')
    }
    catch (error) {
      if (error.message === 'User not found') {
        throw new request.server.AppError('User not found', 404)
      }
      request.server.log.error('Error fetching user:', error)
      throw new request.server.AppError('Failed to fetch user', 500)
    }
  }

  // 创建用户
  async createUser(request, reply) {
    const userData = request.body
    const userService = new UserService(request.server.prisma, request.server.redis)

    try {
      const user = await userService.createUser(userData)
      return reply.success(user, 'User created successfully', 201)
    }
    catch (error) {
      if (error.code === 'P2002') { // Prisma unique constraint error
        throw new request.server.AppError('Email already exists', 409)
      }
      request.server.log.error('Error creating user:', error)
      throw new request.server.AppError('Failed to create user', 500)
    }
  }

  // 更新用户
  async updateUser(request, reply) {
    const { id } = request.params
    const userData = request.body
    const userService = new UserService(request.server.prisma, request.server.redis)

    try {
      const user = await userService.updateUser(id, userData)
      return reply.success(user, 'User updated successfully')
    }
    catch (error) {
      if (error.code === 'P2025') { // Prisma record not found
        throw new request.server.AppError('User not found', 404)
      }
      if (error.code === 'P2002') { // Prisma unique constraint error
        throw new request.server.AppError('Email already exists', 409)
      }
      request.server.log.error('Error updating user:', error)
      throw new request.server.AppError('Failed to update user', 500)
    }
  }

  // 删除用户
  async deleteUser(request, reply) {
    const { id } = request.params
    const userService = new UserService(request.server.prisma, request.server.redis)

    try {
      await userService.deleteUser(id)
      return reply.success(null, 'User deleted successfully')
    }
    catch (error) {
      if (error.code === 'P2025') { // Prisma record not found
        throw new request.server.AppError('User not found', 404)
      }
      request.server.log.error('Error deleting user:', error)
      throw new request.server.AppError('Failed to delete user', 500)
    }
  }
}

module.exports = UserController
