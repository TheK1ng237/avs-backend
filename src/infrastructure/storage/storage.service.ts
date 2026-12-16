import { IStorageProvider, UploadResult } from './storage.interface';
import { logger } from '@/shared/utils/logger';
import { extractStorageKeyFromUrl } from './storageUrl';

export class StorageService {
  constructor(private providers: IStorageProvider[]) {}

  async getAccessibleUrl(url: string): Promise<string> {
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url);
    } catch {
      return url;
    }

    if (!parsedUrl.hostname.includes('.s3.')) return url;

    const key = extractStorageKeyFromUrl(url);
    if (!key) {
      throw new Error('Unable to extract the S3 object key from its URL.');
    }

    const signer = this.providers.find((provider) => provider.getSignedReadUrl);
    if (!signer?.getSignedReadUrl) {
      throw new Error('No configured storage provider can sign S3 read URLs.');
    }

    return signer.getSignedReadUrl(key);
  }

  async upload(file: Express.Multer.File, folder?: string): Promise<UploadResult> {
    logger.info(`[StorageService] Upload started - File: ${file.originalname}, Folder: ${folder || 'root'}, Size: ${file.size} bytes`);
    let lastError: any;

    for (const provider of this.providers) {
      try {
        logger.info(`[StorageService] Trying provider: ${provider.constructor.name}`);
        const result = await provider.upload(file, folder);
        logger.info(`[StorageService] Upload SUCCESS via ${provider.constructor.name} - URL: ${result.url}`);
        return result;
      } catch (err) {
        lastError = err;
        logger.error(`[StorageService] Provider failed: ${provider.constructor.name} - ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    if (this.providers.length === 0) {
      throw new Error(
        'No storage provider is configured. Set STORAGE_PROVIDER and its required credentials.',
      );
    }

    throw new Error(
      `All storage providers failed: ${lastError instanceof Error ? lastError.message : String(lastError)}`,
    );
  }

  async delete(key: string): Promise<void> {
    for (const provider of this.providers) {
      try {
        await provider.delete(key);
        return;
      } catch (err) {
        console.warn(`[Storage delete failed]:`, provider.constructor.name);
      }
    }
  }

  async download(key: string): Promise<Buffer> {
    let lastError: any;

    for (const provider of this.providers) {
      try {
        logger.info(`[StorageService] Trying provider for download: ${provider.constructor.name}`);
        const result = await provider.download(key);
        logger.info(`[StorageService] Download SUCCESS via ${provider.constructor.name}`);
        return result;
      } catch (err) {
        lastError = err;
        logger.error(`[StorageService] Provider download failed: ${provider.constructor.name} - ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    if (this.providers.length === 0) {
      throw new Error(
        'No storage provider is configured. Set STORAGE_PROVIDER and its required credentials.',
      );
    }

    throw new Error(
      `All storage providers failed for download: ${lastError instanceof Error ? lastError.message : String(lastError)}`,
    );
  }
}