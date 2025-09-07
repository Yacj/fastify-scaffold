const axios = require('axios')

class ApiService {
  constructor(redis) {
    this.redis = redis
    this.apiClient = axios.create({
      baseURL: process.env.THIRD_PARTY_API_URL,
      timeout: 10000,
      headers: {
        'Authorization': process.env.THIRD_PARTY_API_KEY ? `Bearer ${process.env.THIRD_PARTY_API_KEY}` : undefined,
        'Content-Type': 'application/json',
      },
    })

    // 请求拦截器
    this.apiClient.interceptors.request.use(
      (config) => {
        console.log(`Making API request: ${config.method?.toUpperCase()} ${config.url}`)
        return config
      },
      (error) => {
        console.error('API request error:', error)
        return Promise.reject(error)
      },
    )

    // 响应拦截器
    this.apiClient.interceptors.response.use(
      (response) => {
        console.log(`API response: ${response.status} ${response.config.url}`)
        return response
      },
      (error) => {
        console.error('API response error:', error.response?.status, error.response?.data || error.message)
        return Promise.reject(error)
      },
    )
  }

  async getWeatherInfo(city = 'Beijing') {
    const cacheKey = `weather:${city}`

    try {
      const cached = await this.redis.get(cacheKey)
      if (cached) {
        return JSON.parse(cached)
      }
    }
    catch (err) {
      console.log('Redis cache error:', err.message)
    }

    // 这里使用模拟数据，实际项目中可以调用真实的天气API
    // 例如 OpenWeatherMap: https://api.openweathermap.org/data/2.5/weather
    // 或者 WeatherAPI: https://api.weatherapi.com/v1/current.json
    const mockWeatherData = {
      city,
      temperature: Math.floor(Math.random() * 30) + 5, // 5-35°C
      condition: ['Sunny', 'Cloudy', 'Rainy', 'Snowy'][Math.floor(Math.random() * 4)],
      humidity: Math.floor(Math.random() * 40) + 40, // 40-80%
      windSpeed: Math.floor(Math.random() * 20) + 5, // 5-25 km/h
      pressure: Math.floor(Math.random() * 50) + 1000, // 1000-1050 hPa
      visibility: Math.floor(Math.random() * 20) + 5, // 5-25 km
      uvIndex: Math.floor(Math.random() * 11), // 0-10
      timestamp: new Date().toISOString(),
      forecast: [
        {
          date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          high: Math.floor(Math.random() * 30) + 10,
          low: Math.floor(Math.random() * 15),
          condition: ['Sunny', 'Cloudy', 'Rainy'][Math.floor(Math.random() * 3)],
        },
        {
          date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          high: Math.floor(Math.random() * 30) + 10,
          low: Math.floor(Math.random() * 15),
          condition: ['Sunny', 'Cloudy', 'Rainy'][Math.floor(Math.random() * 3)],
        },
      ],
    }

    // 缓存30分钟
    try {
      await this.redis.setex(cacheKey, 1800, JSON.stringify(mockWeatherData))
    }
    catch (err) {
      console.log('Redis cache error:', err.message)
    }

    return mockWeatherData
  }
}

module.exports = ApiService
