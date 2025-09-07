// schemas/userSchema.js
const userSchema = {
  id: { type: 'number' },
  name: { type: 'string' },
  email: { type: 'string' },
  role: { type: 'string', enum: ['ADMIN', 'USER', 'MANAGER'] },
  createdAt: { type: 'string' },
  updatedAt: { type: 'string' },
}

module.exports = { userSchema }
