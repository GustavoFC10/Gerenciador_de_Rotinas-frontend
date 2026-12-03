import { useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  useProcessAlert,
  useProcessAlerts,
} from '../../hooks/useProcessCommunications'
import { processQueryKeys } from '../../query/processQueryKeys'
import type { OrganizationQueryScope } from '../../query/queryKeys'
import { isApiError } from '../../services/httpClient'
import { processService } from '../../services/processService'
import type {
  AlertRecipient,
  PreparedProcessAlert,
  ProcessAlert,
  ProcessAlertFilters,
  ProcessCatalog,
  ProcessSector,
} from '../../types/processes'
import { getErrorPresentation } from '../../utils/apiErrors'
import {
  formatProcessDate,
  formatProcessName,
} from '../../utils/processPresentation'
import ProcessIcon from './ProcessIcon'
import ProcessQueryError from './ProcessQueryError'
import ProcessRecipientSelector from './ProcessRecipientSelector'
import '../../styles/process-alerts.css'

interface Props {
  scope: OrganizationQueryScope
  catalog: ProcessCatalog
  timeZone?: string
  onOpen: (processId: string) => void
  onUnavailable?: (error: unknown) => void
}

const statusLabels = {
  pending: 'Pendente',
  sent: 'Envio declarado',
  resolved: 'Situação encerrada',
} as const

function alertProcessName(catalog: ProcessCatalog, alert: ProcessAlert) {
  // A API de avisos fornece o código com a sigla do tipo como prefixo.
  const [sigla] = alert.codigo.split('-', 1)
  const tipo = catalog.types.find((type) => type.sigla === sigla)?.id
  return formatProcessName(catalog, { tipo, empresa: alert.empresa })
}

export default function ProcessAlerts(props: Props) {
  if (!props.catalog.permissions.create)
    return (
      <div className="panel empty">
        <h1>Acesso restrito</h1>
        <p>Avisos por e-mail disponíveis somente para a Diretoria.</p>
      </div>
    )
  return (
    <AuthorizedAlerts
      key={`${props.scope.organizationId}:${props.scope.membershipId}`}
      {...props}
    />
  )
}

