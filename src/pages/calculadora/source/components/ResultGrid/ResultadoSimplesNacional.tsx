import { useMemo } from 'react'
import type { SimplesNacionalResponse, Tributo } from '../../types/calculo'
import { formatMoney, percent } from '../../utils/formatters'
import { TributoCards } from './TributoCards'

type Props = {
  calc: SimplesNacionalResponse['calculos']
}

export function ResultadoSimplesNacional({ calc }: Props) {
  const tributosGroups = useMemo(() => {
    const tributos = calc?.tributos ?? []
    const groups: Array<Array<Tributo>> = []
    let current: Array<Tributo> = []

    for (const tributo of tributos) {
      if (['INSS', 'CPP'].includes(tributo.nome)) {
        if (current.length > 0) {
          groups.push(current)
          current = []
        }
        groups.push([tributo])
      } else {
        current.push(tributo)
        if (current.length === 4) {
          groups.push(current)
          current = []
        }
      }
    }

    if (current.length > 0) {
      groups.push(current)
    }

    return groups
  }, [calc?.tributos])

  return (
    <div className="surface-results">
      <section className="section tributos-section">
        <h2>Tributos</h2>
        <TributoCards groups={tributosGroups} />
        <div className="highlight-container">
          <div className="highlight-total">
            <div className="highlight-left">
              <div>
                <p className="highlight-caption">Total</p>
                <p className="highlight-title">Sem PIS / COFINS</p>
              </div>
            </div>
            <div className="highlight-metric">
              <p className="highlight-percent">
                {percent(calc.valores_finais.total_sem_pis_cofins.percentual)}
              </p>
              <p className="highlight-value">
                {formatMoney(calc.valores_finais.total_sem_pis_cofins.valor)}
              </p>
            </div>
          </div>

          <div className="highlight-total">
            <div className="highlight-left">
              <div>
                <p className="highlight-caption">Total</p>
                <p className="highlight-title">Com PIS / COFINS</p>
              </div>
            </div>
            <div className="highlight-metric">
              <p className="highlight-percent">
                {percent(calc.valores_finais.total_com_pis_cofins.percentual)}
              </p>
              <p className="highlight-value">
                {formatMoney(calc.valores_finais.total_com_pis_cofins.valor)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <h2>Cálculo do CBS</h2>

        <div className="grid grid-5">
          <div className="card">
            <div className="card-title">Base de Cálculo do CBS</div>
            <div className="card-value">
              {formatMoney(calc.apuracao_cbs.base_de_calculo)}
            </div>
          </div>

          <div className="card">
            <div className="card-title">Alíquota do CBS</div>
            <div className="card-value">
              {percent(calc.apuracao_cbs.aliquota)}
            </div>
          </div>

          <div className="card">
            <div className="card-title">Valor do CBS (Débito)</div>
            <div className="card-value">
              {formatMoney(calc.apuracao_cbs.valor_debito)}
            </div>
          </div>

          <div className="card">
            <div className="card-title">Valor do CBS (Crédito)</div>
            <div className="card-value">
              {formatMoney(calc.apuracao_cbs.valor_credito)}
            </div>
          </div>
        </div>

        <div className="highlight-total">
          <div className="highlight-left">
            <div>
              <p className="highlight-caption">Valor Final</p>
              <p className="highlight-title">Valor total do CBS</p>
            </div>
          </div>
          <p className="highlight-value">
            {formatMoney(calc.apuracao_cbs.valor_final)}
          </p>
        </div>
      </section>

      <section className="sectionaa">
        <h2>Carga Tributária Final</h2>
        <div className="grid grid-3">
          {calc.valores_finais.carga_tributaria_final.map((c) => (
            <div key={c.ano} className="card">
              <div className="card-title">{c.ano}</div>
              <div>{percent(c.percentual)}</div>
              <div className="card-value">{formatMoney(c.valor)}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
