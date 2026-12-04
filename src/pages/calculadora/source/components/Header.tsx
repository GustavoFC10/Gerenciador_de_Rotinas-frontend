import { Home, LogOut, TrendingUp } from 'lucide-react'
import logo from '../assets/jaralcon-logo.png'

type HeaderSection =
  'inicio' | 'simplesNacional' | 'lucroPresumido' | 'lucroReal'

type Props = {
  canOpenAdmin?: boolean
  onOpenAdmin?: () => void
  onLogout: () => Promise<void>
  currentSection?: HeaderSection
  onSectionChange?: (section: HeaderSection) => void
}

const sections: Array<{ id: HeaderSection; label: string; icon: typeof Home }> =
  [
    { id: 'inicio', label: 'Início', icon: Home },
    { id: 'simplesNacional', label: 'Simples Nacional', icon: TrendingUp },
    { id: 'lucroPresumido', label: 'Lucro Presumido', icon: TrendingUp },
    { id: 'lucroReal', label: 'Lucro Real', icon: TrendingUp },
  ]

export function CalculoHeader({
  canOpenAdmin = false,
  onOpenAdmin,
  onLogout,
  currentSection = 'inicio',
  onSectionChange,
}: Props) {
  return (
    <header className="header">
      <div className="header-container header-inner">
        <div className="header-left">
          <div className="logo-box">
            <img src={logo} alt="Logo" />
          </div>
          <div>
            <h1>Simulador Tributário</h1>
            <p>Reforma Tributária • Simples Nacional</p>
          </div>
        </div>

        <nav className="header-nav" aria-label="Navegação principal">
          <ul className="header-nav-list">
            {sections.map((section) => {
              const Icon = section.icon
              const isActive = section.id === currentSection
              return (
                <li key={section.id}>
                  <button
                    type="button"
                    className={`header-nav-button ${isActive ? 'active' : ''}`}
                    onClick={() => onSectionChange?.(section.id)}
                  >
                    <Icon size={16} />
                    <span>{section.label}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="header-actions">
          {canOpenAdmin ? (
            <button className="logout-btn" onClick={onOpenAdmin}>
              <span>Painel de usuarios</span>
            </button>
          ) : null}

          <button className="logout-btn" onClick={() => void onLogout()}>
            <LogOut size={18} />
            <span>Sair</span>
          </button>
        </div>
      </div>
    </header>
  )
}
