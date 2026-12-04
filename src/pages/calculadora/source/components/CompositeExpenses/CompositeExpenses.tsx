import { NumericInput } from '../shared/NumericInput'
import type { ChangeEvent } from 'react'
import type { CreditoFixo, DespesaVariavel } from '../../types/calculo'
import { ChevronDown } from 'lucide-react'

type Props = {
  creditosFixos: CreditoFixo[]
  despesasVariaveis: DespesaVariavel[]
  handleCreditoFixoChange: (
    id: number,
    value: string,
    field?: keyof Omit<CreditoFixo, 'id'>,
  ) => void
  removeCreditoFixo: (id: number) => void
  addCreditoFixo: () => void
  handleDespesaVariavelChange: (
    id: number,
    field: keyof Omit<DespesaVariavel, 'id'>,
    value: string,
  ) => void
  removeDespesaVariavel: (id: number) => void
  addDespesaVariavel: () => void
  fixedTitle?: string
  fixedDescription?: string
  fixedAddLabel?: string
  variableTitle?: string
  variableDescription?: string
  variableAddLabel?: string
  variableReductionLabel?: string
  reductionSelectIdPrefix?: string
  detailedFixedCredits?: boolean
  fixedValueLabel?: string
  fixedCreditLabel?: string
}

export function CompositeExpenses({
  creditosFixos,
  despesasVariaveis,
  handleCreditoFixoChange,
  removeCreditoFixo,
  addCreditoFixo,
  handleDespesaVariavelChange,
  removeDespesaVariavel,
  addDespesaVariavel,
  fixedTitle = 'Créditos Fixos de Despesa',
  fixedDescription = '',
  fixedAddLabel = '+ Adicionar Crédito Fixo',
  variableTitle = 'Despesas Variáveis',
  variableDescription = '',
  variableAddLabel = '+ Adicionar Despesa Variável',
  variableReductionLabel = 'Redução do Fornecedor',
  reductionSelectIdPrefix = 'reducao-fornecedor',
  detailedFixedCredits = false,
  fixedValueLabel = 'Valor',
  fixedCreditLabel = 'Credito',
}: Props) {
  return (
    <div
      style={{
        marginTop: 28,
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
      }}
    >
      <div
        style={{ paddingBottom: 20, borderBottom: '1px solid var(--border)' }}
      >
        <h3
          style={{
            margin: '0 0 16px 0',
            fontSize: '14px',
            fontWeight: 700,
            color: 'var(--color-text-strong)',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
          }}
        >
          {fixedTitle}
        </h3>

        <p
          style={{
            margin: '0 0 14px 0',
            fontSize: '12px',
            color: 'var(--color-text-muted)',
          }}
        >
          {fixedDescription}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {creditosFixos.map((item) => (
            <div
              key={item.id}
              style={{
                display: 'grid',
                gridTemplateColumns: detailedFixedCredits
                  ? '1fr 1fr auto'
                  : '1fr auto',
                gap: 8,
                alignItems: detailedFixedCredits ? 'end' : 'center',
                padding: 12,
                border: '1px solid var(--border)',
                borderRadius: 10,
                backgroundColor: 'var(--background)',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {detailedFixedCredits && (
                  <label
                    style={{
                      fontSize: '11px',
                      color: 'var(--color-text-muted)',
                      fontWeight: 500,
                    }}
                  >
                    {fixedValueLabel}
                  </label>
                )}
                <NumericInput
                  kind="currency"
                  aria-label={
                    detailedFixedCredits
                      ? fixedValueLabel
                      : 'Valor do crédito fixo'
                  }
                  className="input"
                  type="text"
                  inputMode="numeric"
                  placeholder="R$ 0,00"
                  value={item.valor}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    handleCreditoFixoChange(item.id, e.target.value, 'valor')
                  }
                  style={{ fontSize: '14px', padding: '8px 10px' }}
                />
              </div>

              {detailedFixedCredits && (
                <div
                  style={{ display: 'flex', flexDirection: 'column', gap: 4 }}
                >
                  <label
                    style={{
                      fontSize: '11px',
                      color: 'var(--color-text-muted)',
                      fontWeight: 500,
                    }}
                  >
                    {fixedCreditLabel}
                  </label>
                  <NumericInput
                    kind="currency"
                    aria-label={fixedCreditLabel}
                    className="input"
                    type="text"
                    inputMode="numeric"
                    placeholder="R$ 0,00"
                    value={item.credito ?? ''}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                      handleCreditoFixoChange(
                        item.id,
                        e.target.value,
                        'credito',
                      )
                    }
                    style={{ fontSize: '14px', padding: '8px 10px' }}
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => removeCreditoFixo(item.id)}
                disabled={creditosFixos.length === 1}
                style={{
                  padding: '8px 12px',
                  border: '1px solid var(--status-error-border)',
                  borderRadius: 6,
                  background: 'var(--status-error-soft-bg)',
                  color: 'var(--status-error-text)',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor:
                    creditosFixos.length === 1 ? 'not-allowed' : 'pointer',
                  opacity: creditosFixos.length === 1 ? 0.5 : 1,
                  transition: '0.2s',
                }}
              >
                Remover
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={addCreditoFixo}
            style={{
              padding: '10px 14px',
              border: '1px solid var(--border)',
              borderRadius: 10,
              background: 'var(--background)',
              color: 'var(--primary)',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              transition: '0.2s',
              marginTop: 4,
            }}
          >
            {fixedAddLabel}
          </button>
        </div>
      </div>

      <div>
        <h3
          style={{
            margin: '0 0 16px 0',
            fontSize: '14px',
            fontWeight: 700,
            color: 'var(--color-text-strong)',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
          }}
        >
          {variableTitle}
        </h3>

        <p
          style={{
            margin: '0 0 14px 0',
            fontSize: '12px',
            color: 'var(--color-text-muted)',
          }}
        >
          {variableDescription}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {despesasVariaveis.map((item) => (
            <div
              key={item.id}
              style={{
                padding: 14,
                border: '1px solid var(--border)',
                borderRadius: 10,
                backgroundColor: 'var(--background)',
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr auto',
                  gap: 8,
                  alignItems: 'end',
                }}
              >
                <div
                  style={{ display: 'flex', flexDirection: 'column', gap: 4 }}
                >
                  <label
                    style={{
                      fontSize: '11px',
                      color: 'var(--color-text-muted)',
                      fontWeight: 500,
                    }}
                  >
                    Valor
                  </label>
                  <NumericInput
                    kind="currency"
                    aria-label={`Valor: ${variableTitle}`}
                    className="input"
                    type="text"
                    inputMode="numeric"
                    placeholder="R$ 0,00"
                    value={item.valor}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                      handleDespesaVariavelChange(
                        item.id,
                        'valor',
                        e.target.value,
                      )
                    }
                    style={{ fontSize: '14px', padding: '8px 10px' }}
                  />
                </div>

                <div
                  style={{ display: 'flex', flexDirection: 'column', gap: 4 }}
                >
                  <label
                    htmlFor={`${reductionSelectIdPrefix}-${item.id}`}
                    style={{
                      fontSize: '11px',
                      color: 'var(--color-text-muted)',
                      fontWeight: 500,
                    }}
                  >
                    {variableReductionLabel}
                  </label>

                  <div style={{ position: 'relative' }}>
                    <select
                      id={`${reductionSelectIdPrefix}-${item.id}`}
                      className="select ui-control"
                      value={item.reducaoFornecedor}
                      onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                        handleDespesaVariavelChange(
                          item.id,
                          'reducaoFornecedor',
                          e.target.value,
                        )
                      }
                      style={{
                        fontSize: '13px',
                        padding: '8px 32px 8px 10px',
                        appearance: 'none',
                        width: '100%',
                      }}
                    >
                      <option value="0">0%</option>
                      <option value="0.3">30%</option>
                      <option value="0.4">40%</option>
                      <option value="0.6">60%</option>
                      <option value="0.7">70%</option>
                      <option value="1">100%</option>
                    </select>

                    <ChevronDown
                      size={14}
                      style={{
                        position: 'absolute',
                        right: 10,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        pointerEvents: 'none',
                        color: 'var(--color-text-muted)',
                      }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => removeDespesaVariavel(item.id)}
                  disabled={despesasVariaveis.length === 1}
                  style={{
                    padding: '8px 12px',
                    border: '1px solid var(--status-error-border)',
                    borderRadius: 6,
                    background: 'var(--status-error-soft-bg)',
                    color: 'var(--status-error-text)',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor:
                      despesasVariaveis.length === 1
                        ? 'not-allowed'
                        : 'pointer',
                    opacity: despesasVariaveis.length === 1 ? 0.5 : 1,
                    transition: '0.2s',
                  }}
                >
                  Remover
                </button>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addDespesaVariavel}
            style={{
              padding: '10px 14px',
              border: '1px solid var(--border)',
              borderRadius: 10,
              background: 'var(--background)',
              color: 'var(--primary)',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              transition: '0.2s',
              marginTop: 4,
            }}
          >
            {variableAddLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
