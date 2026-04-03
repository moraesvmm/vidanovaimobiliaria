const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 12)
  const user = await prisma.user.upsert({
    where: { email: 'admin@vidanova.com' },
    update: {},
    create: {
      name: 'Administrador',
      email: 'admin@vidanova.com',
      password: hashedPassword,
      role: 'admin',
    },
  })
  console.log('\n🎉 Ambiente limpo gerado com sucesso!')
  console.log('\n📧 Credenciais de Acesso Oficial (Vazio de testes):')
  console.log('   Email: admin@vidanova.com')
  console.log('   Senha: admin123')
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e)
    prisma.$disconnect()
    process.exit(1)
  })
