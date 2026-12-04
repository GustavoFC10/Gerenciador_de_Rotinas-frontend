import { AlertTriangle, Bell, CircleX } from 'lucide-react'
import type { AvisoCalculo } from '../types/calculo'

type Props = {
  avisos: AvisoCalculo[]
}

function getAvisoMeta(nivel: 1 | 2 | 3) {
  if (nivel === 3) {
    return {
      className: 'aviso-critico',
      Icon: CircleX,
    }
  }

  if (nivel === 2) {
    return {
      className: 'aviso-importante',
      Icon: AlertTriangle,
    }
  }

  return {
    className: 'aviso-informativo',
    Icon: Bell,
  }
}

export function AvisosCalculo({ avisos }: Props) {
  const itens = avisos.filter((aviso) => aviso?.observacao?.trim())
  if (!itens.length) {
    return null
  }

  return (
    <section className="section avisos-section">
      <h2>Avisos</h2>
      <div className="avisos-lista">
        {itens.map((aviso, index) => {
          const meta = getAvisoMeta(aviso.valor)

          return (
            <article
              key={`${aviso.valor}-${aviso.observacao}-${index}`}
              className={`aviso-card ${meta.className}`}
            >
              <div className="aviso-cabecalho">
                <meta.Icon size={18} />
                <p>{aviso.observacao}</p>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
