const ApiService = require('../services/apiService')

class PublicController {
  constructor() {
    this.getWeather = this.getWeather.bind(this)
  }

  async getWeather(request, reply) {
    const { city = 'Beijing' } = request.query
    const apiService = new ApiService(request.server.redis)

    try {
      const weather = await apiService.getWeatherInfo(city)
      return reply.success(weather, 'Weather information retrieved successfully')
    }
    catch (error) {
      request.server.log.error('Error fetching weather:', error)
      throw new request.server.AppError('Failed to fetch weather information', 500)
    }
  }
}
module.exports = PublicController
