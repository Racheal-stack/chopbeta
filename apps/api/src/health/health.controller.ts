import { Controller, Get } from '@nestjs/common';

import {
  HealthCheck,
  HealthCheckService,
  HealthIndicatorService,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';

import {
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { RedisService } from '../redis/redis.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly database: TypeOrmHealthIndicator,
    private readonly redis: RedisService,
    private readonly indicator: HealthIndicatorService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Application liveness check' })
  check() {
    return {
      status: 'ok',
      service: 'chopbeta-api',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }

  @Get('ready')
  @HealthCheck()
  @ApiOperation({ summary: 'Application readiness check' })
  readiness() {
    return this.health.check([
      () => this.database.pingCheck('postgres', {
        timeout: 3000,
      }),

      async () => {
        const check = this.indicator.check('redis');

        try {
          const response = await this.redis.ping();

          return response === 'PONG'
            ? check.up()
            : check.down();
        } catch {
          return check.down();
        }
      },
    ]);
  }
}