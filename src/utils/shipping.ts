/**
 * Módulo de identificação e cálculo automático de frete por estado (UF).
 * 
 * Regras da Tabela de Fretes Genoma Labs:
 * - São Paulo: SP = R$ 40,00
 * - Minas Gerais: MG = R$ 40,00
 * - Rio de Janeiro: RJ = R$ 40,00
 * - Espírito Santo: ES = R$ 40,00
 * - Centro-Oeste: DF e GO = R$ 40,00
 * - Sul: PR, SC e RS = R$ 40,00
 * - Mato Grosso: MT = R$ 70,00 (prevalece sobre Centro-Oeste)
 * - Mato Grosso do Sul: MS = R$ 70,00 (prevalece sobre Centro-Oeste)
 * - Nordeste: AL, BA, CE, MA, PB, PE, PI, RN e SE = R$ 70,00
 * - Norte: AC, AP, AM, PA, RO, RR e TO = R$ 70,00
 */

export interface ShippingCalculationResult {
  hasRate: boolean;
  stateCode?: string;
  stateName?: string;
  regionName?: string;
  priceNumber?: number;
  priceFormatted?: string;
  label?: string; // Ex: "Frete - São Paulo (SP)" ou "Frete - Piauí (PI)"
  message?: string;
}

// Mapa de nomes de estados e variantes normalizadas para a sigla (UF)
const STATE_NORM_MAP: Record<string, { code: string; name: string }> = {
  // SP
  'SP': { code: 'SP', name: 'São Paulo' },
  'SAO PAULO': { code: 'SP', name: 'São Paulo' },
  // Centro-Oeste (DF, GO)
  'DF': { code: 'DF', name: 'Distrito Federal' },
  'DISTRITO FEDERAL': { code: 'DF', name: 'Distrito Federal' },
  'BRASILIA': { code: 'DF', name: 'Distrito Federal' },
  'GO': { code: 'GO', name: 'Goiás' },
  'GOIAS': { code: 'GO', name: 'Goiás' },
  // Sul (PR, SC, RS)
  'PR': { code: 'PR', name: 'Paraná' },
  'PARANA': { code: 'PR', name: 'Paraná' },
  'SC': { code: 'SC', name: 'Santa Catarina' },
  'SANTA CATARINA': { code: 'SC', name: 'Santa Catarina' },
  'RS': { code: 'RS', name: 'Rio Grande do Sul' },
  'RIO GRANDE DO SUL': { code: 'RS', name: 'Rio Grande do Sul' },
  // MT
  'MT': { code: 'MT', name: 'Mato Grosso' },
  'MATO GROSSO': { code: 'MT', name: 'Mato Grosso' },
  // MS
  'MS': { code: 'MS', name: 'Mato Grosso do Sul' },
  'MATO GROSSO DO SUL': { code: 'MS', name: 'Mato Grosso do Sul' },
  // Nordeste (AL, BA, CE, MA, PB, PE, PI, RN, SE)
  'AL': { code: 'AL', name: 'Alagoas' },
  'ALAGOAS': { code: 'AL', name: 'Alagoas' },
  'BA': { code: 'BA', name: 'Bahia' },
  'BAHIA': { code: 'BA', name: 'Bahia' },
  'CE': { code: 'CE', name: 'Ceará' },
  'CEARA': { code: 'CE', name: 'Ceará' },
  'MA': { code: 'MA', name: 'Maranhão' },
  'MARANHAO': { code: 'MA', name: 'Maranhão' },
  'PB': { code: 'PB', name: 'Paraíba' },
  'PARAIBA': { code: 'PB', name: 'Paraíba' },
  'PE': { code: 'PE', name: 'Pernambuco' },
  'PERNAMBUCO': { code: 'PE', name: 'Pernambuco' },
  'PI': { code: 'PI', name: 'Piauí' },
  'PIAUI': { code: 'PI', name: 'Piauí' },
  'RN': { code: 'RN', name: 'Rio Grande do Norte' },
  'RIO GRANDE DO NORTE': { code: 'RN', name: 'Rio Grande do Norte' },
  'SE': { code: 'SE', name: 'Sergipe' },
  'SERGIPE': { code: 'SE', name: 'Sergipe' },
  // Norte (AC, AP, AM, PA, RO, RR, TO)
  'AC': { code: 'AC', name: 'Acre' },
  'ACRE': { code: 'AC', name: 'Acre' },
  'AP': { code: 'AP', name: 'Amapá' },
  'AMAPA': { code: 'AP', name: 'Amapá' },
  'AM': { code: 'AM', name: 'Amazonas' },
  'AMAZONAS': { code: 'AM', name: 'Amazonas' },
  'PA': { code: 'PA', name: 'Pará' },
  'PARA': { code: 'PA', name: 'Pará' },
  'RO': { code: 'RO', name: 'Rondônia' },
  'RONDONIA': { code: 'RO', name: 'Rondônia' },
  'RR': { code: 'RR', name: 'Roraima' },
  'RORAIMA': { code: 'RR', name: 'Roraima' },
  'TO': { code: 'TO', name: 'Tocantins' },
  'TOCANTINS': { code: 'TO', name: 'Tocantins' },
  // Outros estados do Sudeste (RJ, MG, ES) que não constam explicitamente na tabela
  'RJ': { code: 'RJ', name: 'Rio de Janeiro' },
  'RIO DE JANEIRO': { code: 'RJ', name: 'Rio de Janeiro' },
  'MG': { code: 'MG', name: 'Minas Gerais' },
  'MINAS GERAIS': { code: 'MG', name: 'Minas Gerais' },
  'ES': { code: 'ES', name: 'Espírito Santo' },
  'ESPIRITO SANTO': { code: 'ES', name: 'Espírito Santo' },
};

