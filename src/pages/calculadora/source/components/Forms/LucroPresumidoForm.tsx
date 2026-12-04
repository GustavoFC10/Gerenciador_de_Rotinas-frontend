import Button from '../../../../../components/ui/Button'
import Card from '../../../../../components/ui/Card'
import { NumericInput } from '../shared/NumericInput'
import type { ChangeEvent } from 'react'
import type {
  CalculoFormState,
  CreditoFixo,
  DespesaVariavel,
  PresuncaoIRPJItem,
  PresuncaoCSLLItem,
} from '../../types/calculo'
import { ChevronDown } from 'lucide-react'
import { TaxSettings } from '../TaxSettings/TaxSettings'
import { TaxSettingsButton } from '../TaxSettings/TaxSettingsButton'
import { SettingsToggleButton } from '../shared/SettingsToggleButton'
import { CompositeExpenses } from '../CompositeExpenses/CompositeExpenses'
import { PresuncaoIRPJItemComponent } from '../PresuncaoAvancada/PresuncaoIRPJItem'
import { PresuncaoCSLLItemComponent } from '../PresuncaoAvancada/PresuncaoCSLLItem'

type Props = {
  form: CalculoFormState
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void
  taxSettingsOpen: boolean
  setTaxSettingsOpen: (v: boolean) => void
  faturamentoAvancadoOpen: boolean
  setFaturamentoAvancadoOpen: (v: boolean) => void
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
  taxSettingsDespesasVariaveis: DespesaVariavel[]
  handleTaxSettingsDespesaVariavelChange: (
    id: number,
    field: keyof Omit<DespesaVariavel, 'id'>,
    value: string,
  ) => void
  addTaxSettingsDespesaVariavel: () => void
  removeTaxSettingsDespesaVariavel: (id: number) => void
  creditosFixos: CreditoFixo[]
  handleCreditoFixoChange: (id: number, value: string) => void
  addCreditoFixo: () => void
  removeCreditoFixo: (id: number) => void
  irpjOpen: boolean
  setIrpjOpen: (v: boolean) => void
  irpjItems: PresuncaoIRPJItem[]
  handleIRPJChange: (
    id: number,
    field: keyof Omit<PresuncaoIRPJItem, 'id'>,
    value: string,
  ) => void
  addIRPJItem: () => void
  removeIRPJItem: (id: number) => void
  csllOpen: boolean
  setCsllOpen: (v: boolean) => void
  csllItems: PresuncaoCSLLItem[]
  handleCSLLChange: (
    id: number,
    field: keyof Omit<PresuncaoCSLLItem, 'id'>,
    value: string,
  ) => void
  addCSLLItem: () => void
  removeCSLLItem: (id: number) => void
  error: string | null
  onCalculate: () => void
  loading: boolean
}

