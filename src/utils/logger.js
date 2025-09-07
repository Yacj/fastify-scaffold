const fs = require('node:fs')
const path = require('node:path')
const pino = require('pino')

// 创建日志目录
const logDir = path.join(process.cwd(), 'logs')
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true })
}

// 根据环境配置日志
const isDevelopment = process.env.NODE_ENV === 'development'

// 基础日志配置
const baseConfig = {
  level: process.env.LOG_LEVEL || 'info',
  formatters: {
    level: (label) => {
      return { level: label.toUpperCase() }
    },
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: {
    paths: ['password', 'token', 'authorization', 'cookie'],
    censor: '***',
  },
}

// 开发环境配置
const developmentConfig = {
  ...baseConfig,
  transport: {
    target: 'pino-pretty',
    options: {
      colorize: true,
      ignore: 'pid,hostname',
      translateTime: 'yyyy-mm-dd HH:MM:ss',
      messageFormat: '{msg}',
    },
  },
}

// 生产环境配置
const productionConfig = {
  ...baseConfig,
  transport: {
    targets: [
      // 控制台输出
      {
        target: 'pino/file',
        options: { destination: 1 }, // stdout
        level: 'info',
      },
      // 应用日志文件
      {
        target: 'pino/file',
        options: {
          destination: path.join(logDir, 'app.log'),
          mkdir: true,
        },
        level: 'info',
      },
      // 错误日志文件
      {
        target: 'pino/file',
        options: {
          destination: path.join(logDir, 'error.log'),
          mkdir: true,
        },
        level: 'error',
      },
      // SQL日志文件
      {
        target: 'pino/file',
        options: {
          destination: path.join(logDir, 'sql.log'),
          mkdir: true,
        },
        level: 'debug',
      },
    ],
  },
}

// 创建主日志器
const logger = pino(isDevelopment ? developmentConfig : productionConfig)

// 创建专用日志器
class CustomLogger {
  constructor() {
    this.logger = logger
    this.sqlLogger = logger.child({ component: 'sql' })
    this.authLogger = logger.child({ component: 'auth' })
    this.apiLogger = logger.child({ component: 'api' })
    this.errorLogger = logger.child({ component: 'error' })
  }

  // 通用日志方法
  info(obj, msg, ...args) {
    this.logger.info(obj, msg, ...args)
  }

  warn(obj, msg, ...args) {
    this.logger.warn(obj, msg, ...args)
  }

  error(obj, msg, ...args) {
    this.logger.error(obj, msg, ...args)
  }

  debug(obj, msg, ...args) {
    this.logger.debug(obj, msg, ...args)
  }

  trace(obj, msg, ...args) {
    this.logger.trace(obj, msg, ...args)
  }

  fatal(obj, msg, ...args) {
    this.logger.fatal(obj, msg, ...args)
  }

  // SQL 日志
  logSql(query, params, duration, error = null) {
    const logData = {
      query,
      params,
      duration: `${duration}ms`,
      timestamp: new Date().toISOString(),
    }

    if (error) {
      this.sqlLogger.error({ ...logData, error: error.message }, 'SQL Error')
    }
    else {
      this.sqlLogger.info(logData, 'SQL Query')
    }
  }

  // 认证日志
  logAuth(action, userId, userEmail, ip, userAgent, success = true, error = null) {
    const logData = {
      action,
      userId,
      userEmail,
      ip,
      userAgent,
      success,
      timestamp: new Date().toISOString(),
    }

    if (error) {
      this.authLogger.error({ ...logData, error: error.message }, `Auth ${action} failed`)
    }
    else {
      this.authLogger.info(logData, `Auth ${action} ${success ? 'success' : 'failed'}`)
    }
  }

  // API 调用日志
  logApi(method, url, statusCode, responseTime, ip, userAgent, userId = null, error = null) {
    const logData = {
      method,
      url,
      statusCode,
      responseTime: `${responseTime}ms`,
      ip,
      userAgent,
      userId,
      timestamp: new Date().toISOString(),
    }

    if (error) {
      this.apiLogger.error({ ...logData, error: error.message }, 'API Error')
    }
    else if (statusCode >= 400) {
      this.apiLogger.warn(logData, 'API Warning')
    }
    else {
      this.apiLogger.info(logData, 'API Request')
    }
  }

  // 错误日志
  logError(error, context = {}) {
    const logData = {
      error: {
        message: error.message,
        stack: error.stack,
        name: error.name,
        code: error.code,
      },
      context,
      timestamp: new Date().toISOString(),
    }

    this.errorLogger.error(logData, 'Application Error')
  }

  // 业务日志
  logBusiness(action, data, userId = null, success = true) {
    const logData = {
      action,
      data,
      userId,
      success,
      timestamp: new Date().toISOString(),
    }

    if (success) {
      this.logger.info(logData, `Business action: ${action}`)
    }
    else {
      this.logger.warn(logData, `Business action failed: ${action}`)
    }
  }

  // 性能日志
  logPerformance(operation, duration, details = {}) {
    const logData = {
      operation,
      duration: `${duration}ms`,
      details,
      timestamp: new Date().toISOString(),
    }

    if (duration > 1000) { // 超过1秒的操作记录为警告
      this.logger.warn(logData, `Slow operation: ${operation}`)
    }
    else {
      this.logger.debug(logData, `Performance: ${operation}`)
    }
  }

  // 缓存日志
  logCache(action, key, hit = null, ttl = null) {
    const logData = {
      action,
      key,
      hit,
      ttl,
      timestamp: new Date().toISOString(),
    }

    this.logger.debug(logData, `Cache ${action}`)
  }

  // 数据库连接日志
  logDatabase(action, database, success = true, error = null) {
    const logData = {
      action,
      database,
      success,
      timestamp: new Date().toISOString(),
    }

    if (error) {
      this.logger.error({ ...logData, error: error.message }, `Database ${action} failed`)
    }
    else {
      this.logger.info(logData, `Database ${action}`)
    }
  }
}

// 创建全局日志实例
const customLogger = new CustomLogger()

// 日志轮转配置（生产环境建议使用 logrotate 或其他专业工具）
if (!isDevelopment) {
  // 可以在这里添加日志轮转逻辑
  console.log('Production logging configured')
}

module.exports = {
  logger,
  customLogger,
  CustomLogger,
}
