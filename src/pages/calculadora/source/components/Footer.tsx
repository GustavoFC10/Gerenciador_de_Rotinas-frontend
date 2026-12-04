import { Mail, Phone, MapPin, TrendingUp } from 'lucide-react'
import logo from '../assets/jaralcon-logo.png'

export function CalculoFooter() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Coluna da marca */}
        <div className="footer-brand">
          <div className="footer-logo-box">
            <img src={logo} alt="Logo Jaralcon" />
          </div>
          <div>
            <h2 className="footer-title">Simulador Tributário</h2>
            <p className="footer-subtitle">
              Reforma Tributária • Simples Nacional
            </p>
          </div>
        </div>

        {/* Coluna de navegação */}
        <div className="footer-nav">
          <h3 className="footer-section-title">Simulações</h3>
          <ul className="footer-nav-list">
            <li>
              <span className="footer-nav-item">
                <TrendingUp size={14} />
                Simples Nacional
              </span>
            </li>
            <li>
              <span className="footer-nav-item">
                <TrendingUp size={14} />
                Lucro Presumido
              </span>
            </li>
            <li>
              <span className="footer-nav-item">
                <TrendingUp size={14} />
                Lucro Real
              </span>
            </li>
          </ul>
        </div>

        {/* Coluna de contato */}
        <div className="footer-contact">
          <h3 className="footer-section-title">Contato</h3>
          <ul className="footer-contact-list">
            <li>
              <Mail size={14} />
              <span>mateusaragao.sm@gmail.com</span>
            </li>
            <li>
              <Phone size={14} />
              <span>(21) 98203-3351</span>
            </li>
            <li>
              <MapPin size={14} />
              <span>Curitiba, PR</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Linha de copyright */}
      <div className="footer-bottom">
        <p>© {currentYear} Jaralcon. Todos os direitos reservados.</p>
        <p className="footer-disclaimer">
          As simulações são baseadas na legislação vigente e têm caráter
          informativo.
        </p>
      </div>
    </footer>
  )
}
