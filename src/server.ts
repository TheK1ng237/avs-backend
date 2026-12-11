import { loadEnvironment, type Environment } from './config/env';

async function bootstrap(): Promise<void> {
  let env: Environment;
  try {
    env = loadEnvironment();
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Configuration invalide.');
    process.exitCode = 1;
    return;
  }

  const { logger } = await import('@/shared/utils/logger');
  let disconnectDatabase: (() => Promise<void>) | undefined;

  try {
    const [
      { default: app },
      database,
      { ensureSuperAdmin },
    ] = await Promise.all([
      import('./app'),
      import('@/infra/database/database'),
      import('@/infra/database/ensure-super-admin'),
    ]);
    const closeDatabase = database.disconnectDatabase;
    disconnectDatabase = closeDatabase;

    await database.connectDatabase();
    await ensureSuperAdmin(database.db);

    const server = app.listen(env.PORT, () => {
      logger.info(`🚀 AVS Backend démarré — http://localhost:${env.PORT}`);
      logger.info(`📚 Swagger UI : http://localhost:${env.PORT}/api-docs`);
      logger.info(`📋 Health     : http://localhost:${env.PORT}/api/${env.API_VERSION}/health`);
      logger.info(`🌍 Environnement : ${env.NODE_ENV}`);
    });

    // Graceful shutdown
    const shutdown = async (signal: string): Promise<void> => {
      logger.warn(`Signal ${signal} reçu — arrêt gracieux…`);
      server.close(async () => {
        await closeDatabase();
        logger.info('Serveur arrêté proprement');
        process.exit(0);
      });
      setTimeout(() => { logger.error('Arrêt forcé après timeout'); process.exit(1); }, 10_000);
    };

    process.on('SIGTERM', () => void shutdown('SIGTERM'));
    process.on('SIGINT',  () => void shutdown('SIGINT'));
    process.on('uncaughtException',  err => { logger.error('uncaughtException', err); process.exit(1); });
    process.on('unhandledRejection', err => { logger.error('unhandledRejection', err); });

  } catch (err) {
    logger.error('Échec du démarrage', err);
    if (disconnectDatabase) {
      try {
        await disconnectDatabase();
      } catch (disconnectError) {
        logger.error('Échec de la déconnexion après le démarrage interrompu', disconnectError);
      }
    }
    process.exitCode = 1;
  }
}

void bootstrap();