function AuthorizedAlerts({
  scope,
  catalog,
  timeZone,
  onOpen,
  onUnavailable,
}: Props) {
  const client = useQueryClient()
  const [status, setStatus] = useState<ProcessAlertFilters['status']>('pending')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState('')
  const [mobileDetail, setMobileDetail] = useState(false)
  const detailRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const focusDetail = useRef(false)
  const focusList = useRef(false)
  const [denied, setDenied] = useState<unknown>(null)
  const alerts = useProcessAlerts(
    scope,
    { status, kind: 'overdue', page, pageSize: 50 },
    !denied,
  )
  const detail = useProcessAlert(scope, selectedId, !!selectedId && !denied)
  const error = denied ?? alerts.error
  const accessError = alerts.error ?? detail.error
  useEffect(() => {
    if (focusDetail.current && detail.data && !detail.error) {
      focusDetail.current = false
      detailRef.current?.focus()
      if (window.matchMedia?.('(max-width: 760px)').matches)
        detailRef.current?.scrollIntoView?.({ block: 'start' })
    }
    if (focusList.current && !mobileDetail) {
      focusList.current = false
      listRef.current
        ?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
        ?.focus()
    }
  }, [detail.data, detail.error, mobileDetail])
  useEffect(() => {
    if (!isApiError(accessError) || accessError.status !== 403) return
    setDenied(accessError)
    setSelectedId('')
    for (const queryKey of [
      processQueryKeys.alerts(scope),
      processQueryKeys.alert(scope, '').slice(0, -1),
      processQueryKeys.alertRecipients(scope),
    ]) {
      void client.cancelQueries({ queryKey })
      client.removeQueries({ queryKey })
    }
    onUnavailable?.(accessError)
  }, [accessError, client, onUnavailable, scope])
  function restrict(error: unknown) {
    setDenied(error)
    setSelectedId('')
    for (const queryKey of [
      processQueryKeys.alerts(scope),
      processQueryKeys.alert(scope, '').slice(0, -1),
      processQueryKeys.alertRecipients(scope),
    ]) {
      void client.cancelQueries({ queryKey })
      client.removeQueries({ queryKey })
    }
    onUnavailable?.(error)
  }
  return (
    <section className="process-alerts">
      <div className="lhead">
        <div className="tt">
          <h1>Avisos por e-mail</h1>
          <p>
            Prepare o texto, envie pelo seu canal de e-mail e declare o envio.
          </p>
        </div>
        {!error && alerts.data && (
          <span className="process-alert-count">
            {alerts.data.count} avisos
          </span>
        )}
      </div>
      <div className="process-alert-filters panel">
        <label>
          Situação
          <select
            value={status ?? ''}
            onChange={(event) => {
              setStatus(
                (event.target.value ||
                  undefined) as ProcessAlertFilters['status'],
              )
              setPage(1)
            }}
          >
            <option value="pending">Pendentes</option>
            <option value="sent">Envio declarado</option>
            <option value="resolved">Situação encerrada</option>
            <option value="">Todo o histórico</option>
          </select>
        </label>
        <button
          className="btn"
          aria-label="Atualizar avisos"
          disabled={!!denied || alerts.isFetching}
          onClick={() => void alerts.refetch()}
        >
          <ProcessIcon name="refresh" size={16} />
          Atualizar
        </button>
      </div>
      {error ? (
        <ProcessQueryError
          title="Não foi possível carregar avisos"
          error={error}
          retry={() => {
            setDenied(null)
            void alerts.refetch()
          }}
        />
      ) : alerts.isPending ? (
        <div className="panel empty" role="status">
          Carregando avisos…
        </div>
      ) : (
        <div
          className={`process-alert-grid ${mobileDetail ? 'process-alert-show-detail' : ''}`}
        >
          <div className="panel process-alert-list" ref={listRef}>
            {alerts.data?.results.length === 0 && (
              <p className="empty">Nenhum aviso nesta consulta.</p>
            )}
            {alerts.data?.results.map((alert) => (
              <button
                className="process-alert-row"
                key={alert.id}
                aria-pressed={selectedId === alert.id}
                onClick={() => {
                  focusDetail.current = true
                  setSelectedId(alert.id)
                  setMobileDetail(true)
                }}
              >
                <span className={`process-alert-status ${alert.status}`}>
                  {statusLabels[alert.status]}
                </span>
                <strong>{alertProcessName(catalog, alert)}</strong>
                <span>
                  {alert.kind === 'leggacy'
                    ? 'Retorno da Leggacy'
                    : 'Processo em atraso'}
                </span>
                <small>
                  Criado em {formatProcessDate(alert.createdAt, timeZone)}
                </small>
                <span className="process-alert-row-action">
                  {alert.status === 'pending'
                    ? 'Selecionar destinatários'
                    : 'Consultar aviso'}
                  <ProcessIcon name="chevr" size={15} />
                </span>
              </button>
            ))}
            {alerts.data && (
              <AlertPagination
                page={page}
                count={alerts.data.count}
                previous={!!alerts.data.previous}
                next={!!alerts.data.next}
                onPage={setPage}
              />
            )}
          </div>
          <div
            className="process-alert-detail"
            ref={detailRef}
            tabIndex={-1}
            aria-label="Detalhe do aviso"
          >
            <button
              className="btn process-alert-back"
              type="button"
              onClick={() => {
                focusList.current = true
                setMobileDetail(false)
              }}
            >
              <ProcessIcon name="chevr" size={15} />
              Voltar aos avisos
            </button>
            {!selectedId ? (
              <div className="panel empty">
                <ProcessIcon name="inbox" />
                <p>Selecione um aviso para consultar ou preparar o envio.</p>
              </div>
            ) : detail.error ? (
              <ProcessQueryError
                error={detail.error}
                title="Aviso indisponível"
                retry={() => void detail.refetch()}
              />
            ) : !detail.data ? (
              <div className="panel empty" role="status">
                Carregando aviso…
              </div>
            ) : (
              <AlertEditor
                key={selectedId}
                scope={scope}
                alert={detail.data}
                processName={alertProcessName(catalog, detail.data)}
                timeZone={timeZone}
                onOpen={onOpen}
                onForbidden={restrict}
              />
            )}
          </div>
        </div>
      )}
    </section>
  )
}

