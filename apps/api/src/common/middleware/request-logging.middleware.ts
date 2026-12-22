import { Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type {
  Request,
  Response,
  NextFunction,
} from 'express';

const logger = new Logger('HTTP');

export function requestLoggingMiddleware(
  request: Request,
  response: Response,
  next: NextFunction,
): void {
  const requestId = randomUUID();
  const startTime = performance.now();

  response.setHeader('x-request-id', requestId);

  response.on('finish', () => {
    logger.log({
      requestId,
      method: request.method,
      statusCode: response.statusCode,
      durationMs: Math.round(
        performance.now() - startTime,
      ),
    });
  });

  next();
}