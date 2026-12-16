import { StorageService } from '../../../../src/infrastructure/storage/storage.service';
import type { IStorageProvider } from '../../../../src/infrastructure/storage/storage.interface';

describe('StorageService.getAccessibleUrl', () => {
  it('signs S3 object URLs using the decoded object key', async () => {
    const getSignedReadUrl = jest.fn(async (key: string) => `https://signed.example/${key}`);
    const provider: IStorageProvider = {
      upload: async () => ({ url: '', key: '', provider: 'test' }),
      delete: async () => undefined,
      download: async () => Buffer.alloc(0),
      getSignedReadUrl,
    };
    const storage = new StorageService([provider]);

    const result = await storage.getAccessibleUrl(
      'https://avs-assets.s3.eu-north-1.amazonaws.com/symbols/test%20image.png',
    );

    expect(getSignedReadUrl).toHaveBeenCalledWith('symbols/test image.png');
    expect(result).toBe('https://signed.example/symbols/test image.png');
  });

  it('leaves non-S3 asset URLs unchanged', async () => {
    const getSignedReadUrl = jest.fn(async (key: string) => `https://signed.example/${key}`);
    const provider: IStorageProvider = {
      upload: async () => ({ url: '', key: '', provider: 'test' }),
      delete: async () => undefined,
      download: async () => Buffer.alloc(0),
      getSignedReadUrl,
    };
    const storage = new StorageService([provider]);
    const url = 'https://cdn.example.com/image.png';

    await expect(storage.getAccessibleUrl(url)).resolves.toBe(url);
    expect(getSignedReadUrl).not.toHaveBeenCalled();
  });
});
