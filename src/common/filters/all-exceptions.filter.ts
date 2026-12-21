import { ArgumentsHost, ExceptionFilter, HttpException, HttpStatus, Logger } from "@nestjs/common";
import { Error as MongooseError } from 'mongoose';
import { Response } from 'express'

type ErrorInfo = {status: number; message: string | string[]};

export class AllExceptionsFilter implements ExceptionFilter{
    private readonly logger = new Logger(AllExceptionsFilter.name);

    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        const {status, message} = this.resolve(exception);

        if(status >= 500) {
            this.logger.error(
                exception instanceof Error ? exception.stack : String(exception),
            );
        }

        response.status(status).json({
            statusCode: status,
            message,
            path: request.url,
            timestamp: new Date().toISOString(),
        });
    }

    private resolve(exception: unknown): ErrorInfo {
        if(exception instanceof HttpException){
            const body = exception.getResponse();
            const message = typeof body === 'string' ? body: ((body as { message?: string | string[] }).message ??
            exception.message);
            return {status: exception.getStatus(), message};

        }

        if(exception instanceof MongooseError.CastError){
            return {
                status: HttpStatus.BAD_REQUEST,
                message: `valor inválido para o campo ${exception.path}`,
            }
        }

        if(exception instanceof MongooseError.ValidationError){
            return {
                status: HttpStatus.BAD_REQUEST,
                message: Object.values(exception.errors).map((e) => e.message),
            }
        }

        if(this.isDuplicateKeyError(exception)){
            const fields = Object.keys(exception.keyValue ?? {}).join(', ');
            return {
                status: HttpStatus.CONFLICT,
                message: `já existe um registro com esse valor de ${fields}`
            }
        }

        return {
            status: HttpStatus.INTERNAL_SERVER_ERROR,
            message: 'erro interno do servidor',
        }
    }

    private isDuplicateKeyError(
    exception: unknown,
  ): exception is { code: number; keyValue?: Record<string, unknown> } {
    return (
      typeof exception === 'object' &&
      exception !== null &&
      'code' in exception &&
      exception.code === 11000
    );
  }
}