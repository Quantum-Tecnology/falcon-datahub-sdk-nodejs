import type { ApiResponse } from '../response';
import { Resource } from './base';

export class BrasilResource extends Resource {
  ddd(ddd: string): Promise<ApiResponse> {
    return this.get(`private/v1/brasil/ddd/${this.digits(ddd)}`);
  }

  banks(): Promise<ApiResponse> {
    return this.get('private/v1/brasil/banks');
  }

  bank(code: string): Promise<ApiResponse> {
    return this.get(`private/v1/brasil/banks/${code}`);
  }

  holidays(year: number): Promise<ApiResponse> {
    return this.get(`private/v1/brasil/holidays/${year}`);
  }
}
