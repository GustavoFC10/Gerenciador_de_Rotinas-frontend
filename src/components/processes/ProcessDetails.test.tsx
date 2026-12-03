/** @vitest-environment happy-dom */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, type ApiResponse } from '../../services/httpClient'
import { processService } from '../../services/processService'
import type {
  ProcessEntry,
  ProcessField,
  ProcessResource,
} from '../../types/processes'
import { processQueryKeys } from '../../query/processQueryKeys'
import ProcessDetails from './ProcessDetails'
import {
  makeProcessTestResource,
  processTestCatalog,
} from './processTestFixtures'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
const response = <T,>(data: T): ApiResponse<T> => ({
  data,
  status: 200,
  headers: new Headers(),
  etag: null,
  requestId: null,
})
let host: HTMLDivElement
let root: Root
let client: QueryClient
const scope = { organizationId: 'org-1', membershipId: 'member-1' }
beforeEach(() => {
  vi.spyOn(processService, 'deadlineRequests').mockResolvedValue(
    response({ canRequest: false, canReview: false, pending: null }),
  )
  vi.spyOn(processService, 'followUps').mockResolvedValue(
    response({ count: 0, next: null, previous: null, results: [] }),
  )
  vi.spyOn(processService, 'entries').mockResolvedValue(
    response({
      count: 0,
      next: null,
      previous: null,
      results: [],
    }),
  )
})
afterEach(async () => {
  if (root) await act(async () => root.unmount())
  client?.clear()
  host?.remove()
  vi.restoreAllMocks()
})

async function render(process: ProcessResource, onChange = vi.fn()) {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  })
  await act(async () =>
    root.render(
      <QueryClientProvider client={client}>
        <ProcessDetails
          scope={scope}
          process={process}
          catalog={processTestCatalog}
          onChange={onChange}
          onClose={vi.fn()}
          onEdit={vi.fn()}
          onDelete={vi.fn()}
        />
      </QueryClientProvider>,
    ),
  )
  return {
    onChange,
    button: (label: string) =>
      [...host.querySelectorAll<HTMLButtonElement>('button')].find(
        (button) => button.textContent?.trim() === label,
      )!,
  }
}

