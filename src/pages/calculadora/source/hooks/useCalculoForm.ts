import { useState, type ChangeEvent } from 'react'
import type {
  CalculoFormState,
  CreditoFixo,
  DespesaVariavel,
} from '../types/calculo'
import {
  formatAliquotaPercentInput,
  formatCurrencyInput,
} from '../utils/formatters'
import { DEFAULT_ALIQUOTA_CBS_INPUT } from '../utils/constants'

const moneyFields = new Set(['faturamento', 'rbt12', 'despesas'])

export function useCalculoForm() {
  const [form, setForm] = useState<CalculoFormState>({
    faturamento: '',
    rbt12: '',
    despesas: '',
    anexo: '',
    reducao: '0',
    aliquotaCBS: DEFAULT_ALIQUOTA_CBS_INPUT,
    faturamentoTrimestral: '',
    PresuncaoIRPJ: '',
    PresuncaoCSLL: '',
    compras: '',
  })
  const [taxSettingsOpen, setTaxSettingsOpen] = useState(false)
  const [compositeExpensesOpen, setCompositeExpensesOpen] = useState(false)
  const [despesasVariaveis, setDespesasVariaveis] = useState<DespesaVariavel[]>(
    [{ id: 1, valor: '', reducaoFornecedor: '0' }],
  )
  const [creditosFixos, setCreditosFixos] = useState<CreditoFixo[]>([
    { id: 1, valor: '' },
  ])

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target

    if (moneyFields.has(name)) {
      const formatted = formatCurrencyInput(value)
      setForm((previous) => ({ ...previous, [name]: formatted }))

      if (name === 'despesas' && compositeExpensesOpen) {
        setDespesasVariaveis((previous) =>
          previous.length
            ? previous.map((item, index) =>
                index === 0 ? { ...item, valor: formatted } : item,
              )
            : [{ id: 1, valor: formatted, reducaoFornecedor: '0' }],
        )
      }

      return
    }

    if (name === 'aliquotaCBS') {
      setForm((previous) => ({
        ...previous,
        [name]: formatAliquotaPercentInput(value),
      }))
      return
    }

    setForm((previous) => ({ ...previous, [name]: value }))
  }

  function handleDespesaVariavelChange(
    id: number,
    field: keyof Omit<DespesaVariavel, 'id'>,
    value: string,
  ) {
    setDespesasVariaveis((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: field === 'valor' ? formatCurrencyInput(value) : value,
            }
          : item,
      ),
    )
  }

  function addDespesaVariavel() {
    setDespesasVariaveis((previous) => [
      ...previous,
      {
        id: previous.length
          ? Math.max(...previous.map((item) => item.id)) + 1
          : 1,
        valor: '',
        reducaoFornecedor: '0',
      },
    ])
  }

  function removeDespesaVariavel(id: number) {
    setDespesasVariaveis((previous) =>
      previous.filter((item) => item.id !== id),
    )
  }

  function handleCreditoFixoChange(id: number, value: string) {
    setCreditosFixos((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, valor: formatCurrencyInput(value) } : item,
      ),
    )
  }

  function addCreditoFixo() {
    setCreditosFixos((previous) => [
      ...previous,
      {
        id: previous.length
          ? Math.max(...previous.map((item) => item.id)) + 1
          : 1,
        valor: '',
      },
    ])
  }

  function removeCreditoFixo(id: number) {
    setCreditosFixos((previous) => previous.filter((item) => item.id !== id))
  }

  function resetAdvancedDefaults() {
    setDespesasVariaveis((previousDespesasVariaveis) => {
      if (!previousDespesasVariaveis.length) {
        return [{ id: 1, valor: form.despesas, reducaoFornecedor: '0' }]
      }

      return previousDespesasVariaveis.map((item, index) =>
        index === 0
          ? { ...item, valor: form.despesas, reducaoFornecedor: '0' }
          : item,
      )
    })
  }

  return {
    form,
    handleChange,
    taxSettingsOpen,
    setTaxSettingsOpen,
    compositeExpensesOpen,
    setCompositeExpensesOpen,
    resetAdvancedDefaults,
    despesasVariaveis,
    handleDespesaVariavelChange,
    addDespesaVariavel,
    removeDespesaVariavel,
    creditosFixos,
    handleCreditoFixoChange,
    addCreditoFixo,
    removeCreditoFixo,
  }
}
