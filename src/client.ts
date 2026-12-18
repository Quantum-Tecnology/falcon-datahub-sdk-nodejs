import { FalconConfig, type FalconConfigOptions } from './config';
import { HttpClient, type HttpTransport } from './http';
import {
  ActionResource,
  BcbResource,
  BrasilResource,
  CepResource,
  CityResource,
  CnaeResource,
  CnpjResource,
  FipeResource,
  FiscalResource,
  IpResource,
  MarketDataResource,
  NcmResource,
  StateResource,
  UsageResource,
  ValidateResource,
  VehicleResource,
} from './resources';

export class FalconDataHub {
  private readonly config: FalconConfig;
  private http: HttpTransport;

  public readonly vehicle: VehicleResource;
  public readonly cnpj: CnpjResource;
  public readonly cep: CepResource;
  public readonly cnae: CnaeResource;
  public readonly ncm: NcmResource;
  public readonly ip: IpResource;
  public readonly action: ActionResource;
  public readonly bcb: BcbResource;
  public readonly marketData: MarketDataResource;
  public readonly fipe: FipeResource;
  public readonly states: StateResource;
  public readonly cities: CityResource;
  public readonly fiscal: FiscalResource;
  public readonly brasil: BrasilResource;
  public readonly validate: ValidateResource;
  public readonly usage: UsageResource;

  constructor(options: (FalconConfigOptions & { config?: FalconConfig }) | string = {}) {
    if (typeof options === 'string') {
      this.config = FalconConfig.fromEnv({ token: options });
    } else {
      this.config = options.config ?? FalconConfig.fromEnv(options);
    }

    this.http = new HttpClient(this.config.baseUrl, this.config.timeoutMs, this.config.userAgent);

    const transport: HttpTransport = {
      request: (method, path, token, query, body) =>
        this.http.request(method, path, token, query, body),
    };

    this.vehicle = new VehicleResource(transport, this.config);
    this.cnpj = new CnpjResource(transport, this.config);
    this.cep = new CepResource(transport, this.config);
    this.cnae = new CnaeResource(transport, this.config);
    this.ncm = new NcmResource(transport, this.config);
    this.ip = new IpResource(transport, this.config);
    this.action = new ActionResource(transport, this.config);
    this.bcb = new BcbResource(transport, this.config);
    this.marketData = new MarketDataResource(transport, this.config);
    this.fipe = new FipeResource(transport, this.config);
    this.states = new StateResource(transport, this.config);
    this.cities = new CityResource(transport, this.config);
    this.fiscal = new FiscalResource(transport, this.config);
    this.brasil = new BrasilResource(transport, this.config);
    this.validate = new ValidateResource(transport, this.config);
    this.usage = new UsageResource(transport, this.config);
  }
}
