import { loadEnvironment } from '../config/env';

async function seedSuperAdmin(): Promise<void> {
  try {
    loadEnvironment();
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Configuration invalide.');
    process.exitCode = 1;
    return;
  }

  const [{ db, connectDatabase, disconnectDatabase }, { ensureSuperAdmin }, { logger }] =
    await Promise.all([
      import('../infrastructure/database/database'),
      import('../infrastructure/database/ensure-super-admin'),
      import('../shared/utils/logger'),
    ]);

  let connected = false;
  try {
    await connectDatabase();
    connected = true;
    await ensureSuperAdmin(db);
  } catch (error) {
    logger.error('Échec du seed super-admin', error);
    process.exitCode = 1;
  } finally {
    if (connected) {
      try {
        await disconnectDatabase();
      } catch (error) {
        logger.error('Échec de la déconnexion après le seed super-admin', error);
        process.exitCode = 1;
      }
    }
  }
}

void seedSuperAdmin();
