import type { ApiResponse } from '../response';
import { Resource } from './base';

export class StateResource extends Resource {
  list(): Promise<ApiResponse> {
    return this.get('private/v1/states');
  }

  show(stateId: number): Promise<ApiResponse> {
    return this.get(`private/v1/states/${stateId}`);
  }
}

export class CityResource extends Resource {
  list(stateId?: number): Promise<ApiResponse> {
    return this.get('private/v1/cities', stateId !== undefined ? { state_id: stateId } : undefined);
  }

  show(cityId: number): Promise<ApiResponse> {
    return this.get(`private/v1/cities/${cityId}`);
  }
}
