import { useLocation } from 'react-router'

import { ROUTES } from '../../constants/routes'
import SidebarWorkspaceLayout from '../../layouts/SidebarWorkspaceLayout'
import WorkspaceBar from '../../layouts/WorkspaceBar'
import { calculatorHashes } from './calculatorHashes'
import { InicioPage } from './source/pages/InicioPage'
import { LucroPresumidoPage } from './source/pages/LucroPresumidoPage'
import { LucroRealPage } from './source/pages/LucroRealPage'
import { SimplesNacionalPage } from './source/pages/SimplesNacional'
import './source/pages/Simulador.css'

const sections = [
  {
    hash: calculatorHashes.home,
    label: 'Início',
    icon: 'home',
    Page: InicioPage,
  },
  {
    hash: calculatorHashes.simplesNacional,
    label: 'Simples Nacional',
    icon: 'chart',
    Page: SimplesNacionalPage,
  },
  {
    hash: calculatorHashes.lucroPresumido,
    label: 'Lucro Presumido',
    icon: 'chart',
    Page: LucroPresumidoPage,
  },
  {
    hash: calculatorHashes.lucroReal,
    label: 'Lucro Real',
    icon: 'chart',
    Page: LucroRealPage,
  },
] as const

export default function CalculadoraModulePage() {
  const { hash, search } = useLocation()
  const sectionPath = hash.replace(/^#\/?/, '')
  const activeSection =
    sections.find((section) => section.hash.slice(2) === sectionPath) ??
    sections[0]
  const { Page } = activeSection

  return (
    <SidebarWorkspaceLayout
      idPrefix="calculadora"
      title="Calculadora"
      home={ROUTES.CALCULADORA}
      icon="calculator"
      links={sections.map((section) => ({
        to: { search, hash: section.hash },
        label: section.label,
        icon: section.icon,
        current: section === activeSection,
      }))}
      mainClassName="calculator-content"
      mobileHeaderOnly
    >
      {Page !== InicioPage && (
        <div className="container">
          <WorkspaceBar title={activeSection.label} />
        </div>
      )}
      <Page />
    </SidebarWorkspaceLayout>
  )
}
