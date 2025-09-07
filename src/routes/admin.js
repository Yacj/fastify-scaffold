const UserController = require('../controllers/userController')

async function adminRoutes(fastify) {
  const userController = new UserController()
  const adminSchema = require('../schemas/adminSchema')

  fastify.get('/users', { schema: adminSchema.getUsers }, userController.getUsers)
  fastify.get('/users/:id', { schema: adminSchema.getUserById }, userController.getUserById)
  fastify.post('/users', { schema: adminSchema.createUser, preHandler: [fastify.adminOnly] }, userController.createUser)
  fastify.put('/users/:id', { schema: adminSchema.updateUser }, userController.updateUser)
  fastify.delete('/users/:id', { schema: adminSchema.deleteUser }, userController.deleteUser)
}

module.exports = adminRoutes
