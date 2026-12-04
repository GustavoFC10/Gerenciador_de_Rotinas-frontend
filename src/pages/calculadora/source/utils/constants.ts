export const DEFAULT_ALIQUOTA_CBS = 0.1134
export const DEFAULT_ALIQUOTA_CBS_INPUT = `${(
  DEFAULT_ALIQUOTA_CBS * 100
).toLocaleString('pt-BR', {
  maximumFractionDigits: 4,
})}%`

export const REDUCAO_OPTIONS = [
  { label: 'Sem redução', value: '0' },
  { label: '30%', value: '0.3' },
  { label: '40%', value: '0.4' },
  { label: '60%', value: '0.6' },
  { label: '70%', value: '0.7' },
  { label: '100%', value: '1' },
] as const

export const ANEXO_OPTIONS = [
  { label: 'Anexo I - Comércio', value: 'Anexo I - Comercio' },
  { label: 'Anexo II - Indústria', value: 'Anexo II - Industria' },
  { label: 'Anexo III - Serviços', value: 'Anexo III - Servicos' },
  { label: 'Anexo III - Transporte', value: 'Anexo III - Transporte' },
  {
    label: 'Anexo IV - Construção Civil e Advogados',
    value: 'Anexo IV - Construcao Civil e Advogados',
  },
  {
    label: 'Anexo V - Serviços Profissionais',
    value: 'Anexo V - Servicos Profissionais',
  },
] as const
