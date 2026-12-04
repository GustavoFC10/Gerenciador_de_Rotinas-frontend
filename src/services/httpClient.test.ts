import { describe, expect, it, vi } from 'vitest'

import { ApiError, ApiResponseError, HttpClient } from './httpClient'

describe('HttpClient error responses', () => {
  it('envia CSRF e preserva o corpo e os cabeçalhos de uma resposta binária', async () => {
    const fetchImplementation = vi.fn<typeof fetch>().mockResolvedValue(
      new Response('pdf-content', {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'attachment; filename="relatorio.pdf"',
          'X-Request-ID': 'report-request',
        },
      }),
    )
    const client = new HttpClient({
      baseUrl: 'https://api.example.com',
      fetchImplementation,
      requestIdFactory: () => 'browser-report-request',
    })
    client.setCsrfToken('csrf-token')

    const response = await client.postBlob('/api/v1/reports/', {
      nome_empresa: 'Empresa',
    })

    expect(await response.data.text()).toBe('pdf-content')
    expect(response.requestId).toBe('report-request')
    expect(response.headers.get('Content-Disposition')).toBe(
      'attachment; filename="relatorio.pdf"',
    )
    const init = fetchImplementation.mock.calls[0]?.[1]
    expect(init?.credentials).toBe('include')
    expect(new Headers(init?.headers).get('X-CSRFToken')).toBe('csrf-token')
  })

  it('mantém o request ID quando HTTP 200 contém JSON inválido, sem expor o corpo', async () => {
    const fetchImplementation = vi.fn<typeof fetch>().mockResolvedValue(
      new Response('{"secret":"privado",', {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'X-Request-ID': 'invalid-json-request',
        },
      }),
    )
    const client = new HttpClient({
      baseUrl: 'https://api.example.com',
      fetchImplementation,
    })
    const error = await client
      .get('/api/v1/processes/')
      .catch((error: unknown) => error)
    expect(error).toBeInstanceOf(ApiResponseError)
    expect(error).toMatchObject({ requestId: 'invalid-json-request' })
    expect((error as Error).message).not.toContain('privado')
    expect(fetchImplementation).toHaveBeenCalledTimes(1)
  })

  it('preserva os erros estruturados e os apresenta como mensagens de campo', async () => {
    const fetchImplementation = vi.fn<typeof fetch>().mockResolvedValue(
      jsonResponse(
        {
          type: 'about:blank',
          title: 'Requisição inválida',
          status: 400,
          errors: {
            password: [
              'Esta senha é muito curta. Ela deve conter pelo menos 8 caracteres.',
            ],
            passwordConfirm: ['As senhas não coincidem.'],
          },
        },
        400,
        {
          'Content-Type': 'application/problem+json',
          'X-Request-ID': 'api-request-400',
        },
      ),
    )
    const client = new HttpClient({
      baseUrl: 'https://api.example.com',
      fetchImplementation,
      requestIdFactory: () => 'browser-request-400',
    })

    const error = await client
      .get('/api/v1/auth/invitations/accept/')
      .catch((currentError: unknown) => currentError)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      status: 400,
      requestId: 'api-request-400',
      message:
        'Senha: Esta senha é muito curta. Ela deve conter pelo menos 8 caracteres. · Confirmação de senha: As senhas não coincidem.',
      problem: {
        errors: {
          password: [
            'Esta senha é muito curta. Ela deve conter pelo menos 8 caracteres.',
          ],
        },
      },
    })
  })

  it('usa uma mensagem segura para falhas temporárias e mantém o Request ID', async () => {
    const fetchImplementation = vi.fn<typeof fetch>().mockResolvedValue(
      jsonResponse(
        {
          type: 'about:blank',
          title: 'Serviço indisponível',
          status: 503,
          detail: 'database host db-01.internal refused the connection',
        },
        503,
        {
          'Content-Type': 'application/problem+json',
          'X-Request-ID': 'api-request-503',
        },
      ),
    )
    const client = new HttpClient({
      baseUrl: 'https://api.example.com',
      fetchImplementation,
    })

    const error = await client
      .get('/api/v1/competence-calendar/')
      .catch((currentError: unknown) => currentError)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      requestId: 'api-request-503',
      message:
        'O serviço está indisponível temporariamente. Tente novamente em instantes.',
    })
  })
})

function jsonResponse(
  body: unknown,
  status: number,
  headers: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), { status, headers })
}
