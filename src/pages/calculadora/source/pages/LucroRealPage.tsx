import { useRef, useState, type ChangeEvent } from 'react'
import { CalculoHeader } from '../components/Header'
import { LucroRealForm } from '../components/Forms/LucroRealForm'
import { ResultadoLucroReal } from '../components/ResultGrid/ResultadoLucroReal'
import { AvisosCalculo } from '../components/AvisosCalculo'
import { ResultsPdfButton } from '../components/ResultsPdfButton'
import type {
  CalculoFormState,
  CreditoFixo,
  DespesaVariavel,
  LucroRealResponse,
} from '../types/calculo'
import {
  formatAliquotaPercentInput,
  formatCurrencyInput,
} from '../utils/formatters'
import { DEFAULT_ALIQUOTA_CBS_INPUT } from '../utils/constants'
import { calculoService } from '../services/calculoService'
import { buildLucroRealRequest } from '../utils/payloads'
import './Simulador.css'
import { CalculoFooter } from '../components/Footer'

type Props = {
  canOpenAdmin?: boolean
  onOpenAdmin?: () => void
  onLogout: () => Promise<void>
}

export function LucroRealPage({
  canOpenAdmin = false,
  onOpenAdmin,
  onLogout,
}: Props) {
  const [faturamento, setFaturamento] = useState('')
  const [despesas, setDespesas] = useState('')
  const [compras, setCompras] = useState('')
  const [aliquotaCbs, setAliquotaCbs] = useState(DEFAULT_ALIQUOTA_CBS_INPUT)
  const [reducao, setReducao] = useState('0')
  const [compositeExpensesOpen, setCompositeExpensesOpen] = useState(false)
  const [compositePurchasesOpen, setCompositePurchasesOpen] = useState(false)
  const [faturamentoAvancadoOpen, setFaturamentoAvancadoOpen] = useState(false)

  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [resultado, setResultado] = useState<LucroRealResponse | null>(null)
  const resultsRef = useRef<HTMLDivElement | null>(null)

  const [creditosFixos, setCreditosFixos] = useState<CreditoFixo[]>([
    { id: 1, valor: '', credito: '' },
  ])

  const [despesasVariaveis, setDespesasVariaveis] = useState<DespesaVariavel[]>(
    [{ id: 1, valor: '', reducaoFornecedor: '0' }],
  )
  const [comprasCreditosFixos, setComprasCreditosFixos] = useState<
    CreditoFixo[]
  >([{ id: 1, valor: '', credito: '' }])
  const [comprasVariaveis, setComprasVariaveis] = useState<DespesaVariavel[]>([
    { id: 1, valor: '', reducaoFornecedor: '0' },
  ])
  const [taxSettingsDespesasVariaveis, setTaxSettingsDespesasVariaveis] =
    useState<DespesaVariavel[]>([{ id: 1, valor: '', reducaoFornecedor: '0' }])

  const form: CalculoFormState = {
    faturamento,
    despesas,
    compras,
    rbt12: '',
    anexo: '',
    aliquotaCBS: aliquotaCbs,
    reducao,
    faturamentoTrimestral: '',
    PresuncaoIRPJ: '',
    PresuncaoCSLL: '',
  }

  const monetaryFields = ['faturamento', 'despesas', 'compras']

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target

    if (monetaryFields.includes(name)) {
      const formatted = formatCurrencyInput(value)
      if (name === 'faturamento') setFaturamento(formatted)
      else if (name === 'despesas') setDespesas(formatted)
      else if (name === 'compras') setCompras(formatted)
    } else if (name === 'aliquotaCBS')
      setAliquotaCbs(formatAliquotaPercentInput(value))
    else if (name === 'reducao') setReducao(value)
  }

  const handleCreditoFixoChange = (
    id: number,
    value: string,
    field: keyof Omit<CreditoFixo, 'id'> = 'valor',
  ) => {
    setCreditosFixos((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, [field]: formatCurrencyInput(value) } : c,
      ),
    )
  }

  const addCreditoFixo = () => {
    setCreditosFixos((prev) => [
      ...prev,
      { id: Date.now(), valor: '', credito: '' },
    ])
  }

  const removeCreditoFixo = (id: number) => {
    setCreditosFixos((prev) => prev.filter((c) => c.id !== id))
  }

  const handleDespesaVariavelChange = (
    id: number,
    field: keyof Omit<DespesaVariavel, 'id'>,
    value: string,
  ) => {
    const nextValue = field === 'valor' ? formatCurrencyInput(value) : value
    setDespesasVariaveis((prev) =>
      prev.map((d) => (d.id === id ? { ...d, [field]: nextValue } : d)),
    )
  }

  const addDespesaVariavel = () => {
    setDespesasVariaveis((prev) => [
      ...prev,
      { id: Date.now(), valor: '', reducaoFornecedor: '0' },
    ])
  }

  const removeDespesaVariavel = (id: number) => {
    setDespesasVariaveis((prev) => prev.filter((d) => d.id !== id))
  }

  const handleCompraCreditoFixoChange = (
    id: number,
    value: string,
    field: keyof Omit<CreditoFixo, 'id'> = 'valor',
  ) => {
    setComprasCreditosFixos((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, [field]: formatCurrencyInput(value) } : c,
      ),
    )
  }

  const addCompraCreditoFixo = () => {
    setComprasCreditosFixos((prev) => [
      ...prev,
      { id: Date.now(), valor: '', credito: '' },
    ])
  }

  const removeCompraCreditoFixo = (id: number) => {
    setComprasCreditosFixos((prev) => prev.filter((c) => c.id !== id))
  }

  const handleCompraVariavelChange = (
    id: number,
    field: keyof Omit<DespesaVariavel, 'id'>,
    value: string,
  ) => {
    const nextValue = field === 'valor' ? formatCurrencyInput(value) : value
    setComprasVariaveis((prev) =>
      prev.map((d) => (d.id === id ? { ...d, [field]: nextValue } : d)),
    )
  }

  const addCompraVariavel = () => {
    setComprasVariaveis((prev) => [
      ...prev,
      { id: Date.now(), valor: '', reducaoFornecedor: '0' },
    ])
  }

  const removeCompraVariavel = (id: number) => {
    setComprasVariaveis((prev) => prev.filter((d) => d.id !== id))
  }

  const handleTaxSettingsDespesaVariavelChange = (
    id: number,
    field: keyof Omit<DespesaVariavel, 'id'>,
    value: string,
  ) => {
    const nextValue = field === 'valor' ? formatCurrencyInput(value) : value
    setTaxSettingsDespesasVariaveis((prev) =>
      prev.map((d) => (d.id === id ? { ...d, [field]: nextValue } : d)),
    )
  }

  const addTaxSettingsDespesaVariavel = () => {
    setTaxSettingsDespesasVariaveis((prev) => [
      ...prev,
      { id: Date.now(), valor: '', reducaoFornecedor: '0' },
    ])
  }

  const removeTaxSettingsDespesaVariavel = (id: number) => {
    setTaxSettingsDespesasVariaveis((prev) => prev.filter((d) => d.id !== id))
  }

  const handleSectionChange = (
    section: 'inicio' | 'simplesNacional' | 'lucroPresumido' | 'lucroReal',
  ) => {
    if (section === 'inicio') {
      window.location.hash = '#/app'
    } else if (section === 'simplesNacional') {
      window.location.hash = '#/simples-nacional'
    } else if (section === 'lucroPresumido') {
      window.location.hash = '#/lucro-presumido'
    }
  }

  const handleCalcular = async () => {
    setError(null)

    if (!faturamento) {
      setError('Informe o faturamento.')
      return
    }

    setLoading(true)
    try {
      const payload = buildLucroRealRequest(
        form,
        despesasVariaveis,
        creditosFixos,
        comprasVariaveis,
        comprasCreditosFixos,
        faturamentoAvancadoOpen,
        taxSettingsDespesasVariaveis,
        compositeExpensesOpen,
        compositePurchasesOpen,
      )
      const res = await calculoService.calcularLucroReal(payload)
      setResultado(res)
      setTimeout(() => {
        const secaoResultados = document.getElementById('secao-resultados')
        if (secaoResultados) {
          secaoResultados.scrollIntoView({ behavior: 'smooth' })
        }
      }, 100)
    } catch (err) {
      console.error('Falha ao calcular lucro real:', err)
      setError('Nao foi possivel calcular no momento.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page has-footer">
      <CalculoHeader
        canOpenAdmin={canOpenAdmin}
        onOpenAdmin={onOpenAdmin}
        onLogout={onLogout}
        currentSection="lucroReal"
        onSectionChange={handleSectionChange}
      />
      <div className="page-body">
        <div className="container stack-8">
          <LucroRealForm
            form={form}
            onChange={handleChange}
            compositeExpensesOpen={compositeExpensesOpen}
            setCompositeExpensesOpen={setCompositeExpensesOpen}
            compositePurchasesOpen={compositePurchasesOpen}
            setCompositePurchasesOpen={setCompositePurchasesOpen}
            faturamentoAvancadoOpen={faturamentoAvancadoOpen}
            setFaturamentoAvancadoOpen={setFaturamentoAvancadoOpen}
            error={error}
            loading={loading}
            onCalculate={() => void handleCalcular()}
            creditosFixos={creditosFixos}
            handleCreditoFixoChange={handleCreditoFixoChange}
            addCreditoFixo={addCreditoFixo}
            removeCreditoFixo={removeCreditoFixo}
            despesasVariaveis={despesasVariaveis}
            handleDespesaVariavelChange={handleDespesaVariavelChange}
            addDespesaVariavel={addDespesaVariavel}
            removeDespesaVariavel={removeDespesaVariavel}
            comprasCreditosFixos={comprasCreditosFixos}
            handleCompraCreditoFixoChange={handleCompraCreditoFixoChange}
            addCompraCreditoFixo={addCompraCreditoFixo}
            removeCompraCreditoFixo={removeCompraCreditoFixo}
            comprasVariaveis={comprasVariaveis}
            handleCompraVariavelChange={handleCompraVariavelChange}
            addCompraVariavel={addCompraVariavel}
            removeCompraVariavel={removeCompraVariavel}
            taxSettingsDespesasVariaveis={taxSettingsDespesasVariaveis}
            handleTaxSettingsDespesaVariavelChange={
              handleTaxSettingsDespesaVariavelChange
            }
            addTaxSettingsDespesaVariavel={addTaxSettingsDespesaVariavel}
            removeTaxSettingsDespesaVariavel={removeTaxSettingsDespesaVariavel}
          />

          {resultado && (
            <>
              <div ref={resultsRef} id="secao-resultados" className="stack-8">
                <ResultadoLucroReal calc={resultado.calculos} />
                <AvisosCalculo avisos={resultado.avisos ?? []} />
              </div>
              <ResultsPdfButton
                targetRef={resultsRef}
                fileName="resultados-lucro-real.pdf"
              />
            </>
          )}
        </div>
      </div>
      <CalculoFooter />
    </main>
  )
}
