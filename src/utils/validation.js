// 验证工具类
class ValidationUtils {
  // 验证邮箱格式
  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@][^\s.@]*\.[^\s@]+$/
    return emailRegex.test(email)
  }

  // 验证密码强度
  static isValidPassword(password, minLength = 6) {
    if (password.length < minLength) {
      return { valid: false, message: `密码长度至少为${minLength}位` }
    }

    // 可以添加更多密码强度验证规则
    // const hasUpperCase = /[A-Z]/.test(password)
    // const hasLowerCase = /[a-z]/.test(password)
    // const hasNumber = /\d/.test(password)
    // const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password)

    return { valid: true, message: '密码格式正确' }
  }

  // 验证用户名
  static isValidUsername(username, minLength = 2, maxLength = 50) {
    if (username.length < minLength || username.length > maxLength) {
      return { valid: false, message: `用户名长度应在${minLength}-${maxLength}位之间` }
    }

    // 只允许字母、数字、中文和下划线
    const usernameRegex = /^[\w\u4E00-\u9FA5]+$/
    if (!usernameRegex.test(username)) {
      return { valid: false, message: '用户名只能包含字母、数字、中文和下划线' }
    }

    return { valid: true, message: '用户名格式正确' }
  }

  // 验证手机号（中国大陆）
  static isValidPhone(phone) {
    const phoneRegex = /^1[3-9]\d{9}$/
    return phoneRegex.test(phone)
  }

  // 验证身份证号（中国大陆）
  static isValidIdCard(idCard) {
    const idCardRegex = /(^\d{15}$)|(^\d{18}$)|(^\d{17}([\dX])$)/i
    return idCardRegex.test(idCard)
  }

  // 验证URL格式
  static isValidUrl(url) {
    try {
      new URL(url)
      return true
    }
    catch {
      return false
    }
  }

  // 验证正整数
  static isPositiveInteger(value) {
    return Number.isInteger(value) && value > 0
  }

  // 验证非负整数
  static isNonNegativeInteger(value) {
    return Number.isInteger(value) && value >= 0
  }

  // 验证数字范围
  static isInRange(value, min, max) {
    return typeof value === 'number' && value >= min && value <= max
  }

  // 验证数组长度
  static isValidArrayLength(array, minLength = 0, maxLength = Infinity) {
    return Array.isArray(array) && array.length >= minLength && array.length <= maxLength
  }

  // 验证字符串长度
  static isValidStringLength(str, minLength = 0, maxLength = Infinity) {
    return typeof str === 'string' && str.length >= minLength && str.length <= maxLength
  }

  // 验证日期格式
  static isValidDate(dateString) {
    const date = new Date(dateString)
    return !isNaN(date.getTime())
  }

  // 验证年龄范围
  static isValidAge(birthDate, minAge = 0, maxAge = 150) {
    const today = new Date()
    const birth = new Date(birthDate)
    const age = today.getFullYear() - birth.getFullYear()
    const monthDiff = today.getMonth() - birth.getMonth()

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--
    }

    return age >= minAge && age <= maxAge
  }

  // 验证枚举值
  static isValidEnum(value, enumArray) {
    return enumArray.includes(value)
  }

  // 清理和转义HTML
  static sanitizeHtml(html) {
    return html
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
  }

  // 验证JSON格式
  static isValidJson(jsonString) {
    try {
      JSON.parse(jsonString)
      return true
    }
    catch {
      return false
    }
  }

  // 批量验证
  static validateFields(data, rules) {
    const errors = []

    for (const [field, rule] of Object.entries(rules)) {
      const value = data[field]

      // 必填验证
      if (rule.required && (value === undefined || value === null || value === '')) {
        errors.push(`${field} 是必填字段`)
        continue
      }

      // 如果字段不是必填且为空，跳过其他验证
      if (!rule.required && (value === undefined || value === null || value === '')) {
        continue
      }

      // 类型验证
      if (rule.type && typeof value !== rule.type) {
        errors.push(`${field} 类型应为 ${rule.type}`)
        continue
      }

      // 自定义验证函数
      if (rule.validator && typeof rule.validator === 'function') {
        const result = rule.validator(value)
        if (result !== true) {
          errors.push(result || `${field} 验证失败`)
        }
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    }
  }
}

// 常用的验证规则
const CommonRules = {
  email: {
    required: true,
    type: 'string',
    validator: value => ValidationUtils.isValidEmail(value) || '邮箱格式不正确',
  },

  password: {
    required: true,
    type: 'string',
    validator: (value) => {
      const result = ValidationUtils.isValidPassword(value, 6)
      return result.valid || result.message
    },
  },

  username: {
    required: true,
    type: 'string',
    validator: (value) => {
      const result = ValidationUtils.isValidUsername(value, 2, 50)
      return result.valid || result.message
    },
  },

  role: {
    required: false,
    type: 'string',
    validator: value => ValidationUtils.isValidEnum(value, ['ADMIN', 'USER', 'MANAGER']) || '角色值无效',
  },
}

module.exports = {
  ValidationUtils,
  CommonRules,
}
