/** Endpoint de produção da API do DataHub (não usar datahub.falcon-server.com.br, que é só o site). */
export const DEFAULT_BASE_URL = 'https://beta.falcon-server.com.br:8443/data-hub';

export interface FalconConfigOptions {
  token?: string;
  baseUrl?: string;
  timeoutMs?: number;
  userAgent?: string;
}

export class FalconConfig {
  public readonly token: string;
  public readonly baseUrl: string;
  public readonly timeoutMs: number;
  public readonly userAgent?: string;

  constructor(options: FalconConfigOptions & { token: string }) {
    this.token = options.token;
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '');
    this.timeoutMs = options.timeoutMs ?? 15_000;
    this.userAgent = options.userAgent;
  }

  /**
   * Lê o token do argumento ou de `DATAHUB_TOKEN`, e a base de `DATAHUB_BASE_URL`
   * ou do padrão de produção.
   */
  static fromEnv(options: FalconConfigOptions = {}): FalconConfig {
    const token = options.token ?? process.env.DATAHUB_TOKEN ?? '';
    if (!token) {
      throw new Error(
        'Token não informado. Passe token ou defina DATAHUB_TOKEN. ' +
          'Crie uma chave de API (fdx_...) no painel do DataHub.'
      );
    }

    return new FalconConfig({
      token,
      baseUrl: options.baseUrl ?? process.env.DATAHUB_BASE_URL ?? DEFAULT_BASE_URL,
      timeoutMs: options.timeoutMs ?? 15_000,
      userAgent: options.userAgent,
    });
  }
}
