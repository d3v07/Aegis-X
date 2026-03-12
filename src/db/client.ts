import { PrismaClient } from '@prisma/client';

// Use a singleton pattern to ensure we don't open too many connections during development
const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
