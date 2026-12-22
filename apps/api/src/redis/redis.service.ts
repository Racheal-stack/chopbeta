import {
  Injectable,
  Logger,
  OnModuleInit,
  OnApplicationShutdown,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';

@Injectable()
export class RedisService
  implements OnModuleInit, OnApplicationShutdown
{
  private readonly logger = new Logger(RedisService.name);
  private readonly client: Redis;

  constructor(private readonly config: ConfigService) {
    this.client = new Redis({
      host: this.config.getOrThrow<string>('REDIS_HOST'),
      port: this.config.getOrThrow<number>('REDIS_PORT'),

      lazyConnect: true,
      connectTimeout: 5000,
      commandTimeout: 3000,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,

      retryStrategy: (times) =>
        Math.min(times * 200, 5000),
    });

    this.client.on('error', () => {
      this.logger.warn('Redis connection error');
    });

    this.client.on('reconnecting', () => {
      this.logger.warn('Reconnecting to Redis');
    });
  }

  async onModuleInit(): Promise<void> {
    await this.client.connect();
    await this.client.ping();

    this.logger.log('Redis connected successfully');
  }

  getClient(): Redis {
    return this.client;
  }

  async ping(): Promise<string> {
    return this.client.ping();
  }

  onApplicationShutdown(): void {
    this.client.disconnect();

    this.logger.log('Redis connection closed');
  }
}