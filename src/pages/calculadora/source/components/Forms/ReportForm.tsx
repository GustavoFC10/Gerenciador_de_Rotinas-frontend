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
    <section className="sectionentradas">
      <h2>Geração de Relatório</h2>

      <div className="grid-form-4">
        <div className="form-field">
          <label htmlFor="nomeEmpresario">Nome do empresário</label>
          <input
            id="nomeEmpresario"
            className="input"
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
            className="input"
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
            className="input"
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
            className="input"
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
            className="input"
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
            className="input"
            name="funcaoAssinante"
            value={reportForm.funcaoAssinante}
            onChange={onChange}
            required
          />
        </div>
      </div>

      <button
        className="btn"
        type="button"
        onClick={onSubmit}
        disabled={loading}
        style={{ marginTop: 20 }}
      >
        {loading ? 'Gerando relatorio...' : 'Gerar e Baixar Relatorio'}
      </button>

      {message ? <p style={{ marginTop: 12 }}>{message}</p> : null}
    </section>
  )
}