describe('ProcessDetails', () => {
  it.each([
    ['atrasado', '2026-11-24', 'overdue'],
    ['andamento', '2026-11-25', 'today'],
    ['andamento', '2026-11-26', undefined],
  ] as const)(
    'applies the deadline button tone for %s with a deadline of %s',
    async (status, prazo, tone) => {
      vi.setSystemTime(new Date('2026-11-26T02:00:00Z'))
      try {
        const process = makeProcessTestResource({ status, prazo })
        const { button } = await render({
          ...process,
          permissions: { ...process.permissions, sectors: ['fin'] },
        })
        expect(button('Pedir aumento de prazo').dataset.deadlineTone).toBe(tone)
        expect(
          host.querySelector('.process-deadline-card .badge.error'),
        ).toBeNull()
      } finally {
        vi.useRealTimers()
      }
    },
  )
  it('sends a deadline request from the Financeiro process detail', async () => {
    const process = makeProcessTestResource({
      status: 'atrasado',
      prazo: '2026-11-24',
      permissions: {
        ...processTestCatalog.permissions,
        sectors: ['fin'],
        edit: false,
      },
    })
    vi.mocked(processService.deadlineRequests).mockResolvedValue(
      response({ canRequest: true, canReview: false, pending: null }),
    )
    const updated = { ...process, version: process.version + 1 }
    const request = vi
      .spyOn(processService, 'requestDeadline')
      .mockResolvedValue(response(updated))
    const { button, onChange } = await render(process)
    await settleQueries()
    const trigger = button('Pedir aumento de prazo')
    expect(trigger.disabled).toBe(false)
    await act(async () => trigger.click())

    const form = document.querySelector<HTMLFormElement>(
      '[role="dialog"] form',
    )!
    const days = form.querySelector<HTMLInputElement>('input[type="number"]')!
    const reason = form.querySelector('textarea')!
    await act(async () => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!.call(days, '5')
      days.dispatchEvent(new Event('input', { bubbles: true }))
      Object.getOwnPropertyDescriptor(
        HTMLTextAreaElement.prototype,
        'value',
      )!.set!.call(reason, 'Aguardando documentos')
      reason.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await act(async () =>
      form.dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      ),
    )
    expect(request).toHaveBeenCalledWith(
      process.id,
      {
        version: process.version,
        additionalDays: 5,
        reason: 'Aguardando documentos',
      },
      expect.any(String),
    )
    expect(onChange).toHaveBeenCalledWith(updated)
  })

  it.each([
    ['Aceitar pedido', 'accept', '2026-11-29'],
    ['Recusar pedido', 'reject', '2026-11-24'],
  ] as const)(
    'lets Diretoria use %s in the process detail',
    async (label, decision, prazo) => {
      const process = makeProcessTestResource({
        status: 'atrasado',
        prazo: '2026-11-24',
      })
      const pending = {
        id: '53c5fcc1-b0c9-4a8a-9e71-09c189eb6410',
        additionalDays: 5,
        reason: 'Aguardando documentos',
      }
      vi.mocked(processService.deadlineRequests).mockResolvedValue(
        response({ canRequest: false, canReview: true, pending }),
      )
      const updated = { ...process, prazo, version: process.version + 1 }
      const decide = vi
        .spyOn(processService, 'decideDeadlineRequest')
        .mockResolvedValue(response(updated))
      const { button, onChange } = await render(process)
      await settleQueries()
      expect(host.textContent).toContain(pending.reason)
      await act(async () => button(label).click())
      expect(decide).toHaveBeenCalledWith(
        process.id,
        pending.id,
        process.version,
        decision,
      )
      expect(onChange).toHaveBeenCalledWith(updated)
      expect(host.textContent).not.toContain('Pedido em análise')
    },
  )

  it.each([true, false])(
    'renders the effective exclusion snapshot with delivery %s instead of rebuilding the catalog',
    async (entregaDocumentacao) => {
      const type = processTestCatalog.types.find(
        (item) => item.id === 'exclusao',
      )!
      const etapas = structuredClone(
        type.etapas.filter(
          (stage) =>
            entregaDocumentacao ||
            !stage.tasks.some((task) => task.id === 'ex6'),
        ),
      )
      const transition = vi.spyOn(processService, 'transitionTask')
      const process = makeProcessTestResource({
        tipo: 'exclusao',
        entregaDocumentacao,
        etapas,
        workflowVersion: 2,
        analysis: {
          currentStage: 0,
          completedTasks: 0,
          totalTasks: entregaDocumentacao ? 7 : 6,
          waiting: false,
          late: false,
          releaseDate: null,
          pendingSectors: ['fin'],
        },
      })
      await render(process)
      expect(host.textContent).toContain(
        `0 de ${entregaDocumentacao ? 7 : 6} tarefas`,
      )
      expect(host.querySelector('.process-data')?.textContent).not.toContain(
        'Entrega de documentação',
      )
      expect(host.textContent?.includes('Entrega de documentação')).toBe(
        entregaDocumentacao,
      )
      for (const stage of host.querySelectorAll<HTMLButtonElement>('.stage-h'))
        await act(async () => stage.click())
      expect(host.textContent?.includes('Entregar a documentação')).toBe(
        entregaDocumentacao,
      )
      expect(transition).not.toHaveBeenCalled()
    },
  )

  it('preserves the legacy exclusion snapshot with ex6 inside internal closure', async () => {
    const stages = structuredClone(
      processTestCatalog.types.find((item) => item.id === 'exclusao')!.etapas,
    )
    const delivery = stages.pop()!
    stages.at(-1)!.tasks.push(...delivery.tasks)
    await render(
      makeProcessTestResource({
        tipo: 'exclusao',
        etapas: stages,
        workflowVersion: 1,
      }),
    )
    expect(host.querySelectorAll('.stage')).toHaveLength(stages.length)
    expect(host.textContent).not.toContain('Entrega de documentação')
    expect(host.textContent).toContain('Encerramento interno')
  })

  it.each(['aumento_honorarios', 'reducao_honorarios'] as const)(
    'renders the API workflow and financial variation for %s',
    async (tipo) => {
      const type = processTestCatalog.types.find((item) => item.id === tipo)!
      const process = makeProcessTestResource({
        tipo,
        etapas: type.etapas,
        contato: 'cliente@exemplo.com',
        honAnterior: '800.00',
        honorario: '700.00',
        honVariacao: '-100.00',
        permissions: {
          ...processTestCatalog.permissions,
          create: false,
          edit: false,
          executeSectors: ['fin'],
        },
        analysis: {
          currentStage: 0,
          completedTasks: 0,
          totalTasks: 1,
          releaseDate: null,
          waiting: false,
          late: false,
          pendingSectors: ['fin'],
        },
      })
      const completed = {
        ...process,
        version: 5,
        status: 'concluido' as const,
        tarefas: {
          [type.etapas[0]!.tasks[0]!.id]: {
            s: 'feito' as const,
            por: 'member-1',
            em: '2026-11-10T12:00:00Z',
          },
        },
        analysis: {
          ...process.analysis,
          completedTasks: 1,
          currentStage: null,
          pendingSectors: [],
        },
      }
      const task = vi
        .spyOn(processService, 'transitionTask')
        .mockResolvedValue(response(completed))
      const { onChange } = await render(process)
      expect(host.textContent).toContain('cliente@exemplo.com')
      expect(host.textContent).toContain('Honorário anterior')
      expect(host.textContent).toContain('R$\u00a0100,00 /mês')
      expect(host.textContent).not.toContain('Cobrança do 1º honorário')
      const taskButton = [
        ...host.querySelectorAll<HTMLButtonElement>('.tbtns button'),
      ].find((button) => button.textContent?.trim() === 'Concluir')
      expect(taskButton).not.toBeNull()
      await act(async () => taskButton!.click())
      expect(task).toHaveBeenCalled()
      expect(onChange).toHaveBeenCalledWith(completed)
    },
  )

  it.each(processTestCatalog.types)(
    'shows operational contact without financial permission for $id',
    async (type) => {
      await render(
        makeProcessTestResource({
          tipo: type.id,
          etapas: type.etapas,
          contato: 'cliente@exemplo.com',
          permissions: {
            ...processTestCatalog.permissions,
            create: false,
            edit: false,
            viewFinancial: false,
            executeSectors: [],
          },
        }),
      )
      expect(host.textContent).toContain('cliente@exemplo.com')
      expect(host.textContent).not.toContain('Honorário anterior')
      expect(host.textContent).not.toContain('Novo honorário contábil')
    },
  )
  it.each(['custo', 'honorario', 'regime', 'altdef'] as const)(
    'confirms a pending %s definition even when its values are already saved',
    async (field) => {
      const process = pendingDefinition(field)
      const saved: ProcessResource = {
        ...process,
        version: 5,
        tarefas: {
          definition: {
            s: 'feito',
            por: 'member-1',
            autor: 'Ana',
            em: '2026-11-09T12:00:00Z',
          },
        },
        responsibleSectors: ['fin'],
        analysis: {
          ...process.analysis,
          completedTasks: 1,
          currentStage: 1,
          pendingSectors: ['fin'],
        },
      }
      const transition = vi
        .spyOn(processService, 'transitionTask')
        .mockResolvedValue(response(saved))
      const update = vi.spyOn(processService, 'update')
      const { button, onChange } = await render(process)

      await act(async () => button('Salvar definição').click())

      expect(transition).toHaveBeenCalledExactlyOnceWith(
        process.id,
        'definition',
        process.version,
        'feito',
      )
      expect(update).not.toHaveBeenCalled()
      expect(onChange).toHaveBeenCalledWith(saved)

      await act(async () =>
        root.render(
          <QueryClientProvider client={client}>
            <ProcessDetails
              scope={scope}
              process={saved}
              catalog={processTestCatalog}
              onChange={onChange}
              onClose={vi.fn()}
              onEdit={vi.fn()}
              onDelete={vi.fn()}
            />
          </QueryClientProvider>,
        ),
      )
      expect(host.querySelector('.stage.cur')?.textContent).toContain(
        'Atualização da cobrança',
      )
      expect(host.querySelector('.stage.done .stage-h')?.textContent).toContain(
        'Concluída',
      )
      expect(host.querySelector('.process-definition')).toBeNull()
    },
  )

  it('patches a changed inactivity fee with normalized money and the current version', async () => {
    const process = pendingDefinition('honorario')
    const update = vi
      .spyOn(processService, 'update')
      .mockResolvedValue(
        response({ ...process, honorario: '0.00', version: 5 }),
      )
    const transition = vi.spyOn(processService, 'transitionTask')
    const { button, onChange } = await render(process)
    const input = host.querySelector<HTMLInputElement>(
      '.process-definition input',
    )!
    // The first money field is the previous fee; edit only the monthly fee.
    const monthly = host.querySelectorAll<HTMLInputElement>(
      '.process-definition input',
    )[1]!
    expect(input.value).toBe('100,00')
    await act(async () => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!.call(monthly, '0,00')
      monthly.dispatchEvent(new Event('input', { bubbles: true }))
    })

    await act(async () => button('Salvar definição').click())

    expect(update).toHaveBeenCalledExactlyOnceWith(process.id, {
      honorario: '0.00',
      version: process.version,
    })
    expect(transition).not.toHaveBeenCalled()
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ honorario: '0.00', version: 5 }),
    )
  })

  it('shows definition confirmation failures without advancing the process', async () => {
    const process = pendingDefinition('honorario')
    vi.spyOn(processService, 'transitionTask').mockRejectedValue(
      new Error('Falha ao confirmar a definição'),
    )
    const { button, onChange } = await render(process)

    await act(async () => button('Salvar definição').click())

    expect(onChange).not.toHaveBeenCalled()
    expect(host.querySelector('[role="alert"]')?.textContent).toContain(
      'Falha ao confirmar a definição',
    )
    expect(host.querySelector('.stage.cur')?.textContent).toContain(
      'Definições',
    )
    expect(button('Salvar definição').disabled).toBe(false)
  })

  it.each([
    ['fin', true],
    ['fin', false],
    ['reg', true],
    ['reg', false],
  ] as const)(
    'renders the received Outros workflow for %s/Leggacy %s and enforces Regularidade permissions',
    async (departamentoSolicitado, acionarLeggacy) => {
      const process = makeProcessTestResource({
        tipo: 'outros',
        descricaoProcesso: 'Descrição operacional da certidão',
        departamentoSolicitado,
        acionarLeggacy,
        etapas: [
          {
            t: 'Etapa enviada pela API',
            tasks: [
              {
                id: 'ot1',
                d: departamentoSolicitado,
                txt: acionarLeggacy
                  ? 'Comunicar atividade e orçamento à Leggacy'
                  : 'Executar a atividade interna',
              },
            ],
          },
          {
            t: 'Confirmação enviada pela API',
            tasks: [
              {
                id: 'ot2',
                d: departamentoSolicitado,
                txt: 'Confirmar conclusão',
              },
            ],
          },
        ],
        analysis: {
          currentStage: 0,
          completedTasks: 0,
          totalTasks: 2,
          releaseDate: null,
          waiting: false,
          late: false,
          pendingSectors: [departamentoSolicitado],
        },
        permissions: {
          ...processTestCatalog.permissions,
          create: false,
          edit: false,
          delete: false,
          viewFinancial: false,
          executeSectors: ['reg'],
        },
      })
      const transition = vi
        .spyOn(processService, 'transitionTask')
        .mockResolvedValue(response({ ...process, version: 5 }))
      await render(process)
      expect(host.textContent).toContain(process.descricaoProcesso)
      expect(host.textContent).toContain('Etapa enviada pela API')
      expect(host.textContent).not.toContain('Valor do processo')
      const complete = [
        ...host.querySelectorAll<HTMLButtonElement>('.tbtns button'),
      ].find((button) => button.textContent === 'Concluir')!
      expect(complete.disabled).toBe(departamentoSolicitado !== 'reg')
      await act(async () => complete.click())
      if (departamentoSolicitado === 'reg')
        expect(transition).toHaveBeenCalledWith(
          process.id,
          'ot1',
          process.version,
          'feito',
        )
      else expect(transition).not.toHaveBeenCalled()
      expect(host.querySelectorAll('.stage')).toHaveLength(2)
    },
  )

  it('displays an authorized zero Outros value as a one-time amount', async () => {
    await render(
      makeProcessTestResource({
        tipo: 'outros',
        valorProcesso: '0.00',
        descricaoProcesso: 'Certidão',
        departamentoSolicitado: 'fin',
        acionarLeggacy: false,
      }),
    )
    expect(host.textContent).toContain('Valor do processo')
    expect(host.textContent).toMatch(/R\$\s*0,00/)
    expect(host.textContent).toContain('Valor pontual')
    expect(host.textContent).not.toContain('Novo honorário mensal')
  })

  it.each([
    ['abertura', 'ab4', 'ab5'],
    ['mei', 'me4', 'me5'],
    ['alteracao', 'al3', 'al4'],
    ['reativacao', 're6', 're7'],
    ['baixa', 'ba6', 'ba7'],
  ] as const)(
    'shows server Leggacy tracking for %s without adding workflow tasks',
    async (tipo, sendTaskId, returnTaskId) => {
      const process = makeProcessTestResource({
        tipo,
        leggacy: [
          {
            sendTaskId,
            returnTaskId,
            sentAt: '2026-10-26T12:00:00Z',
            dueOn: '2026-11-02',
            daysWaiting: 8,
            awaitingReturn: true,
            followUpDue: true,
          },
        ],
      })
      await render(process)
      expect(host.textContent).toContain('Aguardando retorno há 8 dias')
      expect(host.textContent).not.toContain('Cobrança necessária')
      expect(
        host
          .querySelector('[role="progressbar"]')
          ?.getAttribute('aria-valuenow'),
      ).toBe('0')
      expect(host.querySelectorAll('.task')).toHaveLength(2)
      expect(host.textContent).toContain('de 4 tarefas')
    },
  )

  it('hides elapsed wait after the server closes the Leggacy tracking', async () => {
    await render(
      makeProcessTestResource({
        leggacy: [
          {
            sendTaskId: 'ab4',
            returnTaskId: 'ab5',
            sentAt: '2026-10-26T12:00:00Z',
            dueOn: '2026-11-02',
            daysWaiting: 8,
            awaitingReturn: false,
            followUpDue: false,
          },
        ],
      }),
    )
    expect(host.textContent).not.toContain('Aguardando retorno há')
    expect(host.textContent).not.toContain('Cobrança necessária')
  })
  it.each(['abertura', 'mei', 'outro', 'reativacao'] as const)(
    'locks the second visit of %s from persisted status even after the release date',
    async (tipo) => {
      const transition = vi.spyOn(processService, 'transitionTask')
      const process = makeProcessTestResource({
        tipo,
        status: 'agendado',
        etapas: [processTestCatalog.types[0]!.etapas[3]!],
        analysis: {
          currentStage: 0,
          completedTasks: 0,
          totalTasks: 1,
          releaseDate: '2020-02-28',
          waiting: true,
          late: false,
          pendingSectors: [],
        },
      })
      await render(process)
      expect(host.textContent).toContain('28/02/2020')
      expect(host.textContent).toContain('Aguardando liberação')
      expect(host.textContent).not.toContain('Processo cancelado')
      expect(
        [...host.querySelectorAll<HTMLButtonElement>('button')].find((button) =>
          button.textContent?.includes('Aguardando'),
        )?.disabled,
      ).toBe(true)
      expect(transition).not.toHaveBeenCalled()
    },
  )

  it('enforces task sectors, optional skipping and sends the current version', async () => {
    const process = makeProcessTestResource({
      permissions: {
        ...processTestCatalog.permissions,
        create: false,
        edit: false,
        delete: false,
        cancel: false,
        reopen: false,
        executeSectors: ['reg'],
        sectors: ['reg'],
        viewFinancial: false,
      },
    })
    const transition = vi
      .spyOn(processService, 'transitionTask')
      .mockResolvedValue(response({ ...process, version: 5 }))
    const { button, onChange } = await render(process)
    const concludes = [
      ...host.querySelectorAll<HTMLButtonElement>('button'),
    ].filter((button) => button.textContent?.trim() === 'Concluir')
    expect(concludes[0]?.disabled).toBe(true)
    expect(concludes[1]?.disabled).toBe(false)
    await act(async () => button('Não se aplica').click())
    expect(transition).toHaveBeenCalledWith('process-1', 'ab4', 4, 'na')
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ version: 5 }),
    )
  })

  it('requires an explicit reopening action before resetting later confirmations', async () => {
    const process = makeProcessTestResource({
      tarefas: {
        ab3: {
          s: 'feito',
          por: 'member-1',
          autor: 'Ana',
          em: '2026-10-22T12:00:00Z',
        },
      },
    })
    const transition = vi
      .spyOn(processService, 'transitionTask')
      .mockResolvedValue(response(process))
    const { button } = await render(process)
    await act(async () => button('Concluída').click())
    expect(transition).not.toHaveBeenCalled()
    expect(host.textContent).toContain(
      'remove confirmações das etapas seguintes',
    )
    await act(async () => button('Reabrir tarefa').click())
    expect(transition).toHaveBeenCalledWith('process-1', 'ab3', 4, 'pending')
  })

  it('omits the opening email panel even when notification metadata is available', async () => {
    await render(
      makeProcessTestResource({ notifications: { pending: 1, sent: 2 } }),
    )
    expect(host.textContent).not.toContain('E-mails de abertura')
    expect(host.textContent).not.toContain('Tentar envios pendentes')
  })

  it('preserves financial omissions for Regularidade', async () => {
    const process = makeProcessTestResource({
      custo: '12345.67',
      honorario: '900.00',
      permissions: {
        ...processTestCatalog.permissions,
        viewFinancial: false,
        edit: false,
        create: false,
        delete: false,
        cancel: false,
        reopen: false,
        executeSectors: ['reg'],
        sectors: ['reg'],
      },
    })
    const { button } = await render(process)
    await act(async () => button('Definições da Diretoria').click())
    const definitions = host.querySelector('.col-side')!
    expect(host.querySelector('.process-data')?.textContent).toContain(
      'Regime tributário',
    )
    expect(definitions.textContent).toContain('Restritos')
    expect(host.textContent).not.toContain('Segredo financeiro')
    expect(host.textContent).not.toContain('Nota privada')
    expect(host.textContent).not.toContain('12.345')
  })

  it('prioritizes what changes in an alteration and displays each field once', async () => {
    await render(
      makeProcessTestResource({
        tipo: 'alteracao',
        altItens: ['endereco'],
        altDesc: 'Mudança da sede',
        custo: '500.00',
      }),
    )
    const primary = host.querySelector('.process-data > dl')!
    expect(
      [...primary.querySelectorAll('dt')].map((item) => item.textContent),
    ).toEqual([
      'O que será alterado',
      'Dados que serão alterados',
      'Custo do processo',
    ])
    expect(host.querySelector('.col-side')?.textContent).toContain('Quem paga')
    expect(
      [...host.querySelectorAll('.process-data-fields dt')].filter(
        (item) => item.textContent === 'Custo do processo',
      ),
    ).toHaveLength(1)
  })

  it('loads entries only when their type and page are requested', async () => {
    const note: ProcessEntry = {
      id: 'note-1',
      por: 'member-1',
      autor: 'Ana',
      em: '2026-10-22T12:00:00Z',
      kind: 'created',
      financial: false,
      text: 'Primeira página',
      details: {},
    }
    const entries = vi
      .mocked(processService.entries)
      .mockImplementation(async (_id, filters) =>
        response({
          count: filters?.kind === 'note' ? 0 : 51,
          previous:
            filters?.kind !== 'note' && filters?.page === 2
              ? '/api/v1/processes/process-1/entries/?page=1'
              : null,
          next:
            filters?.kind === 'note' || filters?.page === 2
              ? null
              : '/api/v1/processes/process-1/entries/?page=2',
          results:
            filters?.kind === 'note'
              ? []
              : [
                  {
                    ...note,
                    text: filters?.page === 2 ? 'Segunda página' : note.text,
                  },
                ],
        }),
      )
    const { button } = await render(makeProcessTestResource())
    await settleQueries()
    expect(entries).toHaveBeenCalledTimes(2)
    expect(entries).toHaveBeenCalledWith(
      'process-1',
      { kind: 'event', page: 1, pageSize: 50 },
      expect.any(AbortSignal),
    )
    expect(host.textContent).toContain('Primeira página')
    await act(async () => button('Próxima').click())
    await settleQueries()
    expect(entries).toHaveBeenCalledTimes(3)
    expect(entries).toHaveBeenCalledWith(
      'process-1',
      { kind: 'event', page: 2, pageSize: 50 },
      expect.any(AbortSignal),
    )
    expect(host.textContent).toContain('Segunda página')
    expect(host.textContent).not.toContain('Primeira página')
  })

  it('displays process data in the main section with observations directly below it', async () => {
    const observations = vi
      .mocked(processService.entries)
      .mockImplementation(async (_id, filters) => {
        const notes: ProcessEntry[] =
          filters?.kind === 'note'
            ? [
                {
                  id: 'note-1',
                  por: 'member-1',
                  autor: 'Ana Silva',
                  em: '2026-10-22T12:00:00Z',
                  kind: 'note',
                  financial: false,
                  text: 'Confirmar o pagamento.',
                  visibleToSectors: ['fin'],
                  details: null,
                },
              ]
            : []
        return response({
          count: notes.length,
          next: null,
          previous: null,
          results: notes,
        })
      })
    const { button } = await render(
      makeProcessTestResource({
        obs: 'Preparar documentos na abertura.',
        contato: 'cliente@exemplo.com',
      }),
    )
    const company = button('Dados da empresa')
    const details = host.querySelector('.process-data')!
    const notes = button('Observações')
    const definitions = button('Definições da Diretoria')
    const panelFor = (toggle: HTMLButtonElement) =>
      document.getElementById(toggle.getAttribute('aria-controls')!)!
    expect(panelFor(company).textContent).toContain('cliente@exemplo.com')
    expect(company.getAttribute('aria-expanded')).toBe('true')
    expect(notes.getAttribute('aria-expanded')).toBe('true')
    expect(definitions.getAttribute('aria-expanded')).toBe('false')
    expect(details.closest('.phead')).not.toBeNull()
    expect(details.nextElementSibling).toBe(notes.closest('section'))
    expect(definitions.closest('.col-side')).not.toBeNull()
    expect(company.closest('.col-side')).not.toBeNull()
    expect(host.querySelector('.phead .col-side')).toBeNull()
    expect(host.querySelector('.col-main h2')?.textContent).toBe('Etapas')
    expect(host.querySelector('.phead')?.textContent).toContain('Preparar')
    expect(observations).toHaveBeenCalledTimes(2)

    expect(details.querySelector('h2')?.textContent).toBe('Dados do processo')
    expect(details.textContent).toContain('Custo do processo')
    expect(details.textContent).toContain('Novo honorário mensal')
    expect(host.querySelector('.phead h1')?.textContent).toBe(
      'Abertura de empresa para Empresa Exemplo',
    )
    expect(host.textContent).not.toContain('ABE-2610-TEST')
    expect(host.querySelector('.process-deadline-card')?.textContent).toContain(
      'Sem prazo definido',
    )
    expect(panelFor(definitions).textContent).toContain('Quem paga')
    expect(panelFor(definitions).textContent).not.toContain(
      'Novo honorário mensal',
    )
    await settleQueries()
    expect(observations).toHaveBeenCalledWith(
      'process-1',
      { kind: 'note', page: 1, pageSize: 50 },
      expect.any(AbortSignal),
    )
    expect(panelFor(notes).textContent).toContain('Preparar documentos')
    expect(panelFor(notes).textContent).toContain('Confirmar o pagamento.')
    expect(panelFor(notes).textContent).toContain('Financeiro')
    expect(panelFor(notes).querySelectorAll('ul > li')).toHaveLength(2)
    expect(panelFor(notes).querySelector('time, button')).toBeNull()
    expect(panelFor(company).hidden).toBe(false)
    await act(async () => notes.click())
    expect(panelFor(notes).hidden).toBe(true)
  })

  it.each(['clock', 'migration', 'migration_reverse', 'command'])(
    'presents status_changed triggered by %s with the correct actor',
    async (trigger) => {
      vi.mocked(processService.entries).mockImplementation(
        async (_id, filters) =>
          response({
            count: filters?.kind === 'event' ? 1 : 0,
            next: null,
            previous: null,
            results:
              filters?.kind === 'event'
                ? [
                    {
                      id: 'event-1',
                      por: 'member-1',
                      autor: 'Ana histórica',
                      em: '2026-10-22T12:00:00Z',
                      kind: 'status_changed',
                      financial: false,
                      text: 'Situação alterada',
                      details: { from: 'agendado', to: 'andamento', trigger },
                    },
                  ]
                : [],
          }),
      )
      await render(makeProcessTestResource())
      await settleQueries()
      expect(host.querySelector('.feed .ev b')?.textContent).toBe(
        trigger === 'command' ? 'Ana histórica' : 'Sistema',
      )
      expect(host.textContent).toContain(
        'alterou a situação de Aguardando liberação para Em andamento',
      )
    },
  )

  it.each([
    'followup_created',
    'followup_closed',
    'alert_created',
    'followup_done',
    'alert_sent',
  ])('preserves the actor of %s returned by the API', async (kind) => {
    const automatic = [
      'followup_created',
      'followup_closed',
      'alert_created',
    ].includes(kind)
    vi.mocked(processService.entries).mockImplementation(async (_id, filters) =>
      response({
        count: filters?.kind === 'event' ? 1 : 0,
        next: null,
        previous: null,
        results:
          filters?.kind === 'event'
            ? [
                {
                  id: 'event-followup',
                  por: 'member-1',
                  autor: 'Ana histórica',
                  em: '2026-11-03T12:00:00Z',
                  kind,
                  financial: false,
                  text: 'Acompanhamento registrado',
                  details: { trigger: automatic ? 'clock' : 'command' },
                },
              ]
            : [],
      }),
    )
    await render(makeProcessTestResource())
    await settleQueries()
    expect(host.querySelector('.feed .ev b')?.textContent).toBe(
      automatic ? 'Sistema' : 'Ana histórica',
    )
  })

  it.each([400, 429, 503])(
    'shows an entries HTTP %i failure without presenting an empty successful collection',
    async (status) => {
      vi.mocked(processService.entries).mockRejectedValue(
        new ApiError({
          problem: {
            type: 'request-failed',
            title: 'Falha na consulta',
            status,
          },
          requestId: 'request-entries',
          response: new Response(null, {
            status,
            headers: { 'Retry-After': '30' },
          }),
        }),
      )
      await render(makeProcessTestResource())
      await settleQueries()
      expect(
        host.querySelector('.process-entries [role="alert"]')?.textContent,
      ).toContain('request-entries')
      expect(host.textContent).not.toContain('Sem comentários ainda')
      expect(processService.entries).toHaveBeenCalledTimes(2)
      if (status === 429 || status === 503)
        expect(
          [...host.querySelectorAll<HTMLButtonElement>('button')].find(
            (button) =>
              button.textContent?.includes('Tentar carregar registros'),
          )?.disabled,
        ).toBe(true)
    },
  )

  it.each([403, 404])(
    'removes detail content and cache when entry access returns %i',
    async (status) => {
      vi.mocked(processService.entries).mockRejectedValue(
        new ApiError({
          problem: {
            type: 'access-revoked',
            title: 'Processo indisponível',
            status,
          },
          requestId: null,
          response: new Response(null, { status }),
        }),
      )
      await render(makeProcessTestResource())
      await settleQueries()
      expect(host.textContent).toContain('Processo indisponível')
      expect(host.textContent).not.toContain('Empresa Exemplo')
      expect(
        client.getQueriesData({ queryKey: processQueryKeys.root(scope) }),
      ).toEqual([])
    },
  )

  it('does not repopulate revoked cache when an older command finishes', async () => {
    const process = makeProcessTestResource()
    let complete!: (value: ApiResponse<ProcessResource>) => void
    vi.spyOn(processService, 'transitionTask').mockReturnValue(
      new Promise((resolve) => {
        complete = resolve
      }),
    )
    const { button, onChange } = await render(process)
    await settleQueries()
    await act(async () => button('Concluir').click())
    vi.mocked(processService.entries).mockRejectedValue(
      new ApiError({
        problem: {
          type: 'access-revoked',
          title: 'Processo indisponível',
          status: 403,
        },
        requestId: null,
        response: new Response(null, { status: 403 }),
      }),
    )
    await act(async () => {
      await client.invalidateQueries({
        queryKey: processQueryKeys.entries(scope, process.id),
      })
    })
    await settleQueries()
    await act(async () => complete(response({ ...process, version: 5 })))
    expect(host.textContent).toContain('Processo indisponível')
    expect(onChange).not.toHaveBeenCalled()
    expect(
      client.getQueriesData({ queryKey: processQueryKeys.root(scope) }),
    ).toEqual([])
  })

  it.each(['agendado', 'concluido'] as const)(
    'allows an explicit pending command for a completed task of %s and preserves the returned status',
    async (status) => {
      const completed = {
        s: 'feito' as const,
        por: 'member-1',
        autor: 'Ana',
        em: '2026-10-22T12:00:00Z',
      }
      const process = makeProcessTestResource({
        status,
        concluidoEm: status === 'concluido' ? '2026-10-22T12:00:00Z' : null,
        etapas: [
          {
            t: 'Registro',
            completed: true,
            tasks: [{ id: 'ab3', d: 'fin', txt: 'Contatar cliente' }],
          },
          {
            t: 'Segunda visita',
            espera: 4,
            completed: status === 'concluido',
            tasks: [{ id: 'ab13', d: 'fin', txt: 'Agendar segunda visita' }],
          },
        ],
        tarefas:
          status === 'concluido'
            ? { ab3: completed, ab13: completed }
            : { ab3: completed },
        analysis: {
          currentStage: status === 'concluido' ? null : 1,
          completedTasks: status === 'concluido' ? 2 : 1,
          totalTasks: 2,
          releaseDate: status === 'agendado' ? '2027-02-28' : null,
          waiting: status === 'agendado',
          late: false,
          pendingSectors: [],
        },
        permissions: {
          ...processTestCatalog.permissions,
          reopen: false,
          executeSectors: ['fin'],
          sectors: ['fin'],
        },
      })
      const serverResponse: ProcessResource = {
        ...process,
        status: 'atrasado',
        concluidoEm: null,
        version: 5,
        tarefas: {},
        analysis: {
          ...process.analysis,
          currentStage: 0,
          completedTasks: 0,
          waiting: false,
          late: true,
          pendingSectors: ['fin'],
        },
      }
      const transition = vi
        .spyOn(processService, 'transitionTask')
        .mockResolvedValue(response(serverResponse))
      const { button, onChange } = await render(process)
      const firstStage = host.querySelector<HTMLButtonElement>('.stage-h')!
      if (firstStage.getAttribute('aria-expanded') !== 'true')
        await act(async () => firstStage.click())
      expect(button('Reabrir processo')).toBeUndefined()
      await act(async () => button('Concluída').click())
      expect(transition).not.toHaveBeenCalled()
      await act(async () => button('Reabrir tarefa').click())
      expect(transition).toHaveBeenCalledWith(
        process.id,
        'ab3',
        process.version,
        'pending',
      )
      expect(onChange).toHaveBeenCalledWith(serverResponse)
      expect(host.querySelector('.phead .badge')?.textContent).toBe(
        status === 'agendado' ? 'Aguardando liberação' : 'Concluído',
      )
      await act(async () =>
        root.render(
          <QueryClientProvider client={client}>
            <ProcessDetails
              scope={scope}
              process={serverResponse}
              catalog={processTestCatalog}
              onChange={onChange}
              onClose={vi.fn()}
              onEdit={vi.fn()}
              onDelete={vi.fn()}
            />
          </QueryClientProvider>,
        ),
      )
      expect(host.querySelector('.phead .badge')?.textContent).toBe('Atrasado')
    },
  )
})

async function settleQueries() {
  await act(async () => new Promise((resolve) => setTimeout(resolve, 10)))
}

function pendingDefinition(field: ProcessField): ProcessResource {
  return makeProcessTestResource({
    tipo:
      field === 'honorario'
        ? 'inativa'
        : field === 'altdef'
          ? 'alteracao'
          : 'abertura',
    custo: '100.00',
    pagador: 'cliente',
    parcelas: 1,
    honorario: '100.00',
    honAnterior: '100.00',
    honCobranca: '2027-08-19',
    trab: false,
    regime: 'simples',
    regimeObs: '',
    etapas: [
      {
        t: 'Definições',
        tasks: [
          { id: 'definition', d: 'com', txt: 'Definir dados', campo: field },
        ],
      },
      {
        t: 'Atualização da cobrança',
        tasks: [{ id: 'billing', d: 'fin', txt: 'Atualizar a cobrança' }],
      },
    ],
    responsibleSectors: ['com'],
    analysis: {
      currentStage: 0,
      completedTasks: 0,
      totalTasks: 2,
      releaseDate: null,
      waiting: false,
      late: false,
      pendingSectors: ['com'],
    },
  })
}
