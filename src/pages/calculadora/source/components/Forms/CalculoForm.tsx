import Button from '../../../../../components/ui/Button'
import Card from '../../../../../components/ui/Card'
import { NumericInput } from '../shared/NumericInput'
import { useState, type ChangeEvent } from 'react'
import type {
  CalculoFormState,
  CreditoFixo,
  DespesaVariavel,
} from '../../types/calculo'
import { ChevronDown, Settings } from 'lucide-react'
import { TaxSettings } from '../TaxSettings/TaxSettings'
import { CompositeExpenses } from '../CompositeExpenses/CompositeExpenses'

type Props = {
  form: CalculoFormState
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void
  taxSettingsOpen: boolean
  setTaxSettingsOpen: (v: boolean) => void
  compositeExpensesOpen: boolean
  setCompositeExpensesOpen: (v: boolean) => void
  despesasVariaveis: DespesaVariavel[]
  handleDespesaVariavelChange: (
    id: number,
    field: keyof Omit<DespesaVariavel, 'id'>,
    value: string,
  ) => void
  addDespesaVariavel: () => void
  removeDespesaVariavel: (id: number) => void
  creditosFixos: CreditoFixo[]
  handleCreditoFixoChange: (id: number, value: string) => void
  addCreditoFixo: () => void
  removeCreditoFixo: (id: number) => void
  error: string | null
  onCalculate: () => void
  loading: boolean
}