function AlertEditor({
  scope,
  alert,
  processName,
  timeZone,
  onOpen,
  onForbidden,
}: {
  scope: OrganizationQueryScope
  alert: ProcessAlert
  processName: string
  timeZone?: string
  onOpen: (processId: string) => void
  onForbidden: (error: unknown) => void
}) {
  const client = useQueryClient()
  const [sectors, setSectors] = useState<ProcessSector[]>(() =>
    alert.selectedSectors.length
      ? alert.selectedSectors
      : [...alert.defaultSectors],
  )
  const [memberIds, setMemberIds] = useState<string[]>(() => [
    ...alert.selectedMemberIds,
  ])
  const [prepared, setPrepared] = useState<PreparedProcessAlert | null>(null)
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState<'prepare' | 'copy' | 'declare' | null>(null)
  const [error, setError] = useState<unknown>(null)
  const [notice, setNotice] = useState('')
  const [retryUntil, setRetryUntil] = useState(0)
  const [waiting, setWaiting] = useState(false)
  const alive = useRef(true)
  const operation = useRef(false)
  const currentAlert = useRef(alert)
  currentAlert.current = alert
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])
  useEffect(() => {
    if (!retryUntil) return
    setWaiting(Date.now() < retryUntil)
    const timer = setInterval(() => {
      const remaining = Date.now() < retryUntil
      setWaiting(remaining)
      if (!remaining) clearInterval(timer)
    }, 1000)
    return () => clearInterval(timer)
  }, [retryUntil])
  const pending = alert.status === 'pending'
  const preparationCurrent = !!prepared && prepared.version === alert.version
  const processReference = `Processo: ${alert.codigo}`
  const displayedBody = (
    preparationCurrent ? prepared.body : alert.body
  ).replace(/^Processo: [^\r\n]+/m, (line) =>
    line === processReference || line.startsWith(`${processReference} · `)
      ? `Processo: ${processName}`
      : line,
  )
  const disabled = !!busy || waiting

  function editSelection() {
    setPrepared(null)
    setCopied(false)
    setError(null)
    setNotice(
      'Seleção alterada. Prepare e copie o texto novamente antes de declarar o envio.',
    )
  }
  async function failure(cause: unknown) {
    if (!alive.current) return
    setError(cause)
    setPrepared(null)
    setCopied(false)
    const delay = getErrorPresentation(cause).retryAfterSeconds
    if (delay) {
      setRetryUntil(Date.now() + delay * 1000)
      setWaiting(true)
    }
    if (isApiError(cause) && cause.status === 403) {
      onForbidden(cause)
      return
    }
    if (isApiError(cause) && [404, 409].includes(cause.status)) {
      await client.invalidateQueries({
        queryKey: processQueryKeys.alert(scope, alert.id),
      })
      if (!alive.current) return
      if (cause.status === 409)
        setNotice(
          'O aviso foi atualizado. Sua seleção foi preservada; revise os dados, prepare e copie o texto novamente.',
        )
    }
  }
  async function prepare() {
    if (operation.current || currentAlert.current.status !== 'pending') return
    operation.current = true
    setBusy('prepare')
    setError(null)
    setNotice('')
    setPrepared(null)
    setCopied(false)
    const version = alert.version
    try {
      const response = await processService.prepareAlert(alert.id, {
        version,
        sectors,
        memberIds,
      })
      if (!alive.current) return
      if (
        currentAlert.current.version !== version ||
        currentAlert.current.status !== 'pending'
      ) {
        setNotice(
          'O aviso foi atualizado. Revise os dados e prepare o texto novamente.',
        )
        return
      }
      setPrepared(response.data)
      setNotice(
        'Destinatários conferidos. Copie o texto e envie pelo seu canal de e-mail.',
      )
    } catch (cause) {
      await failure(cause)
    } finally {
      operation.current = false
      if (alive.current) setBusy(null)
    }
  }
  async function copy() {
    if (!preparationCurrent || operation.current) return
    operation.current = true
    setBusy('copy')
    setError(null)
    try {
      if (!navigator.clipboard?.writeText)
        throw new Error(
          'Não foi possível acessar a área de transferência. Verifique as permissões do navegador.',
        )
      await navigator.clipboard.writeText(prepared.copyText)
      if (!alive.current) return
      if (
        currentAlert.current.version === prepared.version &&
        currentAlert.current.status === 'pending'
      ) {
        setCopied(true)
        setNotice(
          'Texto copiado. Após enviar o e-mail pelo seu canal, declare o envio realizado.',
        )
      }
    } catch (cause) {
      if (alive.current) {
        setError(cause)
        setCopied(false)
      }
    } finally {
      operation.current = false
      if (alive.current) setBusy(null)
    }
  }
  async function declare() {
    if (
      !preparationCurrent ||
      !copied ||
      operation.current ||
      currentAlert.current.status !== 'pending'
    )
      return
    operation.current = true
    setBusy('declare')
    setError(null)
    try {
      const response = await processService.declareAlertSent(alert.id, {
        version: alert.version,
        sectors,
        memberIds,
      })
      if (!alive.current) return
      await client.cancelQueries({
        queryKey: processQueryKeys.alert(scope, alert.id),
      })
      if (!alive.current) return
      client.setQueryData(
        processQueryKeys.alert(scope, alert.id),
        response.data,
      )
      setPrepared(null)
      setCopied(false)
      setNotice(
        'Envio declarado. Os destinatários e o conteúdo foram registrados no histórico.',
      )
      await client.invalidateQueries({
        queryKey: processQueryKeys.alerts(scope),
      })
      if (!alive.current) return
      await client.invalidateQueries({
        queryKey: processQueryKeys.alert(scope, alert.id),
      })
      if (!alive.current) return
      await client.invalidateQueries({
        queryKey: processQueryKeys.entries(scope, alert.processId),
      })
    } catch (cause) {
      await failure(cause)
    } finally {
      operation.current = false
      if (alive.current) setBusy(null)
    }
  }

  return (
    <article className="panel process-alert-editor">
      <header>
        <span className={`process-alert-status ${alert.status}`}>
          {statusLabels[alert.status]}
        </span>
        <h2>{processName}</h2>
        <p>
          {alert.kind === 'leggacy'
            ? 'Retorno da Leggacy'
            : 'Processo em atraso'}
        </p>
        <button className="btn sm" onClick={() => onOpen(alert.processId)}>
          Abrir processo
          <ProcessIcon name="arrow" size={16} />
        </button>
      </header>
      <dl className="process-alert-dates">
        <div>
          <dt>Criado em</dt>
          <dd>{alertTimestamp(alert.createdAt, timeZone)}</dd>
        </div>
        {alert.sentAt && (
          <div>
            <dt>Envio declarado em</dt>
            <dd>
              {alertTimestamp(alert.sentAt, timeZone)} ·{' '}
              {alert.sentBy || 'Autor não informado'}
            </dd>
          </div>
        )}
        {alert.resolvedAt && (
          <div>
            <dt>Situação encerrada em</dt>
            <dd>{alertTimestamp(alert.resolvedAt, timeZone)}</dd>
          </div>
        )}
      </dl>
      {pending && (
        <section
          className="process-alert-recipient-section"
          aria-label="Seleção de destinatários"
        >
          <h3>Quem deve receber este aviso?</h3>
          <ProcessRecipientSelector
            scope={scope}
            sectors={sectors}
            memberIds={memberIds}
            disabled={disabled}
            onForbidden={onForbidden}
            onChange={(selection) => {
              editSelection()
              setSectors(selection.sectors)
              setMemberIds(selection.memberIds)
            }}
          />
        </section>
      )}
      <details
        className="process-alert-email"
        open={preparationCurrent || !pending}
      >
        <summary>Assunto e mensagem do aviso</summary>
        <h3>Assunto</h3>
        <p>{preparationCurrent ? prepared.subject : alert.subject}</p>
        <h3>Mensagem</h3>
        <pre>{displayedBody}</pre>
      </details>
      {pending ? (
        <>
          {preparationCurrent && (
            <Recipients
              recipients={prepared.recipients}
              title="Destinatários efetivos"
            />
          )}
          {prepared && !preparationCurrent && (
            <p role="status">
              O aviso foi atualizado. Prepare e copie o texto novamente.
            </p>
          )}
          <div className="process-alert-actions">
            <button
              className="btn"
              disabled={disabled || (!sectors.length && !memberIds.length)}
              onClick={() => void prepare()}
            >
              {busy === 'prepare' ? 'Preparando…' : 'Preparar texto'}
            </button>
            <button
              className="btn"
              disabled={disabled || !preparationCurrent}
              onClick={() => void copy()}
            >
              {busy === 'copy' ? 'Copiando…' : 'Copiar texto do e-mail'}
            </button>
            <button
              className="btn primary"
              disabled={disabled || !preparationCurrent || !copied}
              onClick={() => void declare()}
            >
              {busy === 'declare' ? 'Registrando…' : 'Declarar envio realizado'}
            </button>
          </div>
          <p className="process-alert-manual-note">
            A declaração registra o envio manual informado pela Diretoria. Não
            comprova a entrega do e-mail.
          </p>
        </>
      ) : (
        <Recipients
          recipients={alert.recipients}
          title="Destinatários registrados"
        />
      )}
      {!!error && (
        <div role="alert" className="err-msg">
          {getErrorPresentation(error).message}
          {getErrorPresentation(error).supportReference && (
            <p>{getErrorPresentation(error).supportReference}</p>
          )}
          {waiting && (
            <p>Aguarde o prazo informado antes de tentar novamente.</p>
          )}
        </div>
      )}
      {notice && (
        <p role="status" className="process-alert-notice">
          {notice}
        </p>
      )}
    </article>
  )
}

