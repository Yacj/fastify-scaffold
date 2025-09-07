class CacheUtils {
  constructor(redis) {
    this.redis = redis
  }

  // 生成缓存键
  generateKey(prefix, ...args) {
    return `${prefix}:${args.join(':')}`
  }

  // 设置缓存（带过期时间）
  async set(key, value, ttl = 3600) {
    try {
      const serializedValue = JSON.stringify(value)
      if (ttl) {
        await this.redis.setex(key, ttl, serializedValue)
      }
      else {
        await this.redis.set(key, serializedValue)
      }
      return true
    }
    catch (error) {
      console.error('Cache set error:', error)
      return false
    }
  }

  // 获取缓存
  async get(key) {
    try {
      const value = await this.redis.get(key)
      return value ? JSON.parse(value) : null
    }
    catch (error) {
      console.error('Cache get error:', error)
      return null
    }
  }

  // 删除缓存
  async del(key) {
    try {
      await this.redis.del(key)
      return true
    }
    catch (error) {
      console.error('Cache delete error:', error)
      return false
    }
  }

  // 批量删除缓存
  async delPattern(pattern) {
    try {
      const keys = await this.redis.keys(pattern)
      if (keys.length > 0) {
        await this.redis.del(...keys)
      }
      return keys.length
    }
    catch (error) {
      console.error('Cache delete pattern error:', error)
      return 0
    }
  }

  // 检查缓存是否存在
  async exists(key) {
    try {
      const result = await this.redis.exists(key)
      return result === 1
    }
    catch (error) {
      console.error('Cache exists error:', error)
      return false
    }
  }

  // 设置缓存过期时间
  async expire(key, ttl) {
    try {
      await this.redis.expire(key, ttl)
      return true
    }
    catch (error) {
      console.error('Cache expire error:', error)
      return false
    }
  }

  // 获取剩余过期时间
  async ttl(key) {
    try {
      return await this.redis.ttl(key)
    }
    catch (error) {
      console.error('Cache TTL error:', error)
      return -1
    }
  }

  // 原子递增
  async incr(key, increment = 1) {
    try {
      return await this.redis.incrby(key, increment)
    }
    catch (error) {
      console.error('Cache increment error:', error)
      return null
    }
  }

  // 原子递减
  async decr(key, decrement = 1) {
    try {
      return await this.redis.decrby(key, decrement)
    }
    catch (error) {
      console.error('Cache decrement error:', error)
      return null
    }
  }

  // 哈希操作 - 设置字段
  async hset(key, field, value) {
    try {
      const serializedValue = JSON.stringify(value)
      await this.redis.hset(key, field, serializedValue)
      return true
    }
    catch (error) {
      console.error('Cache hset error:', error)
      return false
    }
  }

  // 哈希操作 - 获取字段
  async hget(key, field) {
    try {
      const value = await this.redis.hget(key, field)
      return value ? JSON.parse(value) : null
    }
    catch (error) {
      console.error('Cache hget error:', error)
      return null
    }
  }

  // 哈希操作 - 删除字段
  async hdel(key, field) {
    try {
      await this.redis.hdel(key, field)
      return true
    }
    catch (error) {
      console.error('Cache hdel error:', error)
      return false
    }
  }

  // 哈希操作 - 获取所有字段
  async hgetall(key) {
    try {
      const hash = await this.redis.hgetall(key)
      const result = {}
      for (const [field, value] of Object.entries(hash)) {
        result[field] = JSON.parse(value)
      }
      return result
    }
    catch (error) {
      console.error('Cache hgetall error:', error)
      return {}
    }
  }

  // 列表操作 - 左推入
  async lpush(key, value) {
    try {
      const serializedValue = JSON.stringify(value)
      return await this.redis.lpush(key, serializedValue)
    }
    catch (error) {
      console.error('Cache lpush error:', error)
      return 0
    }
  }

  // 列表操作 - 右弹出
  async rpop(key) {
    try {
      const value = await this.redis.rpop(key)
      return value ? JSON.parse(value) : null
    }
    catch (error) {
      console.error('Cache rpop error:', error)
      return null
    }
  }

  // 列表操作 - 获取范围
  async lrange(key, start = 0, stop = -1) {
    try {
      const values = await this.redis.lrange(key, start, stop)
      return values.map(value => JSON.parse(value))
    }
    catch (error) {
      console.error('Cache lrange error:', error)
      return []
    }
  }
}

module.exports = CacheUtils
