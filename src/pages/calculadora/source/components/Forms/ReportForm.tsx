import Button from '../../../../../components/ui/Button'
import Card from '../../../../../components/ui/Card'
import type { ChangeEvent } from 'react'
import type { ReportFormState } from '../../types/calculo'

type Props = {
  reportForm: ReportFormState
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  onSubmit: () => void
  loading: boolean
  message: string | null
}

export function ReportForm({
  reportForm,
  onChange,
  onSubmit,
  loading,
  message,
}: Props) {
  return (
    <Card className="sectionentradas overflow-visible">
      <h2>Geração de Relatório</h2>

      <div className="grid-form-4">
        <div className="form-field">
          <label htmlFor="nomeEmpresario">Nome do empresário</label>
          <input
            id="nomeEmpresario"
            className="input ui-control"
            name="nomeEmpresario"
            value={reportForm.nomeEmpresario}
            onChange={onChange}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="nomeEmpresa">Nome da empresa</label>
          <input
            id="nomeEmpresa"
            className="input ui-control"
            name="nomeEmpresa"
            value={reportForm.nomeEmpresa}
            onChange={onChange}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="data">Data</label>
          <input
            id="data"
            className="input ui-control"
            name="data"
            type="date"
            value={reportForm.data}
            onChange={onChange}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="local">Local</label>
          <input
            id="local"
            className="input ui-control"
            name="local"
            value={reportForm.local}
            onChange={onChange}
            required
          />
        </div>
      </div>

      <p style={{ marginTop: 16, marginBottom: 8, fontWeight: 600 }}>
        Assinante
      </p>

      <div className="grid-form-4">
        <div className="form-field">
          <label htmlFor="nomeAssinante">Nome do assinante</label>
          <input
            id="nomeAssinante"
            className="input ui-control"
            name="nomeAssinante"
            value={reportForm.nomeAssinante}
            onChange={onChange}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="funcaoAssinante">Função do assinante</label>
          <input
            id="funcaoAssinante"
            className="input ui-control"
            name="funcaoAssinante"
            value={reportForm.funcaoAssinante}
            onChange={onChange}
            required
          />
        </div>
      </div>

      <Button
        tone="primary"
        className="mt-5 w-full"
        onClick={onSubmit}
        disabled={loading}
      >
        {loading ? 'Gerando relatorio...' : 'Gerar e Baixar Relatorio'}
      </Button>

      {message ? <p style={{ marginTop: 12 }}>{message}</p> : null}
    </Card>
  )
}
