import { NumericInput } from '../shared/NumericInput'
import type { ChangeEvent } from 'react'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { SettingsToggleButton } from '../shared/SettingsToggleButton'
import type { DespesaVariavel } from '../../types/calculo'
import {
  DEFAULT_ALIQUOTA_CBS_INPUT,
  REDUCAO_OPTIONS,
} from '../../utils/constants'

type Props = {
  aliquotaCBS: string
  reducao: string
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void
  despesasVariaveis?: DespesaVariavel[]
  handleDespesaVariavelChange?: (
    id: number,
    field: keyof Omit<DespesaVariavel, 'id'>,
    value: string,
  ) => void
  removeDespesaVariavel?: (id: number) => void
  addDespesaVariavel?: () => void
  showGear?: boolean
  faturamentoAvancadoOpen?: boolean
  onFaturamentoAvancadoOpenChange?: (open: boolean) => void
}

export function TaxSettings({
  aliquotaCBS,
  reducao,
  onChange,
  despesasVariaveis,
  handleDespesaVariavelChange,
  removeDespesaVariavel,
  addDespesaVariavel,
  showGear = true,
  faturamentoAvancadoOpen,
  onFaturamentoAvancadoOpenChange,
}: Props) {
  const [internalDespesasOpen, setInternalDespesasOpen] = useState(false)
  const despesasOpen = faturamentoAvancadoOpen ?? internalDespesasOpen

  function setDespesasOpen(next: boolean) {
    if (onFaturamentoAvancadoOpenChange) {
      onFaturamentoAvancadoOpenChange(next)
      return
    }

    setInternalDespesasOpen(next)
  }

  return (
    <div
      style={{
        marginTop: 28,
        paddingBottom: 20,
        borderBottom: '1px solid var(--border)',
      }}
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
        Configurações Tributárias
      </h3>

      <p
        style={{
          margin: '0 0 14px 0',
          fontSize: '12px',
          color: 'var(--color-text-muted)',
        }}
      >
        Defina os parâmetros que alteram as regras do cálculo
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns:
            'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
          gap: 12,
          width: '100%',
        }}
      >
        <div className="ui-field">
          <label className="ui-field-label font-semibold" htmlFor="aliquotaCBS">
            Alíquota do CBS
          </label>
          <NumericInput
            kind="percent"
            className="font-medium tabular-nums"
            id="aliquotaCBS"
            name="aliquotaCBS"
            value={aliquotaCBS}
            onChange={onChange}
            placeholder={DEFAULT_ALIQUOTA_CBS_INPUT}
          />
        </div>

        <div className="ui-field">
          <label className="ui-field-label font-semibold" htmlFor="reducao">
            Estratégia de Redução
          </label>
          <div className="relative">
            <select
              className={`ui-control appearance-none ${showGear ? 'pr-16' : 'pr-8'}`}
              id="reducao"
              name="reducao"
              value={despesasOpen ? '' : reducao}
              onChange={onChange}
              disabled={despesasOpen}
            >
              <option value="">
                {despesasOpen
                  ? 'Redução por faturamento'
                  : 'Estratégia de Redução'}
              </option>
              {REDUCAO_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {showGear && (
              <SettingsToggleButton
                label="Redução por faturamento"
                pressed={despesasOpen}
                onClick={() => setDespesasOpen(!despesasOpen)}
                variant="secondary"
                className="absolute right-6 top-1/2 -translate-y-1/2"
              />
            )}
            <ChevronDown
              size={14}
              aria-hidden="true"
              className="calculator-select-chevron absolute right-2 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
            />
          </div>
        </div>
      </div>

      {despesasOpen &&
        despesasVariaveis &&
        handleDespesaVariavelChange &&
        removeDespesaVariavel &&
        addDespesaVariavel && (
          <div style={{ marginTop: 16 }}>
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
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                      }}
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
                        aria-label="Valor do faturamento com redução"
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
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                      }}
                    >
                      <label
                        htmlFor={`reducao-fornecedor-${item.id}`}
                        style={{
                          fontSize: '11px',
                          color: 'var(--color-text-muted)',
                          fontWeight: 500,
                        }}
                      >
                        Redução do Fornecedor
                      </label>
                      <div style={{ position: 'relative' }}>
                        <select
                          id={`reducao-fornecedor-${item.id}`}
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
                + Adicionar Novo Valor
              </button>
            </div>
          </div>
        )}
    </div>
  )
}