export function CalculoForm({
  form,
  onChange,
  taxSettingsOpen,
  setTaxSettingsOpen,
  compositeExpensesOpen,
  setCompositeExpensesOpen,
  despesasVariaveis,
  handleDespesaVariavelChange,
  addDespesaVariavel,
  removeDespesaVariavel,
  creditosFixos,
  handleCreditoFixoChange,
  addCreditoFixo,
  removeCreditoFixo,
  error,
  onCalculate,
  loading,
}: Props) {
  // Estados para controlar o visual dinâmico do Select customizado
  const [anexoHovered, setAnexoHovered] = useState(false)
  const [anexoFocused, setAnexoFocused] = useState(false)

  return (
    <Card className="sectionentradas overflow-visible">
      <h2 className="app-section-title">Dados de Entrada</h2>

      <div className="grid-form-4">
        <div className="form-field">
          <label htmlFor="faturamento">Faturamento</label>
          <NumericInput
            kind="currency"
            className="input"
            name="faturamento"
            type="text"
            inputMode="numeric"
            placeholder="R$ 0,00"
            id="faturamento"
            value={form.faturamento}
            onChange={onChange}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="rbt12">RBT12</label>
          <NumericInput
            kind="currency"
            className="input"
            name="rbt12"
            type="text"
            inputMode="numeric"
            placeholder="R$ 0,00"
            id="rbt12"
            value={form.rbt12}
            onChange={onChange}
          />
        </div>

        <div className="form-field">
          <label htmlFor="despesas">Despesas</label>

          {/* Novo container relativo apenas para o input e o botão da engrenagem */}
          <div style={{ position: 'relative', display: 'block' }}>
            <NumericInput
              kind="currency"
              className="input"
              name="despesas"
              type="text"
              inputMode="numeric"
              placeholder="R$ 0,00"
              id="despesas"
              value={form.despesas}
              onChange={onChange}
              style={{ paddingRight: 44, width: '100%' }} // Garante que o input ocupe toda a largura do container
            />
            <button
              type="button"
              onClick={() => setCompositeExpensesOpen(!compositeExpensesOpen)}
              aria-label="Abrir Despesas Compostas"
              style={{
                position: 'absolute',
                top: '50%',
                right: 10,
                transform: 'translateY(-50%)',
                border: 'none',
                background: 'transparent',
                padding: 6,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--primary)',
              }}
            >
              <Settings size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* --- MUDANÇA AQUI: Renderização das Despesas Compostas movida para cima --- */}
      {compositeExpensesOpen && (
        <CompositeExpenses
          creditosFixos={creditosFixos}
          despesasVariaveis={despesasVariaveis}
          handleCreditoFixoChange={handleCreditoFixoChange}
          removeCreditoFixo={removeCreditoFixo}
          addCreditoFixo={addCreditoFixo}
          handleDespesaVariavelChange={handleDespesaVariavelChange}
          removeDespesaVariavel={removeDespesaVariavel}
          addDespesaVariavel={addDespesaVariavel}
        />
      )}

      {/* BOTÃO: Configurações Tributárias (Expansível) */}
      <button
        type="button"
        onClick={() => setTaxSettingsOpen(!taxSettingsOpen)}
        style={{
          marginTop: 24,
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 16px',
          border: '1px solid var(--border)',
          borderRadius: 12,
          background: 'var(--background)',
          color: 'var(--primary)',
          fontWeight: 600,
          fontSize: '14px',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
        }}
        onMouseEnter={(e) => {
          if (e.currentTarget)
            e.currentTarget.style.backgroundColor =
              'var(--color-control-hover-bg)'
        }}
        onMouseLeave={(e) => {
          if (e.currentTarget)
            e.currentTarget.style.backgroundColor = 'var(--background)'
        }}
      >
        <span> Configurações Tributárias</span>
        <ChevronDown
          size={18}
          style={{
            transform: taxSettingsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
          }}
        />
      </button>

      {taxSettingsOpen && (
        <TaxSettings
          aliquotaCBS={form.aliquotaCBS}
          reducao={form.reducao}
          onChange={onChange}
          showGear={false}
        />
      )}

      {/* SELECT CUSTOMIZADO (Identidade visual igual aos botões acima) */}
      <div style={{ marginTop: 20, position: 'relative', width: '100%' }}>
        <select
          id="anexo"
          className="select ui-control"
          name="anexo"
          value={form.anexo}
          onChange={onChange}
          required
          onFocus={() => setAnexoFocused(true)}
          onBlur={() => setAnexoFocused(false)}
          onMouseEnter={() => setAnexoHovered(true)}
          onMouseLeave={() => setAnexoHovered(false)}
          style={{
            width: '100%',
            padding: '12px 40px 12px 16px',
            border: '1px solid var(--border)',
            borderRadius: 12,
            background: anexoHovered
              ? 'var(--color-control-hover-bg)'
              : 'var(--background)',
            color: 'var(--primary)',
            fontWeight: 600,
            fontSize: '14px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            appearance: 'none',
            WebkitAppearance: 'none',
            MozAppearance: 'none',
            outline: 'none',
          }}
        >
          <option value="">Anexo </option>
          <option value="Anexo I - Comercio">Anexo I - Comércio</option>
          <option value="Anexo II - Industria">Anexo II - Indústria</option>
          <option value="Anexo III - Servicos">Anexo III - Serviços</option>
          <option value="Anexo III - Transporte">Anexo III - Transporte</option>
          <option value="Anexo IV - Construcao Civil e Advogados">
            Anexo IV - Construção Civil e Advogados
          </option>
          <option value="Anexo V - Servicos Profissionais">
            Anexo V - Serviços Profissionais
          </option>
        </select>

        <ChevronDown
          size={18}
          style={{
            position: 'absolute',
            right: 16,
            top: '50%',
            transform: anexoFocused
              ? 'translateY(-50%) rotate(180deg)'
              : 'translateY(-50%) rotate(0deg)',
            transition: 'transform 0.2s ease',
            pointerEvents: 'none',
            color: 'var(--primary)',
          }}
        />
      </div>

      {error ? (
        <p style={{ marginTop: 12, color: 'var(--status-error-text)' }}>
          {error}
        </p>
      ) : null}

      <Button
        tone="primary"
        className="mt-5 w-full"
        onClick={onCalculate}
        disabled={loading}
      >
        {loading ? 'Calculando...' : 'Calcular'}
      </Button>
    </Card>
  )
}
