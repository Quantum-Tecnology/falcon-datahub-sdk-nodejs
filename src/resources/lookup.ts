import type { ApiResponse } from '../response';
import { Resource } from './base';

export class VehicleResource extends Resource {
  search(placa: string): Promise<ApiResponse> {
    return this.get(`private/v1/vehicles/${this.document(placa)}/search`);
  }

  imageUrl(placa: string): string {
    return `${this.config.baseUrl}/private/v1/vehicles/${this.document(placa)}/image`;
  }
}

export class CnpjResource extends Resource {
  search(cnpj: string): Promise<ApiResponse> {
    return this.get(`private/v1/cnpj/${this.document(cnpj)}/search`);
  }
}

export class CepResource extends Resource {
  search(cep: string): Promise<ApiResponse> {
    return this.get(`private/v1/cep/${this.digits(cep)}/search`);
  }
}

export class CnaeResource extends Resource {
  search(cnae: string): Promise<ApiResponse> {
    return this.get(`private/v1/cnae/${this.digits(cnae)}/search`);
  }
}

export class NcmResource extends Resource {
  search(ncm: string): Promise<ApiResponse> {
    return this.get(`private/v1/ncm/${this.digits(ncm)}/search`);
  }
}

export class IpResource extends Resource {
  search(ip: string, databaseId?: number): Promise<ApiResponse> {
    let path = `private/v1/ip/${ip}/search`;
    if (databaseId !== undefined) {
      path += `/database-id/${databaseId}`;
    }
    return this.get(path);
  }
}

export class ActionResource extends Resource {
  search(action: string): Promise<ApiResponse> {
    return this.get(`private/v1/action/${encodeURIComponent(action.toUpperCase())}/search`);
  }
}
