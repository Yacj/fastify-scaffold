const bcrypt = require('bcryptjs')

class UserService {
  constructor(prisma, redis) {
    this.prisma = prisma
    this.redis = redis
  }

  // 创建用户
  async createUser(userData) {
    const { password, ...rest } = userData
    const hashedPassword = await bcrypt.hash(password, 10)

    return this.prisma.user.create({
      data: {
        ...rest,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    })
  }

  // 获取用户列表（带分页和缓存）
  async getUsers(page = 1, limit = 10, search = '') {
    const skip = (page - 1) * limit
    const cacheKey = `users:${page}:${limit}:${search}`

    // 尝试从缓存获取
    try {
      const cached = await this.redis.get(cacheKey)
      if (cached) {
        return JSON.parse(cached)
      }
    }
    catch (err) {
      console.log('Redis cache error:', err.message)
    }

    const where = search
      ? {
          OR: [
            { name: { contains: search } },
            { email: { contains: search } },
          ],
        }
      : {}

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ])

    const result = { users, total }

    // 缓存结果（5分钟）
    try {
      await this.redis.setex(cacheKey, 300, JSON.stringify(result))
    }
    catch (err) {
      console.log('Redis cache error:', err.message)
    }

    return result
  }

  // 根据ID获取用户（带缓存）
  async getUserById(id) {
    const cacheKey = `user:${id}`

    // 尝试从缓存获取
    try {
      const cached = await this.redis.get(cacheKey)
      if (cached) {
        return JSON.parse(cached)
      }
    }
    catch (err) {
      console.log('Redis cache error:', err.message)
    }

    const user = await this.prisma.user.findUnique({
      where: { id: Number.parseInt(id) },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    if (!user) {
      throw new Error('User not found')
    }

    // 缓存结果（10分钟）
    try {
      await this.redis.setex(cacheKey, 600, JSON.stringify(user))
    }
    catch (err) {
      console.log('Redis cache error:', err.message)
    }

    return user
  }

  // 更新用户
  async updateUser(id, userData) {
    const { password, ...rest } = userData
    const updateData = { ...rest }

    if (password) {
      updateData.password = await bcrypt.hash(password, 10)
    }

    const user = await this.prisma.user.update({
      where: { id: Number.parseInt(id) },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    // 清除相关缓存
    try {
      await this.redis.del(`user:${id}`)
      // 清除列表缓存（简单粗暴的方式，生产环境可以更精细化）
      const keys = await this.redis.keys('users:*')
      if (keys.length > 0) {
        await this.redis.del(...keys)
      }
    }
    catch (err) {
      console.log('Redis cache error:', err.message)
    }

    return user
  }

  // 删除用户
  async deleteUser(id) {
    await this.prisma.user.delete({
      where: { id: Number.parseInt(id) },
    })

    // 清除相关缓存
    try {
      await this.redis.del(`user:${id}`)
      const keys = await this.redis.keys('users:*')
      if (keys.length > 0) {
        await this.redis.del(...keys)
      }
    }
    catch (err) {
      console.log('Redis cache error:', err.message)
    }
  }

  // 根据邮箱查找用户（用于登录）
  async findUserByEmail(email) {
    return this.prisma.user.findUnique({
      where: { email },
    })
  }

  // 验证密码
  async validatePassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword)
  }
}

module.exports = UserService
