const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  // 清理现有数据
  await prisma.user.deleteMany()

  // 创建示例用户
  const users = [
    {
      name: 'Admin User',
      email: 'admin@example.com',
      password: await bcrypt.hash('admin123', 10),
      role: 'ADMIN',
    },
    {
      name: 'Manager User',
      email: 'manager@example.com',
      password: await bcrypt.hash('manager123', 10),
      role: 'MANAGER',
    },
    {
      name: 'Regular User',
      email: 'user@example.com',
      password: await bcrypt.hash('user123', 10),
      role: 'USER',
    },
  ]

  for (const user of users) {
    await prisma.user.create({
      data: user,
    })
  }

  console.log('Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
