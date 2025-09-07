const AuthController = require('../controllers/authController')
const authSchema = require('../schemas/authSchema')

async function authRoutes(fastify) {
  const authController = new AuthController()

  fastify.post('/login', {
    schema: authSchema.login,
  }, authController.login)

  fastify.post('/register', {
    schema: authSchema.register,
  }, authController.register)

  fastify.post('/profile', {
    preHandler: [fastify.authenticate],
    schema: authSchema.profile,
  }, authController.profile)
}
module.exports = authRoutes
