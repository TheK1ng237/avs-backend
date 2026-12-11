import bcrypt from 'bcryptjs';
import { Role, type PrismaClient, type User } from '@prisma/client';
import { getEnvironment } from '@/config/env';
import { logger } from '@/shared/utils/logger';

export async function ensureSuperAdmin(prisma: PrismaClient): Promise<User> {
  const env = getEnvironment();
  const existingSuperAdmin = await prisma.user.findFirst({
    where: { role: Role.SUPER_ADMIN },
  });

  if (existingSuperAdmin) {
    logger.info('Un compte super-admin existe déjà; aucun compte créé.');
    return existingSuperAdmin;
  }

  const passwordHash = await bcrypt.hash(env.SUPER_ADMIN_PASSWORD, 12);

  const result = await prisma.$transaction(async (transaction) => {
    await transaction.$queryRaw`SELECT pg_advisory_xact_lock(hashtext('avs-super-admin-bootstrap'))::text`;

    const existing = await transaction.user.findFirst({
      where: { role: Role.SUPER_ADMIN },
    });
    if (existing) return { user: existing, created: false };

    const emailOwner = await transaction.user.findUnique({
      where: { email: env.SUPER_ADMIN_EMAIL },
      select: { role: true },
    });
    if (emailOwner) {
      throw new Error(
        'SUPER_ADMIN_EMAIL is already assigned to an account that is not a super-admin.',
      );
    }

    const user = await transaction.user.create({
      data: {
        email: env.SUPER_ADMIN_EMAIL,
        name: env.SUPER_ADMIN_NAME,
        passwordHash,
        role: Role.SUPER_ADMIN,
        emailVerified: new Date(),
        verified: true,
      },
    });

    return { user, created: true };
  });

  logger.info(
    result.created
      ? 'Compte super-admin initialisé.'
      : 'Un compte super-admin existe déjà; aucun compte créé.',
  );
  return result.user;
}
