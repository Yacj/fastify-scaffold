const PublicController = require('../controllers/publicController')

async function publicRoutes(fastify, options) {
  const publicController = new PublicController()
  const publicSchema = require('../schemas/pulicSchema')
  fastify.get('/weather', {
    schema: publicSchema.weather,
  }, publicController.getWeather)
}

module.exports = publicRoutes
