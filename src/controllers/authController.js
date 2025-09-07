const UserService = require('../services/userService')

class AuthController {
  constructor() {
    this.login = this.login.bind(this)
    this.register = this.register.bind(this)
    this.profile = this.profile.bind(this)
    this.refreshToken = this.refreshToken.bind(this)
  }

  // 用户登录
  async login(request, reply) {
    const { email, password } = request.body
    const userService = new UserService(request.server.prisma, request.server.redis)

    try {
      // 查找用户
      const user = await userService.findUserByEmail(email)
      if (!user) {
        throw new request.server.AppError('Invalid email or password', 401)
      }

      // 验证密码
      const isValidPassword = await userService.validatePassword(password, user.password)
      if (!isValidPassword) {
        throw new request.server.AppError('Invalid email or password', 401)
      }

      // 生成JWT token
      const token = request.server.jwt.sign(
        {
          id: user.id,
          email: user.email,
          role: user.role,
        },
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
      )

      // 返回用户信息和token（不包含密码）
      const { password: _, ...userWithoutPassword } = user

      return reply.success({
        user: userWithoutPassword,
        token,
      }, '登录成功')
    }
    catch (error) {
      if (error.statusCode)
        throw error
      request.server.log.error('Login error:', error)
      throw new request.server.AppError('Login failed', 500)
    }
  }

  // 用户注册
  async register(request, reply) {
    const userData = request.body
    const userService = new UserService(request.server.prisma, request.server.redis)

    try {
      // 创建用户
      const user = await userService.createUser(userData)

      // 生成JWT token
      const token = request.server.jwt.sign(
        {
          id: user.id,
          email: user.email,
          role: user.role,
        },
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
      )

      return reply.success({
        user,
        token,
      }, '注册成功', 200)
    }
    catch (error) {
      if (error.code === 'P2002') {
        throw new request.server.AppError('Email already exists', 409)
      }
      request.server.log.error('Registration error:', error)
      throw new request.server.AppError('注册失败', 500)
    }
  }

  // 获取用户资料
  async profile(request, reply) {
    try {
      const userId = request.user.id
      const userService = new UserService(request.server.prisma, request.server.redis)

      const user = await userService.getUserById(userId)
      return reply.success(user, '获取用户资料成功')
    }
    catch (error) {
      request.server.log.error('Profile error:', error)
      throw new request.server.AppError('Failed to retrieve profile', 500)
    }
  }

  // 刷新令牌
  async refreshToken(request, reply) {
    try {
      const userId = request.user.id
      const userService = new UserService(request.server.prisma, request.server.redis)

      const user = await userService.getUserById(userId)

      // 生成新的JWT token
      const token = request.server.jwt.sign(
        {
          id: user.id,
          email: user.email,
          role: user.role,
        },
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
      )

      return reply.success({
        user,
        token,
      }, 'Token refreshed successfully')
    }
    catch (error) {
      request.server.log.error('Token refresh error:', error)
      throw new request.server.AppError('Failed to refresh token', 500)
    }
  }
}

module.exports = AuthController
