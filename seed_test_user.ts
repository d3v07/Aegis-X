import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

async function main() {
  const secret = process.env.JWT_SECRET || 'aegis_fallback_secret_for_dev';
  
  // Create a user in the database
  const user = await prisma.user.upsert({
    where: { email: 'admin@aegis-x.com' },
    update: {},
    create: {
      email: 'admin@aegis-x.com',
      name: 'Test Admin',
      role: 'admin'
    }
  });

  // Create a JWT token for that user
  const token = jwt.sign({ id: user.id, email: user.email }, secret);
  
  console.log('--- TEST DATA CREATED ---');
  console.log(`User ID: ${user.id}`);
  console.log(`Email:   ${user.email}`);
  console.log(`Role:    ${user.role}`);
  console.log(`Token:   Bearer ${token}`);
  console.log('-------------------------');
  
  await prisma.$disconnect();
  process.exit(0);
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
