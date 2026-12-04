import { ChevronRight } from 'lucide-react'
import { Link, useLocation } from 'react-router'

import Card from '../../../../components/ui/Card'
import {
  buttonTone,
  controlSize,
  focusRing,
} from '../../../../constants/designTokens'
import { calculatorHashes } from '../../calculatorHashes'

const regimes = [
  {
    hash: calculatorHashes.simplesNacional,
    title: 'Simples Nacional',
    description:
      'Ideal para micro e pequenas empresas. Arrecadação unificada de tributos com alíquotas progressivas divididas por anexos e faixas de faturamento.',
  },
  {
    hash: calculatorHashes.lucroPresumido,
    title: 'Lucro Presumido',
    description:
      'Regime simplificado para determinar a base de cálculo do IRPJ e da CSLL através de percentuais fixos pré-definidos pela legislação.',
  },
  {
    hash: calculatorHashes.lucroReal,
    title: 'Lucro Real',
    description:
      'Regime obrigatório para grandes faturamentos, onde a tributação é calculada com base no lucro líquido real gerado pela empresa no período.',
  },
]

export function InicioPage() {
  const { search } = useLocation()

  return (
    <div className="container">
      {/* Hero */}
      <div className="inicio-hero">
        <h1 className="inicio-hero-title">
          Descomplique a Gestão Fiscal da sua Empresa
        </h1>
        <p className="inicio-hero-sub">
          O <strong>Simulador Tributário</strong> é uma plataforma analítica
          desenvolvida para guiar empresários, contadores e gestores financeiros
          através do complexo ecossistema tributário brasileiro. Diante do
          panorama da Nova Reforma Tributária, nossa ferramenta ajuda você a
          planejar o futuro do seu negócio, comparando a viabilidade de
          transição de regimes fiscais para mitigar riscos e otimizar custos com
          precisão.
        </p>
      </div>

      {/* Cards */}
      <div className="inicio-grid">
        {regimes.map((regime) => {
          return (
            <Card key={regime.hash} className="inicio-card">
              <div className="inicio-card-header">
                <h2 className="inicio-card-title">{regime.title}</h2>
              </div>

              <p className="inicio-card-desc">{regime.description}</p>

              <Link
                to={{ search, hash: regime.hash }}
                className={`ui-button ${controlSize.md} ${buttonTone.primary} ${focusRing} mt-auto w-full`}
              >
                Simular Cenário
                <ChevronRight size={16} />
              </Link>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
