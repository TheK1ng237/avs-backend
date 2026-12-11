import type { ErrorRequestHandler, Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../errors/AppError';
import { logger } from '../utils/logger';
import { StatusCodes } from 'http-status-codes';
import multer from 'multer';
import { getEnvironment } from '@/config/env';

const env = getEnvironment();

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorFilter: ErrorRequestHandler = (err: unknown, req: Request, res: Response, _next: NextFunction) => {
  const requestId = req.headers['x-request-id'] as string | undefined;

  if (err instanceof ZodError) {
    return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({ // Tu peux aussi utiliser validationErr.statusCode directement si tu l'as corrigé avant
      success: false,
      message: 'Données invalides',
      code:    'VALIDATION_ERROR',
      details: err.flatten().fieldErrors,
      requestId,
    });
  }

  if (err instanceof multer.MulterError) {
    const isSizeLimit = err.code === 'LIMIT_FILE_SIZE';
    const statusCode = isSizeLimit ? StatusCodes.REQUEST_TOO_LONG : StatusCodes.BAD_REQUEST;
    return res.status(statusCode).json({
      success: false,
      message: isSizeLimit ? 'L’image dépasse la taille maximale de 5 Mo.' : 'Fichier envoyé invalide.',
      code: isSizeLimit ? 'UPLOAD_TOO_LARGE' : 'INVALID_UPLOAD',
      requestId,
    });
  }

  // AppError (domaine)
  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error('[AppError]', { message: err.message, stack: err.stack, requestId });
    }
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code:    err.code,
      ...(env.NODE_ENV !== 'production' && { details: err.details }),
      requestId,
    });
  }

  // CORS Error
  if (err instanceof Error && err.message.startsWith('CORS:')) {
    return res.status(StatusCodes.FORBIDDEN).json({
      success: false, message: err.message, code: 'CORS_ERROR', requestId,
    });
  }

  // Erreur inconnue
  logger.error('[UnhandledError]', { err, requestId });
  
  return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
    success: false,
    message: env.NODE_ENV === 'production' ? 'Erreur serveur interne' : String(err),
    code: 'INTERNAL_ERROR',
    requestId,
  });
};

// ── 404 handler ───────────────────────────────────────────────────────────────
export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(StatusCodes.NOT_FOUND).json({
    success: false,
    message: `Route introuvable : ${req.method} ${req.path}`,
    code: 'NOT_FOUND',
  });
};