import type { FalconConfig } from '../config';
import type { HttpTransport, QueryParams } from '../http';
import type { ApiResponse } from '../response';

export class Resource {
  constructor(
    protected readonly http: HttpTransport,
    protected readonly config: FalconConfig
  ) {}

  protected get(path: string, query?: QueryParams): Promise<ApiResponse> {
    return this.http.request('GET', path, this.config.token, query);
  }

  protected post(path: string, body?: Record<string, unknown>): Promise<ApiResponse> {
    return this.http.request('POST', path, this.config.token, undefined, body);
  }

  /** Só dígitos — para CPF, CEP, NCM, CNAE. */
  protected digits(value: string): string {
    return value.replace(/\D/g, '');
  }

  /** Maiúsculas e só [A-Z0-9] — para CNPJ (alfanumérico desde 2026) e placa. */
  protected document(value: string): string {
    return value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  }
}
