import type { ApiResponse } from '../response';
import { Resource } from './base';

export class UsageResource extends Resource {
  show(): Promise<ApiResponse> {
    return this.get('private/v1/usage');
  }
}
