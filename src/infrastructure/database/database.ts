import { PrismaClient } from '@prisma/client';
import { getEnvironment } from '@/config/env';
import { logger } from '@/shared/utils/logger';

const env = getEnvironment();
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      env.NODE_ENV === 'development'
        ? ['query', 'error', 'warn']
        : ['error'],
  });

if (env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db;
}

export async function connectDatabase(): Promise<void> {
  await db.$connect();
  logger.info('✔ Base de données connectée');
}

export async function disconnectDatabase(): Promise<void> {
  await db.$disconnect();
  logger.info('✔ Base de données déconnectée');
}
