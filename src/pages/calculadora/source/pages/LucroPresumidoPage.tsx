import { useRef, useState, type ChangeEvent } from 'react'
import { CalculoHeader } from '../components/Header'
import { LucroPresumidoForm } from '../components/Forms/LucroPresumidoForm'
import { ResultadoLucroPresumido } from '../components/ResultGrid/ResultadoLucroPresumido'
import { ReportForm } from '../components/Forms/ReportForm'
import { AvisosCalculo } from '../components/AvisosCalculo'
import { useReportForm } from '../hooks/useReportForm'
import { ResultsPdfButton } from '../components/ResultsPdfButton'
import type {
  CalculoFormState,
  CreditoFixo,
  DespesaVariavel,
  GerarRelatorioRequest,
  LucroPresumidoResponse,
  PresuncaoIRPJItem,
  PresuncaoCSLLItem,
} from '../types/calculo'
import {
  formatAliquotaPercentInput,
  formatCurrencyInput,
} from '../utils/formatters'
import { DEFAULT_ALIQUOTA_CBS_INPUT } from '../utils/constants'
import { buildLucroPresumidoRequest } from '../utils/payloads'
import { calculoService } from '../services/calculoService'
import './Simulador.css'
import { CalculoFooter } from '../components/Footer'

type Props = {
  canOpenAdmin?: boolean
  onOpenAdmin?: () => void
  onLogout: () => Promise<void>
}

