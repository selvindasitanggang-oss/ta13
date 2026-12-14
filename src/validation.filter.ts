import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import { Response } from 'express';
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    if (exception instanceof HttpException) {
      const status = exception.getStatus(); const body = exception.getResponse();
      if (status >= 500) console.error('API server exception:', exception);
      if (status === 400 && typeof body === 'object' && body && 'message' in body && Array.isArray((body as any).message)) {
        const messages = (body as any).message as string[];
        return res.status(422).json({ message: 'Data yang diberikan tidak valid.', errors: messages.reduce((out: Record<string, string[]>, item) => { const [field, ...rest] = item.split(' '); (out[field] ??= []).push(rest.join(' ')); return out; }, {}) });
      }
      return res.status(status).json(typeof body === 'string' ? { message: body } : body);
    }
    // Keep the public response generic while retaining the cause in the Nest terminal.
    console.error('Unhandled API error:', exception);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
