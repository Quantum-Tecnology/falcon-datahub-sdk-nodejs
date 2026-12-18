import type { ApiResponse } from '../response';
import { Resource } from './base';

export class ValidateResource extends Resource {
  cpf(cpf: string): Promise<ApiResponse> {
    return this.get(`private/v1/validate/cpf/${this.digits(cpf)}`);
  }

  cnpj(cnpj: string): Promise<ApiResponse> {
    return this.get(`private/v1/validate/cnpj/${this.document(cnpj)}`);
  }

  pix(key: string): Promise<ApiResponse> {
    return this.get(`private/v1/validate/pix/${encodeURIComponent(key)}`);
  }

  generateCpf(): Promise<ApiResponse> {
    return this.get('private/v1/validate/generate/cpf');
  }

  generateCnpj(): Promise<ApiResponse> {
    return this.get('private/v1/validate/generate/cnpj');
  }
}
