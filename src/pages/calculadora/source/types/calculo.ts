export type DespesaVariavelRequest = {
  valor: number;
  reducao: number;
};

export type DespesasCompostasRequest = {
  creditos_fixos: number[];
  despesas_variaveis: DespesaVariavelRequest[];
};

export type CreditoFixoDetalhadoRequest = {
  valor: number;
  credito: number;
};

export type DespesasCompostasDetalhadasRequest = {
  creditos_fixos: CreditoFixoDetalhadoRequest[];
  despesas_variaveis: DespesaVariavelRequest[];
};

export type SimplesNacionalRequest = {
  faturamento: number;
  rbt12: number;
  despesas: number;
  despesas_compostas?: DespesasCompostasRequest;
  anexo: string;
  aliquota_cbs: number;
  /** Redução do próprio CBS (independente das despesas) */
  reducao: number;
};

export type CalculoFormState = {
  faturamento: string;
  rbt12: string;
  despesas: string;
  anexo: string;
  reducao: string;
  aliquotaCBS: string;
  faturamentoTrimestral: string; 
  PresuncaoIRPJ: string;
  PresuncaoCSLL: string;
  compras: string;
};

export type ReportFormState = {
  nomeEmpresario: string;
  nomeEmpresa: string;
  data: string;
  local: string;
  nomeAssinante: string;
  funcaoAssinante: string;
};

export type Tributo = {
  nome: string;
  aliquota: number;
  valor: number;
};

export type ApuracaoCbs = {
  base_de_calculo: number;
  aliquota: number;
  valor_credito: number;
  valor_debito: number;
  valor_final: number;
};

export type CargaTributariaAnual = {
  ano: number;
  percentual: number;
  valor: number;
};

export type ValoresFinais = {
  total_sem_pis_cofins: { percentual: number; valor: number };
  total_com_pis_cofins: { percentual: number; valor: number };
  total_debitos: number;
  carga_tributaria_final: CargaTributariaAnual[];
};

export type AvisoCalculo = {
  valor: 1 | 2 | 3;
  observacao: string;
};

export type SimplesNacionalResponse = {
  entradas: {
    faturamento: number;
    rbt12: number;
    despesas: number;
    anexo: string;
  };
  calculos: {
    tributos: Tributo[];
    apuracao_cbs: ApuracaoCbs;
    valores_finais: ValoresFinais;
  };
  avisos: AvisoCalculo[];
};

// Backward-compatibility aliases (prefer SimplesNacional* names in new code)
export type CalculoRequest = SimplesNacionalRequest;
export type CalculoResponse = SimplesNacionalResponse;

export type GerarRelatorioRequest = {
  nome_empresario: string;
  nome_empresa: string;
  carga_tributaria_final_2026: number;
  carga_tributaria_final_2027: number;
  data: string;
  local: string;
  nome_assinante: string;
  funcao_assinante: string;
};

export type GerarRelatorioResponse = {
  blob: Blob;
  fileName: string;
};

export type DespesaVariavel = {
  id: number;
  valor: string;
  reducaoFornecedor: string;
};

export type CreditoFixo = {
  id: number;
  valor: string;
  credito?: string;
};

export type PresuncaoIRPJItem = {
  id: number;
  valor: string;
  reducao: "0.016" | "0.08"| "0.16" | "0.32";
};

export type PresuncaoCSLLItem = {
  id: number;
  valor: string;
  reducao: "0.12" | "0.32";
};

// Lucro Presumido

export type LucroPresumidoRequest = {
  faturamento: number;
  despesas: number;
  presuncao_irpj: number;
  presuncao_csll: number;
  reducao: number;
  aliquota_cbs: number;
  presuncao_avancada_irpj?: { valor: number; aliquota: number }[];
  presuncao_avancada_csll?: { valor: number; aliquota: number }[];
  faturamento_avancado?: { valor: number; reducao: number }[];
  despesas_compostas?: DespesasCompostasRequest;
};

export type ApuracaoCbsLP = {
  cbs_debito: number;
  cbs_credito: number;
  cbs_final: number;
};

export type ValoresFinaisLP = {
  total_sem_pis_cofins: { percentual: number; valor: number };
  total_com_pis_cofins: { percentual: number; valor: number };
  pis_mais_cofins: number;
  carga_tributaria_final: CargaTributariaAnual[];
};

export type LucroPresumidoResponse = {
  entradas: {
    faturamento: number;
    despesas: number;
    presuncao_irpj: number;
    presuncao_csll: number;
    reducao: number;
    aliquota_cbs: number;
  };
  calculos: {
    tributos: Tributo[];
    apuracao_cbs: ApuracaoCbsLP;
    valores_finais: ValoresFinaisLP;
  };
  avisos: AvisoCalculo[];
};

// Lucro Real

export type LucroRealRequest = {
  faturamento: number;
  despesas: number;
  compras: number;
  reducao: number;
  aliquota_cbs: number;
  despesas_compostas?: DespesasCompostasDetalhadasRequest;
  compras_compostas?: DespesasCompostasDetalhadasRequest;
  faturamento_avancado?: { valor: number; reducao: number }[];
};

export type LucroRealApuracaoCbs = {
  cbs_debito: number;
  cbs_credito: number;
};

export type LucroRealFinais = {
  cbs_final: number;
  pismaiscofins: Record<string, number | { valor?: number; percentual?: number }>;
};

export type LucroRealResponse = {
  entradas: {
    faturamento: number;
    despesas: number;
    compras: number;
    reducao: number;
    aliquota_cbs: number;
  };
  calculos: {
    pisecofins: Record<string, number | { valor?: number; percentual?: number }>;
    apuracao_cbs: LucroRealApuracaoCbs;
    finais: LucroRealFinais;
  };
  avisos: AvisoCalculo[];
};
