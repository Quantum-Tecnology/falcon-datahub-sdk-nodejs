import {
  AuthError,
  ForbiddenError,
  NotFoundError,
  QuotaExceededError,
  RateLimitError,
  ServerError,
  TimeoutError,
  ValidationError,
} from './exceptions';
import { ApiResponse } from './response';

const DEFAULT_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) falcon-datahub-sdk-nodejs';

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

export interface HttpTransport {
  request(
    method: string,
    path: string,
    token: string,
    query?: QueryParams,
    body?: Record<string, unknown>
  ): Promise<ApiResponse>;
}

export class HttpClient implements HttpTransport {
  public readonly baseUrl: string;
  public readonly timeoutMs: number;
  public readonly userAgent: string;

  constructor(baseUrl: string, timeoutMs = 15_000, userAgent?: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.timeoutMs = timeoutMs;
    this.userAgent = userAgent || DEFAULT_UA;
  }

  async request(
    method: string,
    path: string,
    token: string,
    query?: QueryParams,
    body?: Record<string, unknown>
  ): Promise<ApiResponse> {
    let url = `${this.baseUrl}/${path.replace(/^\/+/, '')}`;
    if (query) {
      const search = new URLSearchParams();
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined && v !== null) search.append(k, String(v));
      }
      const qs = search.toString();
      if (qs) url += `?${qs}`;
    }

    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
      'User-Agent': this.userAgent,
    };

    const init: RequestInit = {
      method: method.toUpperCase(),
      headers,
      signal: AbortSignal.timeout(this.timeoutMs),
    };

    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(body);
    }

    let resp: Response;
    try {
      resp = await fetch(url, init);
    } catch (err: any) {
      if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
        throw new TimeoutError(`Tempo esgotado após ${this.timeoutMs}ms`);
      }
      throw new ServerError(`Falha de conexão: ${err?.message ?? String(err)}`);
    }

    const raw = await resp.text();
    const parsed = this.parse(raw);
    const api = ApiResponse.fromBody(parsed, resp.status);

    if (resp.status >= 200 && resp.status < 300) {
      return api;
    }

    return this.raiseForStatus(
      resp.status,
      parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, any>)
        : {},
      api,
      resp.headers
    );
  }

  private parse(raw: string): unknown {
    if (!raw) return {};
    try {
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }

  private raiseForStatus(
    status: number,
    body: Record<string, any>,
    api: ApiResponse,
    headers: Headers
  ): ApiResponse {
    const msg = api.message;
    if (status === 401) throw new AuthError(msg, status, api);
    if (status === 403) {
      throw new ForbiddenError(msg, body.ability ? String(body.ability) : null, status, api);
    }
    if (status === 404) throw new NotFoundError(msg, status, api);
    if (status === 422) throw new ValidationError(msg, api.errors, status, api);
    if (status === 402) {
      const err = body.error ?? {};
      const reason = body.code ?? err.type ?? null;
      const resetsAt = body.data?.resets_at ?? null;
      throw new QuotaExceededError(
        String(err.message ?? msg),
        reason ? String(reason) : null,
        resetsAt ? String(resetsAt) : null,
        status,
        api
      );
    }
    if (status === 429) {
      const rawRetry = body.retry_after ?? headers.get('retry-after');
      const retry = rawRetry !== undefined && rawRetry !== null ? Number(rawRetry) : NaN;
      throw new RateLimitError(msg, Number.isFinite(retry) ? Math.trunc(retry) : null, status, api);
    }
    if (status >= 500) throw new ServerError(msg, status, api);
    return api;
  }
}
