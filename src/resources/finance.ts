import type { ApiResponse } from '../response';
import { Resource } from './base';

export class BcbResource extends Resource {
  selic(): Promise<ApiResponse> {
    return this.get('private/v1/bcb/selic');
  }

  cdi(): Promise<ApiResponse> {
    return this.get('private/v1/bcb/cdi');
  }

  ipca(year?: number): Promise<ApiResponse> {
    let path = 'private/v1/bcb/ipca';
    if (year !== undefined) {
      path += `/${year}`;
    }
    return this.get(path);
  }

  currency(from: string, to: string): Promise<ApiResponse> {
    return this.get(`private/v1/bcb/currency/${from.toUpperCase()}/${to.toUpperCase()}`);
  }
}

export class MarketDataResource extends Resource {
  candles(pair: string, timeframe = '1h', from?: string, to?: string): Promise<ApiResponse> {
    return this.get(`private/v1/market-data/${this.pair(pair)}/candles`, {
      timeframe,
      from,
      to,
    });
  }

  dump(pair: string, timeframe = '1h', from?: string, to?: string): Promise<ApiResponse> {
    return this.get(`private/v1/market-data/${this.pair(pair)}/dump`, {
      timeframe,
      from,
      to,
    });
  }

  pairs(): Promise<ApiResponse> {
    return this.get('private/v1/market-data/pairs');
  }

  private pair(pair: string): string {
    return pair.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  }
}
