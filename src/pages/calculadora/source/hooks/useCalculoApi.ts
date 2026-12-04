import { useState } from 'react'
import { calculoService } from '../services/calculoService'
import type {
  CalculoFormState,
  SimplesNacionalResponse,
  GerarRelatorioRequest,
  CreditoFixo,
  DespesaVariavel,
} from '../types/calculo'
import { buildSimplesNacionalRequest } from '../utils/payloads'

type UseSimplesNacionalApiResult = {
  resultado: SimplesNacionalResponse | null
  loading: boolean
  reportLoading: boolean
  error: string | null
  reportMessage: string | null
  handleSubmit: (
    form: CalculoFormState,
    advancedOpen: boolean,
    despesasVariaveis: DespesaVariavel[],
    creditosFixos: CreditoFixo[],
  ) => Promise<void>
  handleReportSubmit: (reportForm: {
    nomeEmpresario: string
    nomeEmpresa: string
    data: string
    local: string
    nomeAssinante: string
    funcaoAssinante: string
  }) => Promise<void>
  getCargaTributariaFinalPercentualByYear: (year: number) => number
}

export function useSimplesNacionalApi(): UseSimplesNacionalApiResult {
  const [resultado, setResultado] = useState<SimplesNacionalResponse | null>(
    null,
  )
  const [loading, setLoading] = useState(false)
  const [reportLoading, setReportLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reportMessage, setReportMessage] = useState<string | null>(null)

  async function handleSubmit(
    form: CalculoFormState,
    advancedOpen: boolean,
    despesasVariaveis: DespesaVariavel[],
    creditosFixos: CreditoFixo[],
  ) {
    if (!form.faturamento.trim() || !form.anexo) {
      setError('Faturamento e Anexo são obrigatórios.')
      return
    }

    setError(null)
    setLoading(true)

    const payload = buildSimplesNacionalRequest(
      form,
      advancedOpen,
      despesasVariaveis,
      creditosFixos,
    )

    try {
      const res = await calculoService.calcularSimplesNacional(payload)
      setResultado(res)
    } catch (error) {
      console.error('Falha ao calcular:', error)
      setError('Nao foi possivel calcular no momento.')
    } finally {
      setLoading(false)
    }
  }

  async function handleReportSubmit(reportForm: {
    nomeEmpresario: string
    nomeEmpresa: string
    data: string
    local: string
    nomeAssinante: string
    funcaoAssinante: string
  }) {
    if (
      !reportForm.nomeEmpresario.trim() ||
      !reportForm.nomeEmpresa.trim() ||
      !reportForm.data.trim() ||
      !reportForm.local.trim() ||
      !reportForm.nomeAssinante.trim() ||
      !reportForm.funcaoAssinante.trim()
    ) {
      setReportMessage('Preencha todos os campos do relatorio.')
      return
    }

    if (!resultado) {
      setReportMessage('Calcule os dados antes de gerar o relatorio.')
      return
    }

    setReportLoading(true)
    setReportMessage(null)

    const payload: GerarRelatorioRequest = {
      nome_empresario: reportForm.nomeEmpresario.trim(),
      nome_empresa: reportForm.nomeEmpresa.trim(),
      carga_tributaria_final_2026:
        getCargaTributariaFinalPercentualByYear(2026),
      carga_tributaria_final_2027:
        getCargaTributariaFinalPercentualByYear(2027),
      data: reportForm.data.trim(),
      local: reportForm.local.trim(),
      nome_assinante: reportForm.nomeAssinante.trim(),
      funcao_assinante: reportForm.funcaoAssinante.trim(),
    }

    try {
      const report = await calculoService.gerarRelatorio(payload)
      const fileUrl = URL.createObjectURL(report.blob)
      const link = document.createElement('a')
      link.href = fileUrl
      link.download = report.fileName
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(fileUrl)

      setReportMessage('Relatorio gerado e baixado com sucesso.')
    } catch {
      setReportMessage('Nao foi possivel gerar o relatorio no momento.')
    } finally {
      setReportLoading(false)
    }
  }

  function getCargaTributariaFinalPercentualByYear(year: number): number {
    return (
      resultado?.calculos.valores_finais.carga_tributaria_final.find(
        (item) => item.ano === year,
      )?.percentual ?? 0
    )
  }

  return {
    resultado,
    loading,
    reportLoading,
    error,
    reportMessage,
    handleSubmit,
    handleReportSubmit,
    getCargaTributariaFinalPercentualByYear,
  }
}

// Backward-compatibility alias
export const useCalculoApi = useSimplesNacionalApi
