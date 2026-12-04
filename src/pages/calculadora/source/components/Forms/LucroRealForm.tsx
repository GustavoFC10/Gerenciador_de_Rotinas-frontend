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
import { CompositeExpenses } from '../CompositeExpenses/CompositeExpenses'
import { TaxSettings } from '../TaxSettings/TaxSettings'

type Props = {
  form: CalculoFormState
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void
  compositeExpensesOpen: boolean
  setCompositeExpensesOpen: (v: boolean) => void
  compositePurchasesOpen: boolean
  setCompositePurchasesOpen: (v: boolean) => void
  faturamentoAvancadoOpen: boolean
  setFaturamentoAvancadoOpen: (v: boolean) => void
  despesasVariaveis: DespesaVariavel[]
  handleDespesaVariavelChange: (
    id: number,
    field: keyof Omit<DespesaVariavel, 'id'>,
    value: string,
  ) => void
  addDespesaVariavel: () => void
  removeDespesaVariavel: (id: number) => void
  comprasCreditosFixos: CreditoFixo[]
  handleCompraCreditoFixoChange: (
    id: number,
    value: string,
    field?: keyof Omit<CreditoFixo, 'id'>,
  ) => void
  addCompraCreditoFixo: () => void
  removeCompraCreditoFixo: (id: number) => void
  comprasVariaveis: DespesaVariavel[]
  handleCompraVariavelChange: (
    id: number,
    field: keyof Omit<DespesaVariavel, 'id'>,
    value: string,
  ) => void
  addCompraVariavel: () => void
  removeCompraVariavel: (id: number) => void
  taxSettingsDespesasVariaveis: DespesaVariavel[]
  handleTaxSettingsDespesaVariavelChange: (
    id: number,
    field: keyof Omit<DespesaVariavel, 'id'>,
    value: string,
  ) => void
  addTaxSettingsDespesaVariavel: () => void
  removeTaxSettingsDespesaVariavel: (id: number) => void
  creditosFixos: CreditoFixo[]
  handleCreditoFixoChange: (
    id: number,
    value: string,
    field?: keyof Omit<CreditoFixo, 'id'>,
  ) => void
  addCreditoFixo: () => void
  removeCreditoFixo: (id: number) => void
  error: string | null
  onCalculate: () => void
  loading: boolean
}

export function LucroRealForm({
  form,
  onChange,
  compositeExpensesOpen,
  setCompositeExpensesOpen,
  compositePurchasesOpen,
  setCompositePurchasesOpen,
  faturamentoAvancadoOpen,
  setFaturamentoAvancadoOpen,
  despesasVariaveis,
  handleDespesaVariavelChange,
  addDespesaVariavel,
  removeDespesaVariavel,
  comprasCreditosFixos,
  handleCompraCreditoFixoChange,
  addCompraCreditoFixo,
  removeCompraCreditoFixo,
  comprasVariaveis,
  handleCompraVariavelChange,
  addCompraVariavel,
  removeCompraVariavel,
  taxSettingsDespesasVariaveis,
  handleTaxSettingsDespesaVariavelChange,
  addTaxSettingsDespesaVariavel,
  removeTaxSettingsDespesaVariavel,
  creditosFixos,
  handleCreditoFixoChange,
  addCreditoFixo,
  removeCreditoFixo,
  error,
  onCalculate,
  loading,
}: Props) {
  const [taxSettingsOpen, setTaxSettingsOpen] = useState(false)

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
          <label htmlFor="compras">Compras com crédito de CBS</label>
          <div style={{ position: 'relative', display: 'block' }}>
            <NumericInput
              kind="currency"
              className="input"
              name="compras"
              type="text"
              inputMode="numeric"
              placeholder="R$ 0,00"
              id="compras"
              value={compositePurchasesOpen ? '' : form.compras}
              onChange={onChange}
              readOnly={compositePurchasesOpen}
              style={{ paddingRight: 44, width: '100%' }}
            />
            <button
              type="button"
              onClick={() => setCompositePurchasesOpen(!compositePurchasesOpen)}
              aria-label="Abrir Compras Compostas"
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

        <div className="form-field">
          <label htmlFor="despesas">Despesas com crédito de CBS</label>
          <div style={{ position: 'relative', display: 'block' }}>
            <NumericInput
              kind="currency"
              className="input"
              name="despesas"
              type="text"
              inputMode="numeric"
              placeholder="R$ 0,00"
              id="despesas"
              value={compositeExpensesOpen ? '' : form.despesas}
              onChange={onChange}
              readOnly={compositeExpensesOpen}
              style={{ paddingRight: 44, width: '100%' }}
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

      {(compositePurchasesOpen || compositeExpensesOpen) && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
            gap: 24,
          }}
        >
          {compositePurchasesOpen && (
            <CompositeExpenses
              creditosFixos={comprasCreditosFixos}
              despesasVariaveis={comprasVariaveis}
              handleCreditoFixoChange={handleCompraCreditoFixoChange}
              removeCreditoFixo={removeCompraCreditoFixo}
              addCreditoFixo={addCompraCreditoFixo}
              handleDespesaVariavelChange={handleCompraVariavelChange}
              removeDespesaVariavel={removeCompraVariavel}
              addDespesaVariavel={addCompraVariavel}
              fixedTitle="Créditos Fixos de Compras"
              fixedDescription=""
              fixedAddLabel="+ Adicionar Crédito Fixo de Compra"
              variableTitle="Compras Variáveis"
              variableDescription=""
              variableAddLabel="+ Adicionar Compra Variável"
              reductionSelectIdPrefix="reducao-fornecedor-compra"
              detailedFixedCredits
              fixedValueLabel="Valor da compra"
              fixedCreditLabel="Credito"
            />
          )}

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
              detailedFixedCredits
              fixedValueLabel="Valor da despesa"
              fixedCreditLabel="Credito"
            />
          )}
        </div>
      )}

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
          e.currentTarget.style.backgroundColor =
            'var(--color-control-hover-bg)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'var(--background)'
        }}
      >
        <span>Configurações Tributárias</span>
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
          faturamentoAvancadoOpen={faturamentoAvancadoOpen}
          onFaturamentoAvancadoOpenChange={setFaturamentoAvancadoOpen}
          despesasVariaveis={taxSettingsDespesasVariaveis}
          handleDespesaVariavelChange={handleTaxSettingsDespesaVariavelChange}
          removeDespesaVariavel={removeTaxSettingsDespesaVariavel}
          addDespesaVariavel={addTaxSettingsDespesaVariavel}
        />
      )}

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