export function LucroPresumidoPage({
  canOpenAdmin = false,
  onOpenAdmin,
  onLogout,
}: Props) {
  const [faturamento, setFaturamento] = useState('')
  const [despesas, setDespesas] = useState('')
  const [reducao, setReducao] = useState('0')
  const [aliquotaCbs, setAliquotaCbs] = useState(DEFAULT_ALIQUOTA_CBS_INPUT)

  const [taxSettingsOpen, setTaxSettingsOpen] = useState(false)
  const [compositeExpensesOpen, setCompositeExpensesOpen] = useState(false)
  const [faturamentoAvancadoOpen, setFaturamentoAvancadoOpen] = useState(false)

  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [reportLoading, setReportLoading] = useState(false)
  const [reportMessage, setReportMessage] = useState<string | null>(null)
  const [resultado, setResultado] = useState<LucroPresumidoResponse | null>(
    null,
  )
  const { reportForm, handleReportChange } = useReportForm()
  const resultsRef = useRef<HTMLDivElement | null>(null)

  // IRPJ advanced state
  const [irpjOpen, setIrpjOpen] = useState(false)
  const [irpjItems, setIrpjItems] = useState<PresuncaoIRPJItem[]>([
    { id: 1, valor: '', reducao: '0.08' },
  ])

  // CSLL advanced state
  const [csllOpen, setCsllOpen] = useState(false)
  const [csllItems, setCsllItems] = useState<PresuncaoCSLLItem[]>([
    { id: 1, valor: '', reducao: '0.12' },
  ])

  const handleIRPJChange = (
    id: number,
    field: keyof Omit<PresuncaoIRPJItem, 'id'>,
    value: string,
  ) => {
    const nextValue = field === 'valor' ? formatCurrencyInput(value) : value
    setIrpjItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, [field]: nextValue } : item,
      ),
    )
  }
  const addIRPJItem = () =>
    setIrpjItems((prev) => [
      ...prev,
      { id: Date.now(), valor: '', reducao: '0.08' },
    ])
  const removeIRPJItem = (id: number) =>
    setIrpjItems((prev) => prev.filter((item) => item.id !== id))

  const handleCSLLChange = (
    id: number,
    field: keyof Omit<PresuncaoCSLLItem, 'id'>,
    value: string,
  ) => {
    const nextValue = field === 'valor' ? formatCurrencyInput(value) : value
    setCsllItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, [field]: nextValue } : item,
      ),
    )
  }
  const addCSLLItem = () =>
    setCsllItems((prev) => [
      ...prev,
      { id: Date.now(), valor: '', reducao: '0.12' },
    ])
  const removeCSLLItem = (id: number) =>
    setCsllItems((prev) => prev.filter((item) => item.id !== id))

  const [creditosFixos, setCreditosFixos] = useState<CreditoFixo[]>([
    { id: 1, valor: '' },
  ])

  const [despesasVariaveis, setDespesasVariaveis] = useState<DespesaVariavel[]>(
    [{ id: 1, valor: '', reducaoFornecedor: '0' }],
  )
  const [taxSettingsDespesasVariaveis, setTaxSettingsDespesasVariaveis] =
    useState<DespesaVariavel[]>([{ id: 1, valor: '', reducaoFornecedor: '0' }])

  const [faturamentoTrimestral, setFaturamentoTrimestral] = useState('')
  const [presuncaoIRPJ, setPresuncaoIRPJ] = useState('0.08')
  const [presuncaoCSLL, setPresuncaoCSLL] = useState('0.12')

  const form: CalculoFormState = {
    faturamento,
    despesas,
    rbt12: '',
    anexo: '',
    aliquotaCBS: aliquotaCbs,
    reducao,
    faturamentoTrimestral,
    PresuncaoIRPJ: presuncaoIRPJ,
    PresuncaoCSLL: presuncaoCSLL,
    compras: '',
  }

  const monetaryFields = ['faturamento', 'despesas', 'faturamentoTrimestral']

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target

    if (monetaryFields.includes(name)) {
      const formatted = formatCurrencyInput(value)
      if (name === 'faturamento') setFaturamento(formatted)
      else if (name === 'despesas') setDespesas(formatted)
      else if (name === 'faturamentoTrimestral')
        setFaturamentoTrimestral(formatted)
    } else if (name === 'aliquotaCBS')
      setAliquotaCbs(formatAliquotaPercentInput(value))
    else if (name === 'reducao') setReducao(value)
    else if (name === 'PresuncaoIRPJ') setPresuncaoIRPJ(value)
    else if (name === 'PresuncaoCSLL') setPresuncaoCSLL(value)
  }

  const handleCreditoFixoChange = (id: number, value: string) => {
    setCreditosFixos((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, valor: formatCurrencyInput(value) } : c,
      ),
    )
  }

  const addCreditoFixo = () => {
    setCreditosFixos((prev) => [...prev, { id: Date.now(), valor: '' }])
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
      window.location.hash = '#/simples-nacional' // 👈
    } else if (section === 'lucroReal') {
      window.location.hash = '#/lucro-real'
    }
  }

  const handleCalcular = async () => {
    setError(null)

    if (!faturamento) {
      setError('Informe o faturamento.')
      return
    }

    setLoading(true)

    const payload = buildLucroPresumidoRequest(
      form,
      compositeExpensesOpen,
      despesasVariaveis,
      creditosFixos,
      faturamentoAvancadoOpen,
      taxSettingsDespesasVariaveis,
      irpjOpen,
      irpjItems,
      csllOpen,
      csllItems,
    )

    try {
      const res = await calculoService.calcularLucroPresumido(payload)
      setResultado(res)

      setTimeout(() => {
        const secaoResultados = document.getElementById('secao-resultados')
        if (secaoResultados) {
          secaoResultados.scrollIntoView({ behavior: 'smooth' })
        }
      }, 100)
    } catch (err) {
      console.error('Falha ao calcular:', err)
      setError('Não foi possível calcular no momento.')
    } finally {
      setLoading(false)
    }
  }

  const getCargaTributariaFinalPercentualByYear = (year: number): number => {
    return (
      resultado?.calculos.valores_finais.carga_tributaria_final.find(
        (item) => item.ano === year,
      )?.percentual ?? 0
    )
  }

  const handleReportSubmit = async () => {
    if (
      !reportForm.nomeEmpresario.trim() ||
      !reportForm.nomeEmpresa.trim() ||
      !reportForm.data.trim() ||
      !reportForm.local.trim() ||
      !reportForm.nomeAssinante.trim() ||
      !reportForm.funcaoAssinante.trim()
    ) {
      setReportMessage('Preencha todos os campos do relatorio.')
      return
    }

    if (!resultado) {
      setReportMessage('Calcule os dados antes de gerar o relatorio.')
      return
    }

    setReportLoading(true)
    setReportMessage(null)

    const payload: GerarRelatorioRequest = {
      nome_empresario: reportForm.nomeEmpresario.trim(),
      nome_empresa: reportForm.nomeEmpresa.trim(),
      carga_tributaria_final_2026:
        getCargaTributariaFinalPercentualByYear(2026),
      carga_tributaria_final_2027:
        getCargaTributariaFinalPercentualByYear(2027),
      data: reportForm.data.trim(),
      local: reportForm.local.trim(),
      nome_assinante: reportForm.nomeAssinante.trim(),
      funcao_assinante: reportForm.funcaoAssinante.trim(),
    }

    try {
      const report = await calculoService.gerarRelatorio(payload)
      const fileUrl = URL.createObjectURL(report.blob)
      const link = document.createElement('a')
      link.href = fileUrl
      link.download = report.fileName
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(fileUrl)

      setReportMessage('Relatorio gerado e baixado com sucesso.')
    } catch {
      setReportMessage('Nao foi possivel gerar o relatorio no momento.')
    } finally {
      setReportLoading(false)
    }
  }

  return (
    <main className="page">
      <CalculoHeader
        canOpenAdmin={canOpenAdmin}
        onOpenAdmin={onOpenAdmin}
        onLogout={onLogout}
        currentSection="lucroPresumido"
        onSectionChange={handleSectionChange}
      />
      <div className="page-body">
        <div className="container stack-8">
          <LucroPresumidoForm
            form={form}
            onChange={handleChange}
            taxSettingsOpen={taxSettingsOpen}
            setTaxSettingsOpen={setTaxSettingsOpen}
            faturamentoAvancadoOpen={faturamentoAvancadoOpen}
            setFaturamentoAvancadoOpen={setFaturamentoAvancadoOpen}
            compositeExpensesOpen={compositeExpensesOpen}
            setCompositeExpensesOpen={setCompositeExpensesOpen}
            creditosFixos={creditosFixos}
            handleCreditoFixoChange={handleCreditoFixoChange}
            addCreditoFixo={addCreditoFixo}
            removeCreditoFixo={removeCreditoFixo}
            despesasVariaveis={despesasVariaveis}
            handleDespesaVariavelChange={handleDespesaVariavelChange}
            addDespesaVariavel={addDespesaVariavel}
            removeDespesaVariavel={removeDespesaVariavel}
            taxSettingsDespesasVariaveis={taxSettingsDespesasVariaveis}
            handleTaxSettingsDespesaVariavelChange={
              handleTaxSettingsDespesaVariavelChange
            }
            addTaxSettingsDespesaVariavel={addTaxSettingsDespesaVariavel}
            removeTaxSettingsDespesaVariavel={removeTaxSettingsDespesaVariavel}
            irpjOpen={irpjOpen}
            setIrpjOpen={setIrpjOpen}
            irpjItems={irpjItems}
            handleIRPJChange={handleIRPJChange}
            addIRPJItem={addIRPJItem}
            removeIRPJItem={removeIRPJItem}
            csllOpen={csllOpen}
            setCsllOpen={setCsllOpen}
            csllItems={csllItems}
            handleCSLLChange={handleCSLLChange}
            addCSLLItem={addCSLLItem}
            removeCSLLItem={removeCSLLItem}
            error={error}
            loading={loading}
            onCalculate={() => void handleCalcular()}
          />

          {resultado?.calculos && (
            <>
              <div ref={resultsRef} id="secao-resultados" className="stack-8">
                <ResultadoLucroPresumido calc={resultado.calculos} />
                <AvisosCalculo avisos={resultado.avisos ?? []} />
              </div>
              <ResultsPdfButton
                targetRef={resultsRef}
                fileName="resultados-lucro-presumido.pdf"
              />
              <ReportForm
                reportForm={reportForm}
                onChange={handleReportChange}
                onSubmit={() => void handleReportSubmit()}
                loading={reportLoading}
                message={reportMessage}
              />
            </>
          )}
        </div>
      </div>
      <CalculoFooter />
    </main>
  )
}
