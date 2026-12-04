import { httpClient } from '../../../../services/httpClient'
import type {
  SimplesNacionalRequest,
  SimplesNacionalResponse,
  DespesasCompostasRequest,
  DespesaVariavelRequest,
  GerarRelatorioRequest,
  GerarRelatorioResponse,
  LucroPresumidoRequest,
  LucroPresumidoResponse,
  LucroRealRequest,
  LucroRealResponse,
} from '../types/calculo'

export type {
  SimplesNacionalRequest,
  SimplesNacionalResponse,
  DespesasCompostasRequest,
  DespesaVariavelRequest,
  GerarRelatorioRequest,
  GerarRelatorioResponse,
  LucroPresumidoRequest,
  LucroPresumidoResponse,
  LucroRealRequest,
  LucroRealResponse,
}

function getFileNameFromContentDisposition(headerValue: string | null): string {
  if (!headerValue) {
    return 'relatorio.pdf'
  }

  const utf8Match = headerValue.match(/filename\*=UTF-8''([^;]+)/i)
  if (utf8Match?.[1]) {
    return decodeURIComponent(utf8Match[1])
  }

  const quotedMatch = headerValue.match(/filename="([^"]+)"/i)
  if (quotedMatch?.[1]) {
    return quotedMatch[1]
  }

  const plainMatch = headerValue.match(/filename=([^;]+)/i)
  if (plainMatch?.[1]) {
    return plainMatch[1].trim()
  }

  return 'relatorio.pdf'
}

export const calculoService = {
  async calcularSimplesNacional(
    payload: SimplesNacionalRequest,
  ): Promise<SimplesNacionalResponse> {
    const response = await httpClient.post<SimplesNacionalResponse>(
      '/api/v1/calculations/simples-nacional/',
      payload,
    )
    return response.data
  },

  calcular(payload: SimplesNacionalRequest) {
    return this.calcularSimplesNacional(payload)
  },

  async calcularLucroPresumido(
    payload: LucroPresumidoRequest,
  ): Promise<LucroPresumidoResponse> {
    const response = await httpClient.post<LucroPresumidoResponse>(
      '/api/v1/calculations/lucro-presumido/',
      payload,
    )
    return response.data
  },

  async calcularLucroReal(
    payload: LucroRealRequest,
  ): Promise<LucroRealResponse> {
    const response = await httpClient.post<LucroRealResponse>(
      '/api/v1/calculations/lucro-real/',
      payload,
    )
    return response.data
  },

  async gerarRelatorio(
    payload: GerarRelatorioRequest,
  ): Promise<GerarRelatorioResponse> {
    const response = await httpClient.postBlob('/api/v1/reports/', payload)

    return {
      blob: response.data,
      fileName: getFileNameFromContentDisposition(
        response.headers.get('Content-Disposition'),
      ),
    }
  },
}
