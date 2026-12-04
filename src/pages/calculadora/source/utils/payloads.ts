import type {
  CalculoFormState,
  SimplesNacionalRequest,
  CreditoFixo,
  DespesaVariavel,
  DespesasCompostasRequest,
  LucroPresumidoRequest,
  LucroRealRequest,
  PresuncaoIRPJItem,
  PresuncaoCSLLItem,
} from '../types/calculo'
import { parseMoney, toNumberOrZero } from './formatters'
import { DEFAULT_ALIQUOTA_CBS } from './constants'

export function buildSimplesNacionalRequest(
  form: CalculoFormState,
  advancedOpen: boolean,
  despesasVariaveis: DespesaVariavel[],
  creditosFixos: CreditoFixo[],
): SimplesNacionalRequest {
  const despesasVariaveisPayload = despesasVariaveis
    .map((item) => ({
      valor: parseMoney(item.valor),
      reducao: toNumberOrZero(item.reducaoFornecedor),
    }))
    .filter((item) => item.valor > 0)

  const creditosFixosPayload = creditosFixos
    .map((item) => parseMoney(item.valor))
    .filter((valor) => valor > 0)

  const usaModoComposto =
    advancedOpen &&
    (despesasVariaveisPayload.length > 0 || creditosFixosPayload.length > 0)

  const aliquota = parseAliquota(form.aliquotaCBS)

  const payload: SimplesNacionalRequest = {
    faturamento: parseMoney(form.faturamento),
    rbt12: parseMoney(form.rbt12),
    despesas: usaModoComposto ? 0 : parseMoney(form.despesas),
    despesas_compostas: usaModoComposto
      ? ({
          creditos_fixos: creditosFixosPayload,
          despesas_variaveis: despesasVariaveisPayload,
        } as DespesasCompostasRequest)
      : undefined,
    anexo: form.anexo,
    aliquota_cbs: aliquota,
    reducao: toNumberOrZero(form.reducao),
  }

  return payload
}

// Backward-compatibility alias
export const buildCalculoRequest = buildSimplesNacionalRequest

function parseAliquota(raw: string): number {
  const cleaned = raw.replace(/[%\s]/g, '').replace(',', '.')
  if (!cleaned) return DEFAULT_ALIQUOTA_CBS
  const parsed = Number(cleaned)
  if (!Number.isFinite(parsed)) return DEFAULT_ALIQUOTA_CBS
  return parsed / 100
}

export function buildLucroPresumidoRequest(
  form: CalculoFormState,
  advancedOpen: boolean,
  despesasVariaveis: DespesaVariavel[],
  creditosFixos: CreditoFixo[],
  faturamentoAvancadoOpen: boolean,
  faturamentoAvancadoItems: DespesaVariavel[],
  irpjOpen: boolean,
  irpjItems: PresuncaoIRPJItem[],
  csllOpen: boolean,
  csllItems: PresuncaoCSLLItem[],
): LucroPresumidoRequest {
  const despesasVariaveisPayload = despesasVariaveis
    .map((item) => ({
      valor: parseMoney(item.valor),
      reducao: toNumberOrZero(item.reducaoFornecedor),
    }))
    .filter((item) => item.valor > 0)

  const creditosFixosPayload = creditosFixos
    .map((item) => parseMoney(item.valor))
    .filter((v) => v > 0)

  const usaModoComposto =
    advancedOpen &&
    (despesasVariaveisPayload.length > 0 || creditosFixosPayload.length > 0)

  const aliquota = parseAliquota(form.aliquotaCBS)
  const faturamentoAvancadoPayload = faturamentoAvancadoItems
    .map((item) => ({
      valor: parseMoney(item.valor),
      reducao: toNumberOrZero(item.reducaoFornecedor),
    }))
    .filter((item) => item.valor > 0)

  const irpjAvancadoPayload =
    irpjOpen && irpjItems.length > 0
      ? irpjItems
          .map((item) => ({
            valor: parseMoney(item.valor),
            aliquota: toNumberOrZero(item.reducao),
          }))
          .filter((item) => item.valor > 0)
      : undefined

  const csllAvancadoPayload =
    csllOpen && csllItems.length > 0
      ? csllItems
          .map((item) => ({
            valor: parseMoney(item.valor),
            aliquota: toNumberOrZero(item.reducao),
          }))
          .filter((item) => item.valor > 0)
      : undefined

  const payload: LucroPresumidoRequest = {
    faturamento: parseMoney(form.faturamento),
    despesas: usaModoComposto ? 0 : parseMoney(form.despesas),
    presuncao_irpj: toNumberOrZero(form.PresuncaoIRPJ),
    presuncao_csll: toNumberOrZero(form.PresuncaoCSLL),
    reducao: toNumberOrZero(form.reducao),
    aliquota_cbs: aliquota,
    faturamento_avancado:
      faturamentoAvancadoOpen && faturamentoAvancadoPayload.length
        ? faturamentoAvancadoPayload
        : undefined,
    despesas_compostas: usaModoComposto
      ? {
          creditos_fixos: creditosFixosPayload,
          despesas_variaveis: despesasVariaveisPayload,
        }
      : undefined,
    presuncao_avancada_irpj:
      irpjAvancadoPayload && irpjAvancadoPayload.length > 0
        ? irpjAvancadoPayload
        : undefined,
    presuncao_avancada_csll:
      csllAvancadoPayload && csllAvancadoPayload.length > 0
        ? csllAvancadoPayload
        : undefined,
  }

  return payload
}

