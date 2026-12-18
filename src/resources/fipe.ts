import type { ApiResponse } from '../response';
import { Resource } from './base';

export class FipeResource extends Resource {
  brands(vehicleType: string): Promise<ApiResponse> {
    return this.get(`private/v1/fipe/${vehicleType}/brands`);
  }

  models(vehicleType: string, brandCode: string): Promise<ApiResponse> {
    return this.get(`private/v1/fipe/${vehicleType}/brands/${brandCode}/models`);
  }

  years(vehicleType: string, brandCode: string, modelCode: string): Promise<ApiResponse> {
    return this.get(
      `private/v1/fipe/${vehicleType}/brands/${brandCode}/models/${modelCode}/years`
    );
  }

  price(
    vehicleType: string,
    brandCode: string,
    modelCode: string,
    yearCode: string
  ): Promise<ApiResponse> {
    return this.get(
      `private/v1/fipe/${vehicleType}/brands/${brandCode}/models/${modelCode}/years/${yearCode}`
    );
  }
}
