import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { I18nContext } from 'nestjs-i18n';
import { IResponse } from '../interfaces/response.interface';
import { MessageService } from 'src/config/message/message.service';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly msg: MessageService) {}

  async catch(exception: unknown, host: ArgumentsHost) {
    if (host.getType() !== 'http') return;

    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();
    if (res.headersSent) return;

    const lang = I18nContext.current()?.lang;

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const original =
      exception instanceof HttpException
        ? exception.getResponse()
        : (exception as any)?.message;

    const explicitKey = this.pickExplicitKey(original);
    const fallbackKey = this.pickKeyFromStatus(status);

    const explicitResource = this.pickExplicitResource(original);
    const resource: string | undefined =
      this.sanitize(explicitResource) ??
      this.sanitize(this.inferResourceFromUrl(req)) ??
      this.sanitize(this.inferResourceFromClass(host)) ??
      undefined;

    const { rawMessage, rawErrors } = this.normalizeOriginal(original);

    let message: string | undefined;

    if (status === HttpStatus.BAD_REQUEST) {
      if (Array.isArray(rawMessage) && rawMessage.length) {
        const translatedMessages: string[] = [];
        const resourceForValidation = resource ?? 'validation';

        for (const m of rawMessage) {
          const s = String(m ?? '');
          const parsed = this.splitKeyAndMeta(s);
          if (parsed) {
            const { key, meta } = parsed;
            try {
              const t = (await this.msg.common(key, resourceForValidation, {
                lang,
                ...(meta ? { args: meta } : {}),
              })) as string;
              translatedMessages.push(t || key);
              continue;
            } catch {}
            translatedMessages.push(key);
          } else {
            try {
              const t = (await this.msg.common(s, resourceForValidation, {
                lang,
              })) as string;
              translatedMessages.push(t || s);
            } catch {
              translatedMessages.push(s);
            }
          }
        }

        message = translatedMessages.join(' | ');
      } else if (typeof rawMessage === 'string' && rawMessage.trim()) {
        const parsed = this.splitKeyAndMeta(rawMessage);
        if (parsed) {
          const { key, meta } = parsed;
          try {
            message = (await this.msg.common(key, resource ?? 'validation', {
              lang,
              ...(meta ? { args: meta } : {}),
            })) as string;
          } catch {
            message = key;
          }
        } else {
          message = rawMessage;
        }
      }
    }

    if (!message && (explicitKey || fallbackKey)) {
      try {
        const keyForI18n = (explicitKey ?? fallbackKey) as string;
        message = (await this.msg.common(keyForI18n, resource, {
          lang,
        })) as string;
      } catch {}
    }

    if (!message) {
      message =
        typeof original === 'string'
          ? original
          : (original as any)?.message || 'Internal Server Error';
    }

    const payload: IResponse<null> = {
      success: false,
      message,
      errors: rawErrors ?? (Array.isArray(rawMessage) ? rawMessage : null),
      statusCode: status,
      timestamp: new Date().toISOString(),
    };

    res.status(status).json(payload);
  }

  private splitKeyAndMeta(input: string): { key: string; meta?: any } | null {
    const idx = input.indexOf('|');
    if (idx < 0) return null;
    const key = input.slice(0, idx).trim();
    const metaRaw = input.slice(idx + 1).trim();
    if (!key) return null;
    try {
      const meta = JSON.parse(metaRaw);
      return { key, meta };
    } catch {
      return { key };
    }
  }

  private pickKeyFromStatus(status: number): string {
    switch (status) {
      case HttpStatus.FORBIDDEN:
        return 'FORBIDDEN';
      case HttpStatus.UNAUTHORIZED:
        return 'UNAUTHORIZED';
      case HttpStatus.NOT_FOUND:
        return 'NOT_FOUND';
      case HttpStatus.BAD_REQUEST:
        return 'BAD_REQUEST';
      default:
        return 'SERVER_ERROR';
    }
  }

  private pickExplicitKey(original: unknown): string | undefined {
    if (!original || typeof original !== 'object') return undefined;
    const o = original as Record<string, any>;
    return (o.i18nKey as string) ?? (o.key as string);
  }

  private pickExplicitResource(original: unknown): string | undefined {
    if (!original || typeof original !== 'object') return undefined;
    const o = original as Record<string, any>;
    const val =
      (typeof o.resourceKey === 'string' && o.resourceKey) ||
      (typeof o.resource === 'string' && o.resource);
    return val ? this.camelize(val) : undefined;
  }

  private normalizeOriginal(original: unknown): {
    rawMessage?: string | string[];
    rawErrors?: any;
  } {
    if (typeof original === 'string') {
      return { rawMessage: original, rawErrors: null };
    }
    if (original && typeof original === 'object') {
      const o = original as Record<string, any>;
      return {
        rawMessage: o.message,
        rawErrors: o.error ?? o.errors ?? null,
      };
    }
    return { rawMessage: undefined, rawErrors: null };
  }

  private inferResourceFromUrl(req: Request): string | undefined {
    const segments = (req.path || '').split('/').filter(Boolean);
    const prefixes = new Set(['api', 'v1', 'v2']);
    while (segments.length && prefixes.has(segments[0])) segments.shift();
    const first = segments[0];
    if (!first) return undefined;
    return this.camelize(first);
  }

  private inferResourceFromClass(host: ArgumentsHost): string | undefined {
    try {
      const getClass = (host as any).getClass?.bind(host as any);
      const cls = typeof getClass === 'function' ? getClass() : undefined;
      const name: string | undefined = cls?.name;
      if (!name || !/Controller$/.test(name)) return undefined;
      return this.camelize(name.replace(/Controller$/, ''));
    } catch {
      return undefined;
    }
  }

  private sanitize(val?: string): string | undefined {
    if (!val) return undefined;
    const bad = new Set(['function', 'Function']);
    return bad.has(val) ? undefined : val;
  }

  private camelize(raw: string): string {
    return raw
      .replace(/[_-](\w)/g, (_, c) => c.toUpperCase())
      .replace(/^\w/, (c) => c.toLowerCase());
  }
}
