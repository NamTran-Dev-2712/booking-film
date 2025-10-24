import { Injectable } from '@nestjs/common';
import { I18nService, I18nContext } from 'nestjs-i18n';

@Injectable()
export class MessageService {
  constructor(private readonly i18n: I18nService) {}

  private async resourceName(
    resourceKey: string,
    opts?: { count?: number; lang?: string },
  ): Promise<string> {
    const lang = opts?.lang ?? I18nContext.current()?.lang;
    const plural = !!(opts?.count && opts.count > 1);
    const key = `resources.${resourceKey}.${plural ? 'plural' : 'singular'}`;
    const text = this.i18n.t(key, {
      lang,
      defaultValue: resourceKey,
    }) as unknown as string;
    return text;
  }

  async common(
    key: string,
    resourceKey?: string,
    opts?: { count?: number; lang?: string; args?: Record<string, any> },
  ): Promise<string> {
    const lang = opts?.lang ?? I18nContext.current()?.lang;

    const resName = resourceKey
      ? await this.resourceName(resourceKey, { count: opts?.count, lang })
      : undefined;

    const mergedArgs = {
      resource: resName ?? resourceKey,
      ...(opts?.args ?? {}),
    };

    const effectiveKey = key.includes('.') ? key : `common.${key}`;

    let out = this.i18n.t(effectiveKey, {
      lang,
      args: mergedArgs,
      defaultValue: effectiveKey,
    }) as unknown as string;

    if (
      typeof out === 'string' &&
      (out.includes('{{resource}}') || out.includes('{resource}'))
    ) {
      out = this.i18n.t(effectiveKey, {
        lang,
        args: mergedArgs,
        defaultValue: effectiveKey,
      }) as unknown as string;
    }

    if (
      typeof out === 'string' &&
      (out.includes('{{resource}}') || out.includes('{resource}'))
    ) {
      const value = mergedArgs.resource ?? 'resource';
      out = out
        .replace(/{{\s*resource\s*}}/g, String(value))
        .replace(/{\s*resource\s*}/g, String(value));
    }

    return typeof out === 'string' ? out : String(out);
  }
}
