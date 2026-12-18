# falcon-datahub-sdk (Node.js / TypeScript)

SDK Node.js/TypeScript oficial do **[Falcon DataHub](https://datahub.falcon-server.com.br)** — dados públicos do Brasil numa API só: placas de veículo, CNPJ, CEP, Tabela FIPE, ações/FIIs da B3, indicadores do Banco Central, market data cripto, códigos fiscais, localidades e validação de documentos.

- ⚡ **Zero dependências de runtime** — usa `fetch` nativo do Node.js 18+.
- 🧩 **TypeScript nativo** — tipagem completa (`.d.ts`) incluída.
- 🧯 **Erros tipados** — cota, rate limit, permissão e validação viram classes de erro próprias.
- 🔑 **Autenticação simples** — chave `fdx_` por parâmetro ou variável de ambiente (`DATAHUB_TOKEN`).

---

## Requisitos

- **Node.js >= 18**

## Instalação

```bash
npm install falcon-datahub-sdk
```

---

## Configuração

```ts
import { FalconDataHub } from 'falcon-datahub-sdk';

const dh = new FalconDataHub({ token: 'fdx_sua_chave' });
// ou usando DATAHUB_TOKEN no ambiente:
// const dh = new FalconDataHub();
```

---

## Uso por Recurso

```ts
// Veículos (placa Mercosul ou antiga)
const carro = await dh.vehicle.search('ABC1D23');
const imgUrl = dh.vehicle.imageUrl('ABC1D23');

// CNPJ (inclusive alfanumérico 2026), CEP, CNAE, NCM, IP e Ações
const empresa = await dh.cnpj.search('11.222.333/0001-44');
const cep = await dh.cep.search('01001-000');
const cnae = await dh.cnae.search('6201-5/01');
const ncm = await dh.ncm.search('8517.12.31');
const geo = await dh.ip.search('8.8.8.8', 1);
const petr4 = await dh.action.search('PETR4');

// Market Data / Candles (Cripto)
const candles = await dh.marketData.candles('BTC/USDT', '1h', '2026-07-01', '2026-07-10');
const dump = await dh.marketData.dump('BTC/USDT', '5m');
const pairs = await dh.marketData.pairs();

// Tabela FIPE
const brands = await dh.fipe.brands('cars');
const price = await dh.fipe.price('cars', '59', '5940', '2024-1');

// Banco Central (BCB)
const selic = await dh.bcb.selic();
const ipca2025 = await dh.bcb.ipca(2025);
const cambio = await dh.bcb.currency('USD', 'BRL');

// Localidades (IBGE)
const states = await dh.states.list();
const cities = await dh.cities.list(35);

// Fiscal (CFOP, CST, NFS-e Nacional e Municipal)
const cfop = await dh.fiscal.cfop('5102');
const servicos = await dh.fiscal.serviceCodesList({ search: 'software', item: 1, page: 1 });
const mun = await dh.fiscal.municipalServiceCodesList({ municipioIbge: '3501608', cTribNac: '080201' });

// Brasil & Validação & Consumo
const ddd = await dh.brasil.ddd('11');
const feriados = await dh.brasil.holidays(2026);
const pix = await dh.validate.pix('email@exemplo.com');
const uso = await dh.usage.show();
```

---

## Tratamento de Erros

```ts
import {
  FalconDataHub,
  QuotaExceededError,
  RateLimitError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from 'falcon-datahub-sdk';

try {
  const r = await dh.vehicle.search('ABC1D23');
} catch (err) {
  if (err instanceof QuotaExceededError && err.isVehicleDailyQuota) {
    console.log('Cota diária de placa nova esgotada; renova em:', err.resetsAt);
  } else if (err instanceof RateLimitError) {
    console.log('Limite por hora atingido; aguarde (s):', err.retryAfter);
  } else if (err instanceof ForbiddenError) {
    console.log('Falta permissão na chave fdx_:', err.ability);
  } else if (err instanceof ValidationError) {
    console.log('Parâmetros inválidos:', err.errors);
  } else if (err instanceof NotFoundError) {
    console.log('Não encontrado');
  }
}
```

---

## Licença

[MIT](LICENSE)
