import { NumericInput } from '../shared/NumericInput'
import type { ChangeEvent } from 'react'
import type { CreditoFixo, DespesaVariavel } from '../../types/calculo'
import {
  DEFAULT_ALIQUOTA_CBS_INPUT,
  REDUCAO_OPTIONS,
} from '../../utils/constants'

type Props = {
  creditosFixos: CreditoFixo[]
  despesasVariaveis: DespesaVariavel[]
  handleCreditoFixoChange: (id: number, value: string) => void
  removeCreditoFixo: (id: number) => void
  addCreditoFixo: () => void
  handleDespesaVariavelChange: (
    id: number,
    field: keyof Omit<DespesaVariavel, 'id'>,
    value: string,
  ) => void
  removeDespesaVariavel: (id: number) => void
  addDespesaVariavel: () => void
  aliquotaCBS: string
  reducao: string
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void
}

export function AdvancedOptions({
  creditosFixos,
  despesasVariaveis,
  handleCreditoFixoChange,
  removeCreditoFixo,
  addCreditoFixo,
  handleDespesaVariavelChange,
  removeDespesaVariavel,
  addDespesaVariavel,
  aliquotaCBS,
  reducao,
  onChange,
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
      {/* ===== SEÇÃO 1: CONFIGURAÇÕES TRIBUTÁRIAS ===== */}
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
          Configurações Tributárias
        </h3>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 12,
          }}
        >
          <div className="field">
            <label htmlFor="aliquotaCBS">Alíquota do CBS</label>
            <div className="input-wrapper">
              <NumericInput
                kind="percent"
                className="input"
                id="aliquotaCBS"
                name="aliquotaCBS"
                type="text"
                inputMode="decimal"
                value={aliquotaCBS}
                onChange={onChange}
                placeholder={DEFAULT_ALIQUOTA_CBS_INPUT}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="reducao">Estratégia de Redução</label>
            <div className="input-wrapper">
              <select
                className="select ui-control"
                id="reducao"
                name="reducao"
                value={reducao}
                onChange={onChange}
              >
                {REDUCAO_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* ===== SEÇÃO 2: CRÉDITOS FIXOS ===== */}
      <div
        style={{ paddingBottom: 20, borderBottom: '1px solid var(--border)' }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: '14px',
              fontWeight: 700,
              color: 'var(--color-text-strong)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
            }}
          >
            Créditos Fixos (Despesas Compostas)
          </h3>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {creditosFixos.map((item) => (
            <div
              key={item.id}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr auto',
                gap: 8,
                alignItems: 'center',
                padding: 12,
                border: '1px solid var(--border)',
                borderRadius: 10,
                backgroundColor: 'var(--background)',
              }}
            >
              <NumericInput
                kind="currency"
                aria-label="Valor do crédito fixo"
                className="input"
                type="text"
                inputMode="numeric"
                placeholder="R$ 0,00"
                value={item.valor}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  handleCreditoFixoChange(item.id, e.target.value)
                }
                style={{ fontSize: '14px', padding: '8px 10px' }}
              />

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
            + Adicionar Crédito Fixo
          </button>
        </div>
      </div>

      {/* ===== SEÇÃO 3: DESPESAS VARIÁVEIS ===== */}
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
          Despesas Variáveis (Despesas Compostas)
        </h3>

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
              {/* Linha do valor */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto',
                  gap: 8,
                  alignItems: 'center',
                  marginBottom: 10,
                }}
              >
                <NumericInput
                  kind="currency"
                  aria-label="Valor da despesa variável"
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

              {/* Linha da redução */}
              <div style={{ marginTop: 10 }}>
                <label
                  htmlFor={`reducao-fornecedor-${item.id}`}
                  style={{
                    fontSize: '11px',
                    color: 'var(--color-text-muted)',
                    fontWeight: 500,
                    display: 'block',
                    marginBottom: 6,
                  }}
                >
                  Redução do Fornecedor
                </label>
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
                  style={{ fontSize: '13px', padding: '8px 10px' }}
                >
                  <option value="0">0%</option>
                  <option value="0.3">30%</option>
                  <option value="0.4">40%</option>
                  <option value="0.6">60%</option>
                  <option value="0.7">70%</option>
                  <option value="1">100%</option>
                </select>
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
            + Adicionar Despesa Variável
          </button>
        </div>
      </div>
    </div>
  )
}
