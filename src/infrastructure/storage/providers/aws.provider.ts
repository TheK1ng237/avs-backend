import { GetObjectCommand, S3 } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { IStorageProvider } from '../storage.interface';
import { v4 as uuid } from 'uuid';
import { getEnvironment } from '@/config/env';

export class AwsProvider implements IStorageProvider {
  private readonly s3: S3;
  private readonly bucket: string;
  private readonly env = getEnvironment();

  constructor() {
    const { AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_BUCKET } = this.env;
    if (!AWS_REGION || !AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY || !AWS_BUCKET) {
      throw new Error('AWS Storage requires AWS_REGION, AWS_BUCKET, AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY.');
    }

    this.s3 = new S3({
      region: AWS_REGION,
      credentials: {
        accessKeyId: AWS_ACCESS_KEY_ID,
        secretAccessKey: AWS_SECRET_ACCESS_KEY,
      },
    });
    this.bucket = AWS_BUCKET;
  }

  async upload(file: Express.Multer.File) {
    const key = `${uuid()}-${file.originalname}`;

    await this.s3.putObject({
      Bucket: this.bucket,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
    });

    const url = `https://${this.bucket}.s3.${this.env.AWS_REGION}.amazonaws.com/${key}`;

    return {
      url,
      key,
      provider: 'aws',
    };
  }

  async delete(key: string) {
    await this.s3.deleteObject({
      Bucket: this.bucket,
      Key: key,
    });
  }

  async download(key: string): Promise<Buffer> {
    const response = await this.s3.getObject({
      Bucket: this.bucket,
      Key: key,
    });
    
    if (!response.Body) {
      throw new Error('No data returned from S3');
    }

    // Convert the stream to Buffer
    const chunks: Uint8Array[] = [];
    const stream = response.Body as any;
    
    for await (const chunk of stream) {
      chunks.push(chunk);
    }

    return Buffer.concat(chunks);
  }

  async getSignedReadUrl(key: string): Promise<string> {
    return getSignedUrl(
      this.s3,
      new GetObjectCommand({ Bucket: this.bucket, Key: key }),
      { expiresIn: 3600 },
    );
  }
}