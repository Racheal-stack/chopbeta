import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();

    const statusCode =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    let message: string | string[] = 'Internal server error';

    if (exception instanceof HttpException && statusCode < 500) {
      const errorResponse = exception.getResponse();

      if (typeof errorResponse === 'string') {
        message = errorResponse;
      } else if ('message' in errorResponse) {
        const errorMessage = errorResponse.message;

        if (typeof errorMessage === 'string') {
          message = errorMessage;
        } else if (Array.isArray(errorMessage)) {
          message = errorMessage.filter(
            (item): item is string => typeof item === 'string',
          );
        }
      }
    }

    const requestId = response.getHeader('x-request-id');

    if (statusCode >= 500) {
      this.logger.error({
        requestId,
        statusCode,
        errorType:
          exception instanceof Error
            ? exception.name
            : 'UnknownError',
      });
    }

    response.status(statusCode).json({
      success: false,
      statusCode,
      message,
      path: request.path,
      requestId,
      timestamp: new Date().toISOString(),
    });
  }
}