export function buildLucroRealRequest(
  form: CalculoFormState,
  despesasVariaveis: DespesaVariavel[],
  creditosFixos: CreditoFixo[],
  comprasVariaveis: DespesaVariavel[],
  comprasCreditosFixos: CreditoFixo[],
  faturamentoAvancadoOpen: boolean,
  faturamentoAvancadoItems: DespesaVariavel[],
  compositeExpensesOpen: boolean,
  compositePurchasesOpen: boolean,
): LucroRealRequest {
  const despesasVariaveisPayload = despesasVariaveis
    .map((item) => ({
      valor: parseMoney(item.valor),
      reducao: toNumberOrZero(item.reducaoFornecedor),
    }))
    .filter((item) => item.valor > 0)

  const creditosFixosPayload = creditosFixos
    .map((item) => ({
      valor: parseMoney(item.valor),
      credito: parseMoney(item.credito ?? ''),
    }))
    .filter((item) => item.valor > 0 || item.credito > 0)
  const usaModoComposto =
    compositeExpensesOpen &&
    (despesasVariaveisPayload.length > 0 || creditosFixosPayload.length > 0)
  const comprasVariaveisPayload = comprasVariaveis
    .map((item) => ({
      valor: parseMoney(item.valor),
      reducao: toNumberOrZero(item.reducaoFornecedor),
    }))
    .filter((item) => item.valor > 0)
  const comprasCreditosFixosPayload = comprasCreditosFixos
    .map((item) => ({
      valor: parseMoney(item.valor),
      credito: parseMoney(item.credito ?? ''),
    }))
    .filter((item) => item.valor > 0 || item.credito > 0)
  const usaComprasCompostas =
    compositePurchasesOpen &&
    (comprasVariaveisPayload.length > 0 ||
      comprasCreditosFixosPayload.length > 0)
  const faturamentoAvancadoPayload = faturamentoAvancadoItems
    .map((item) => ({
      valor: parseMoney(item.valor),
      reducao: toNumberOrZero(item.reducaoFornecedor),
    }))
    .filter((item) => item.valor > 0)

  return {
    faturamento: parseMoney(form.faturamento),
    despesas: compositeExpensesOpen ? 0 : parseMoney(form.despesas),
    compras: compositePurchasesOpen ? 0 : parseMoney(form.compras),
    reducao: toNumberOrZero(form.reducao),
    aliquota_cbs: parseAliquota(form.aliquotaCBS),
    faturamento_avancado:
      faturamentoAvancadoOpen && faturamentoAvancadoPayload.length
        ? faturamentoAvancadoPayload
        : undefined,
    despesas_compostas: usaModoComposto
      ? {
          creditos_fixos: creditosFixosPayload,
          despesas_variaveis: despesasVariaveisPayload,
        }
      : undefined,
    compras_compostas: usaComprasCompostas
      ? {
          creditos_fixos: comprasCreditosFixosPayload,
          despesas_variaveis: comprasVariaveisPayload,
        }
      : undefined,
  }
}
