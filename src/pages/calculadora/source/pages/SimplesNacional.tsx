import { useRef, type ComponentProps, type ComponentType } from 'react'
import { useSimplesNacionalApi } from '../hooks/useCalculoApi'
import { useCalculoForm } from '../hooks/useCalculoForm'
import { useReportForm } from '../hooks/useReportForm'
import { CalculoForm } from '../components/Forms/CalculoForm'
import { ResultadoSimplesNacional } from '../components/ResultGrid/ResultadoSimplesNacional'
import { ReportForm } from '../components/Forms/ReportForm'
import { AvisosCalculo } from '../components/AvisosCalculo'
import { ResultsPdfButton } from '../components/ResultsPdfButton'

type Props = {
  InputsComponent?: ComponentType<ComponentProps<typeof CalculoForm>>
  ResultComponent?: ComponentType<
    ComponentProps<typeof ResultadoSimplesNacional>
  >
  AvisosComponent?: ComponentType<ComponentProps<typeof AvisosCalculo>>
  ReportComponent?: ComponentType<ComponentProps<typeof ReportForm>>
}

export function SimplesNacionalPage({
  InputsComponent = CalculoForm,
  ResultComponent = ResultadoSimplesNacional,
  AvisosComponent = AvisosCalculo,
  ReportComponent = ReportForm,
}: Props = {}) {
  const {
    form,
    handleChange,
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
  } = useCalculoForm()

  const { reportForm, handleReportChange } = useReportForm()

  const {
    resultado,
    loading,
    reportLoading,
    error,
    reportMessage,
    handleSubmit,
    handleReportSubmit,
  } = useSimplesNacionalApi()

  const calc = resultado?.calculos
  const resultsRef = useRef<HTMLDivElement | null>(null)

  return (
    <div className="page-body">
      <div className="container stack-8">
        <InputsComponent
          form={form}
          onChange={handleChange}
          taxSettingsOpen={taxSettingsOpen}
          setTaxSettingsOpen={setTaxSettingsOpen}
          compositeExpensesOpen={compositeExpensesOpen}
          setCompositeExpensesOpen={setCompositeExpensesOpen}
          despesasVariaveis={despesasVariaveis}
          handleDespesaVariavelChange={handleDespesaVariavelChange}
          addDespesaVariavel={addDespesaVariavel}
          removeDespesaVariavel={removeDespesaVariavel}
          creditosFixos={creditosFixos}
          handleCreditoFixoChange={handleCreditoFixoChange}
          addCreditoFixo={addCreditoFixo}
          removeCreditoFixo={removeCreditoFixo}
          error={error}
          onCalculate={() =>
            void handleSubmit(
              form,
              compositeExpensesOpen,
              despesasVariaveis,
              creditosFixos,
            )
          }
          loading={loading}
        />

        {/* RESULTADOS */}
        {calc && (
          <>
            <div ref={resultsRef} id="secao-resultados" className="stack-8">
              <ResultComponent calc={calc} />
              <AvisosComponent avisos={resultado.avisos ?? []} />
            </div>

            <ResultsPdfButton
              targetRef={resultsRef}
              fileName="resultados-simples-nacional.pdf"
            />

            <ReportComponent
              reportForm={reportForm}
              onChange={handleReportChange}
              onSubmit={() => void handleReportSubmit(reportForm)}
              loading={reportLoading}
              message={reportMessage}
            />
          </>
        )}
      </div>
    </div>
  )
}

// Backward-compatibility alias
export const CalculoPage = SimplesNacionalPage