function alertTimestamp(value: string, timeZone = 'America/Sao_Paulo') {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleString('pt-BR', {
        timeZone,
        dateStyle: 'short',
        timeStyle: 'short',
      })
}

function Recipients({
  recipients,
  title,
}: {
  recipients: AlertRecipient[]
  title: string
}) {
  return (
    <div className="process-alert-effective-recipients">
      <h3>{title}</h3>
      {recipients.length ? (
        <ul>
          {recipients.map((recipient) => (
            <li key={recipient.memberId}>
              {recipient.name} <span>{recipient.email}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p>Nenhum destinatário registrado.</p>
      )}
    </div>
  )
}

function AlertPagination({
  page,
  count,
  previous,
  next,
  onPage,
  label = 'avisos',
}: {
  page: number
  count: number
  previous: boolean
  next: boolean
  onPage: (page: number) => void
  label?: string
}) {
  return (
    <nav
      className="process-alert-pagination"
      aria-label={`Paginação de ${label}`}
    >
      <button
        className="btn sm"
        aria-label={`Página anterior de ${label}`}
        disabled={!previous}
        onClick={() => onPage(page - 1)}
      >
        Anterior
      </button>
      <span>
        Página {page} · {count} {label}
      </span>
      <button
        className="btn sm"
        aria-label={`Próxima página de ${label}`}
        disabled={!next}
        onClick={() => onPage(page + 1)}
      >
        Próxima
      </button>
    </nav>
  )
}
