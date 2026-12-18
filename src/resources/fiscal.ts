import type { QueryParams } from '../http';
import type { ApiResponse } from '../response';
import { Resource } from './base';

export interface ServiceCodesQuery {
  search?: string;
  item?: number;
  page?: number;
}

export interface MunicipalServiceCodesQuery {
  municipioIbge?: string;
  cTribNac?: string;
  search?: string;
  page?: number;
}

export class FiscalResource extends Resource {
  cfopList(filter?: string): Promise<ApiResponse> {
    return this.get('private/v1/fiscal/cfop', filter ? { filter } : undefined);
  }

  cfop(code: string): Promise<ApiResponse> {
    return this.get(`private/v1/fiscal/cfop/${code}`);
  }

  cstList(type: string): Promise<ApiResponse> {
    return this.get(`private/v1/fiscal/cst/${type}`);
  }

  cst(type: string, code: string): Promise<ApiResponse> {
    return this.get(`private/v1/fiscal/cst/${type}/${code}`);
  }

  serviceCodesList(params: ServiceCodesQuery = {}): Promise<ApiResponse> {
    const query: QueryParams = {};
    if (params.search) query.search = params.search;
    if (params.item !== undefined) query['filter[item]'] = params.item;
    if (params.page !== undefined) query.page = params.page;
    return this.get('private/v1/service-codes', Object.keys(query).length ? query : undefined);
  }

  serviceCode(codeId: number): Promise<ApiResponse> {
    return this.get(`private/v1/service-codes/${codeId}`);
  }

  municipalServiceCodesList(params: MunicipalServiceCodesQuery = {}): Promise<ApiResponse> {
    const query: QueryParams = {};
    if (params.municipioIbge) query['filter[municipio_ibge]'] = params.municipioIbge;
    if (params.cTribNac) query['filter[c_trib_nac]'] = params.cTribNac;
    if (params.search) query.search = params.search;
    if (params.page !== undefined) query.page = params.page;
    return this.get(
      'private/v1/municipal-service-codes',
      Object.keys(query).length ? query : undefined
    );
  }

  municipalServiceCode(codeId: number): Promise<ApiResponse> {
    return this.get(`private/v1/municipal-service-codes/${codeId}`);
  }
}
