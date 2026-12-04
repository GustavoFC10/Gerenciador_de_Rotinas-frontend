import Button from '../../../../../components/ui/Button'
import Card from '../../../../../components/ui/Card'
import { NumericInput } from '../shared/NumericInput'
import { useState, type ChangeEvent } from 'react'
import type {
  CalculoFormState,
  CreditoFixo,
  DespesaVariavel,
  PresuncaoIRPJItem,
  PresuncaoCSLLItem,
} from '../../types/calculo'
import { ChevronDown, Settings } from 'lucide-react'
import { TaxSettings } from '../TaxSettings/TaxSettings'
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
  const [presuncaoIRPJFocused, setPresuncaoIRPJFocused] = useState(false)
  const [presuncaoIRPJHovered, setPresuncaoIRPJHovered] = useState(false)
  const [presuncaoCSLLFocused, setPresuncaoCSLLFocused] = useState(false)
  const [presuncaoCSLLHovered, setPresuncaoCSLLHovered] = useState(false)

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
              className="select ui-control"
              name="PresuncaoIRPJ"
              value={irpjOpen ? '' : form.PresuncaoIRPJ}
              onChange={onChange}
              required
              disabled={irpjOpen}
              onFocus={() => setPresuncaoIRPJFocused(true)}
              onBlur={() => setPresuncaoIRPJFocused(false)}
              onMouseEnter={() => setPresuncaoIRPJHovered(true)}
              onMouseLeave={() => setPresuncaoIRPJHovered(false)}
              style={{
                width: '100%',
                padding: '12px 68px 12px 16px',
                border: '1px solid var(--border)',
                borderRadius: 12,
                background: presuncaoIRPJHovered
                  ? 'var(--color-control-hover-bg)'
                  : 'var(--background)',
                color: 'var(--primary)',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer',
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

            {/* Engrenagem */}
            <button
              type="button"
              onClick={() => setIrpjOpen(!irpjOpen)}
              style={{
                position: 'absolute',
                right: 36,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
                color: irpjOpen ? 'var(--primary)' : 'var(--color-text-muted)',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Settings size={14} />
            </button>

            <ChevronDown
              size={18}
              style={{
                position: 'absolute',
                right: 12,
                top: '50%',
                transform: presuncaoIRPJFocused
                  ? 'translateY(-50%) rotate(180deg)'
                  : 'translateY(-50%) rotate(0deg)',
                transition: 'transform 0.2s ease',
                pointerEvents: 'none',
                color: 'var(--primary)',
              }}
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
              className="select ui-control"
              name="PresuncaoCSLL"
              value={csllOpen ? '' : form.PresuncaoCSLL}
              onChange={onChange}
              required
              disabled={csllOpen}
              onFocus={() => setPresuncaoCSLLFocused(true)}
              onBlur={() => setPresuncaoCSLLFocused(false)}
              onMouseEnter={() => setPresuncaoCSLLHovered(true)}
              onMouseLeave={() => setPresuncaoCSLLHovered(false)}
              style={{
                width: '100%',
                padding: '12px 68px 12px 16px',
                border: '1px solid var(--border)',
                borderRadius: 12,
                background: presuncaoCSLLHovered
                  ? 'var(--color-control-hover-bg)'
                  : 'var(--background)',
                color: 'var(--primary)',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                appearance: 'none',
                outline: 'none',
              }}
            >
              <option value="">Presunção CSLL</option>
              <option value="0.12">12%</option>
              <option value="0.32">32%</option>
            </select>

            {/* Engrenagem */}
            <button
              type="button"
              onClick={() => setCsllOpen(!csllOpen)}
              style={{
                position: 'absolute',
                right: 36,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
                color: csllOpen ? 'var(--primary)' : 'var(--color-text-muted)',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <Settings size={14} />
            </button>

            <ChevronDown
              size={18}
              style={{
                position: 'absolute',
                right: 12,
                top: '50%',
                transform: presuncaoCSLLFocused
                  ? 'translateY(-50%) rotate(180deg)'
                  : 'translateY(-50%) rotate(0deg)',
                transition: 'transform 0.2s ease',
                pointerEvents: 'none',
                color: 'var(--primary)',
              }}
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