/**
 * Normaliza uma string de texto removendo acentos, caracteres especiais e espaços extras.
 */
function normalizeString(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .trim()
    .replace(/\s+/g, ' ');
}

/**
 * Normaliza e identifica a UF a partir de qualquer entrada (sigla, nome completo com/sem acento).
 */
export function identifyState(input: string): { code: string; name: string } | null {
  if (!input) return null;
  const clean = normalizeString(input);
  if (!clean) return null;

  // Busca direta no mapa
  if (STATE_NORM_MAP[clean]) {
    return STATE_NORM_MAP[clean];
  }

  // Tenta extrair sigla entre parênteses, hífen ou final
  const match = clean.match(/\b([A-Z]{2})\b/);
  if (match && STATE_NORM_MAP[match[1]]) {
    return STATE_NORM_MAP[match[1]];
  }

  return null;
}

/**
 * Calcula o frete de acordo com o estado (UF) fornecido.
 */
export function calculateShippingByState(stateInput: string): ShippingCalculationResult {
  const state = identifyState(stateInput);

  if (!state) {
    return {
      hasRate: false,
      message: 'Informe um estado (UF) válido para calcular o frete.',
    };
  }

  const { code, name } = state;

  // 1. Regra específica MT (R$ 70,00) - prevalece sobre Centro-Oeste
  if (code === 'MT') {
    return {
      hasRate: true,
      stateCode: code,
      stateName: name,
      regionName: 'Mato Grosso',
      priceNumber: 70,
      priceFormatted: 'R$ 70,00',
      label: `Frete - ${name} (${code})`,
    };
  }

  // 2. Regra específica MS (R$ 70,00) - prevalece sobre Centro-Oeste
  if (code === 'MS') {
    return {
      hasRate: true,
      stateCode: code,
      stateName: name,
      regionName: 'Mato Grosso do Sul',
      priceNumber: 70,
      priceFormatted: 'R$ 70,00',
      label: `Frete - ${name} (${code})`,
    };
  }

  // 3. Regra São Paulo (R$ 40,00)
  if (code === 'SP') {
    return {
      hasRate: true,
      stateCode: code,
      stateName: name,
      regionName: 'São Paulo',
      priceNumber: 40,
      priceFormatted: 'R$ 40,00',
      label: `Frete - ${name} (${code})`,
    };
  }

  // 4. Regra Minas Gerais (R$ 40,00)
  if (code === 'MG') {
    return {
      hasRate: true,
      stateCode: code,
      stateName: name,
      regionName: 'Minas Gerais',
      priceNumber: 40,
      priceFormatted: 'R$ 40,00',
      label: `Frete - ${name} (${code})`,
    };
  }

  // 5. Regra Rio de Janeiro (R$ 40,00)
  if (code === 'RJ') {
    return {
      hasRate: true,
      stateCode: code,
      stateName: name,
      regionName: 'Rio de Janeiro',
      priceNumber: 40,
      priceFormatted: 'R$ 40,00',
      label: `Frete - ${name} (${code})`,
    };
  }

  // 6. Regra Espírito Santo (R$ 40,00)
  if (code === 'ES') {
    return {
      hasRate: true,
      stateCode: code,
      stateName: name,
      regionName: 'Espírito Santo',
      priceNumber: 40,
      priceFormatted: 'R$ 40,00',
      label: `Frete - ${name} (${code})`,
    };
  }

  // 4. Regra Centro-Oeste (DF, GO = R$ 40,00)
  if (['DF', 'GO'].includes(code)) {
    return {
      hasRate: true,
      stateCode: code,
      stateName: name,
      regionName: 'Centro-Oeste',
      priceNumber: 40,
      priceFormatted: 'R$ 40,00',
      label: `Frete - ${name} (${code})`,
    };
  }

  // 5. Regra Sul (PR, SC, RS = R$ 40,00)
  if (['PR', 'SC', 'RS'].includes(code)) {
    return {
      hasRate: true,
      stateCode: code,
      stateName: name,
      regionName: 'Sul',
      priceNumber: 40,
      priceFormatted: 'R$ 40,00',
      label: `Frete - ${name} (${code})`,
    };
  }

  // 6. Regra Nordeste (AL, BA, CE, MA, PB, PE, PI, RN, SE = R$ 70,00)
  if (['AL', 'BA', 'CE', 'MA', 'PB', 'PE', 'PI', 'RN', 'SE'].includes(code)) {
    return {
      hasRate: true,
      stateCode: code,
      stateName: name,
      regionName: 'Nordeste',
      priceNumber: 70,
      priceFormatted: 'R$ 70,00',
      label: `Frete - ${name} (${code})`,
    };
  }

  // 7. Regra Norte (AC, AP, AM, PA, RO, RR, TO = R$ 70,00)
  if (['AC', 'AP', 'AM', 'PA', 'RO', 'RR', 'TO'].includes(code)) {
    return {
      hasRate: true,
      stateCode: code,
      stateName: name,
      regionName: 'Norte',
      priceNumber: 70,
      priceFormatted: 'R$ 70,00',
      label: `Frete - ${name} (${code})`,
    };
  }

  // Estados não contemplados explicitamente na tabela de fretes
  return {
    hasRate: false,
    stateCode: code,
    stateName: name,
    message: `Frete para ${name} (${code}) sob consulta com o vendedor.`,
  };
}