export function LucroPresumidoForm({
  form,
  onChange,
  taxSettingsOpen,
  setTaxSettingsOpen,
  faturamentoAvancadoOpen,
  setFaturamentoAvancadoOpen,
  compositeExpensesOpen,
  setCompositeExpensesOpen,
  despesasVariaveis,
  handleDespesaVariavelChange,
  addDespesaVariavel,
  removeDespesaVariavel,
  taxSettingsDespesasVariaveis,
  handleTaxSettingsDespesaVariavelChange,
  addTaxSettingsDespesaVariavel,
  removeTaxSettingsDespesaVariavel,
  creditosFixos,
  handleCreditoFixoChange,
  addCreditoFixo,
  removeCreditoFixo,
  irpjOpen,
  setIrpjOpen,
  irpjItems,
  handleIRPJChange,
  addIRPJItem,
  removeIRPJItem,
  csllOpen,
  setCsllOpen,
  csllItems,
  handleCSLLChange,
  addCSLLItem,
  removeCSLLItem,
  error,
  onCalculate,
  loading,
}: Props) {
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
          <label htmlFor="despesas">Compras/Despesas com crédito de CBS</label>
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
            <SettingsToggleButton
              label="Despesas compostas"
              pressed={compositeExpensesOpen}
              onClick={() => setCompositeExpensesOpen(!compositeExpensesOpen)}
              className="absolute right-1.5 top-1/2 -translate-y-1/2"
            />
          </div>
        </div>
      </div>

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

      <TaxSettingsButton
        open={taxSettingsOpen}
        onClick={() => setTaxSettingsOpen(!taxSettingsOpen)}
      />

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

      <div
        style={{
          marginTop: 20,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 16,
        }}
      >
        {/* Presunção IRPJ */}
        <div>
          <div style={{ position: 'relative' }}>
            <select
              id="PresuncaoIRPJ"
              className="peer select ui-control h-auto bg-[var(--background)] enabled:cursor-pointer enabled:hover:bg-[var(--color-control-hover-bg)]"
              name="PresuncaoIRPJ"
              value={irpjOpen ? '' : form.PresuncaoIRPJ}
              onChange={onChange}
              required
              disabled={irpjOpen}
              style={{
                width: '100%',
                padding: '12px 68px 12px 16px',
                border: '1px solid var(--border)',
                borderRadius: 12,
                color: 'var(--primary)',
                fontWeight: 600,
                fontSize: '14px',
                transition: 'all 0.2s ease',
                appearance: 'none',
                outline: 'none',
              }}
            >
              <option value="">Presunção IRPJ</option>
              <option value="0.016">1,6%</option>
              <option value="0.08">8%</option>
              <option value="0.16">16%</option>
              <option value="0.32">32%</option>
            </select>

            <SettingsToggleButton
              label="Presunção avançada de IRPJ"
              pressed={irpjOpen}
              onClick={() => setIrpjOpen(!irpjOpen)}
              variant="secondary"
              className="absolute right-8 top-1/2 -translate-y-1/2"
            />

            <ChevronDown
              size={18}
              aria-hidden="true"
              className="calculator-select-chevron absolute right-3 top-1/2 -translate-y-1/2 text-[var(--primary)] transition-transform peer-focus:rotate-180 motion-reduce:transition-none"
            />
          </div>

          {irpjOpen && (
            <div
              style={{
                marginTop: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              {irpjItems.map((item) => (
                <PresuncaoIRPJItemComponent
                  key={item.id}
                  item={item}
                  canRemove={irpjItems.length > 1}
                  onChange={handleIRPJChange}
                  onRemove={removeIRPJItem}
                />
              ))}
              <button
                type="button"
                onClick={addIRPJItem}
                style={{
                  padding: '10px 14px',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  background: 'var(--background)',
                  color: 'var(--primary)',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                  marginTop: 4,
                }}
              >
                + Adicionar
              </button>
            </div>
          )}
        </div>

        {/* Presunção CSLL */}
        <div>
          <div style={{ position: 'relative' }}>
            <select
              id="PresuncaoCSLL"
              className="peer select ui-control h-auto bg-[var(--background)] enabled:cursor-pointer enabled:hover:bg-[var(--color-control-hover-bg)]"
              name="PresuncaoCSLL"
              value={csllOpen ? '' : form.PresuncaoCSLL}
              onChange={onChange}
              required
              disabled={csllOpen}
              style={{
                width: '100%',
                padding: '12px 68px 12px 16px',
                border: '1px solid var(--border)',
                borderRadius: 12,
                color: 'var(--primary)',
                fontWeight: 600,
                fontSize: '14px',
                transition: 'all 0.2s ease',
                appearance: 'none',
                outline: 'none',
              }}
            >
              <option value="">Presunção CSLL</option>
              <option value="0.12">12%</option>
              <option value="0.32">32%</option>
            </select>

            <SettingsToggleButton
              label="Presunção avançada de CSLL"
              pressed={csllOpen}
              onClick={() => setCsllOpen(!csllOpen)}
              variant="secondary"
              className="absolute right-8 top-1/2 -translate-y-1/2"
            />

            <ChevronDown
              size={18}
              aria-hidden="true"
              className="calculator-select-chevron absolute right-3 top-1/2 -translate-y-1/2 text-[var(--primary)] transition-transform peer-focus:rotate-180 motion-reduce:transition-none"
            />
          </div>

          {csllOpen && (
            <div
              style={{
                marginTop: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              {csllItems.map((item) => (
                <PresuncaoCSLLItemComponent
                  key={item.id}
                  item={item}
                  canRemove={csllItems.length > 1}
                  onChange={handleCSLLChange}
                  onRemove={removeCSLLItem}
                />
              ))}
              <button
                type="button"
                onClick={addCSLLItem}
                style={{
                  padding: '10px 14px',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  background: 'var(--background)',
                  color: 'var(--primary)',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                  marginTop: 4,
                }}
              >
                + Adicionar
              </button>
            </div>
          )}
        </div>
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
