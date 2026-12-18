const PAGE_KEYS = ['current_page', 'last_page', 'per_page', 'total', 'from', 'to'] as const;

export type PaginationMeta = Partial<Record<(typeof PAGE_KEYS)[number], number>>;

export class ApiResponse<T = any> {
  public readonly success: boolean;
  public readonly statusCode: number;
  public readonly message: string;
  public readonly data: T;
  public readonly errors: Record<string, unknown>;
  public readonly meta: PaginationMeta;

  constructor(params: {
    success: boolean;
    statusCode: number;
    message: string;
    data: T;
    errors?: Record<string, unknown>;
    meta?: PaginationMeta;
  }) {
    this.success = params.success;
    this.statusCode = params.statusCode;
    this.message = params.message;
    this.data = params.data;
    this.errors = params.errors ?? {};
    this.meta = params.meta ?? {};
  }

  static fromBody(body: unknown, statusCode: number): ApiResponse {
    const ok = statusCode >= 200 && statusCode < 300;

    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
      return new ApiResponse({
        success: ok,
        statusCode,
        message: ok ? 'OK' : 'Error',
        data: body,
      });
    }

    const record = body as Record<string, any>;
    const success = Boolean(record.success ?? ok);
    const message = String(record.message || (success ? 'OK' : 'Error'));
    let data: any = record.data !== undefined ? record.data : record;
    let errors: Record<string, unknown> = {};

    if (record.errors && typeof record.errors === 'object' && !Array.isArray(record.errors)) {
      errors = record.errors;
    } else if (record.errors !== undefined && record.errors !== null) {
      errors = { _: record.errors };
    }

    const meta: PaginationMeta = {};
    for (const key of PAGE_KEYS) {
      if (record[key] !== undefined) meta[key] = Number(record[key]);
    }

    if (record.pagination && typeof record.pagination === 'object') {
      for (const key of PAGE_KEYS) {
        if (record.pagination[key] !== undefined) meta[key] = Number(record.pagination[key]);
      }
    }

    if (data && typeof data === 'object' && !Array.isArray(data) && 'current_page' in data) {
      for (const key of PAGE_KEYS) {
        if (data[key] !== undefined) meta[key] = Number(data[key]);
      }
      if ('data' in data) {
        data = data.data;
      }
    }

    return new ApiResponse({ success, statusCode, message, data, errors, meta });
  }

  get<K = unknown>(key: string, defaultValue?: K): K | undefined {
    if (this.data && typeof this.data === 'object' && !Array.isArray(this.data)) {
      const val = (this.data as Record<string, unknown>)[key];
      return (val !== undefined ? val : defaultValue) as K | undefined;
    }
    return defaultValue;
  }
}
