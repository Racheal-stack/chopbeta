import { ConfigService } from '@nestjs/config';
import { RedisService } from './redis.service';

describe('RedisService', () => {
  let service: RedisService;

  beforeEach(() => {
    const config = new ConfigService({
      REDIS_HOST: '127.0.0.1',
      REDIS_PORT: 6380,
    });

    service = new RedisService(config);
  });

  afterEach(() => {
    service.onApplicationShutdown();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should initialize the Redis client lazily', () => {
    expect(service.getClient()).toBeDefined();
    expect(service.getClient().status).toBe('wait');
  });
});
