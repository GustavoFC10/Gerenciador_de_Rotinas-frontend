import { ChevronRight } from "lucide-react";
import { CalculoHeader } from "../components/Header";
import "./Simulador.css";
import { CalculoFooter } from "../components/Footer";

type Props = {
  canOpenAdmin?: boolean;
  onOpenAdmin?: () => void;
  onLogout: () => Promise<void>;
  onSectionChange?: (section: "inicio" | "simplesNacional" | "lucroPresumido" | "lucroReal") => void;
};

const regimes = [
  {
    id: "simplesNacional" as const,
    iconColor: "#2563eb",
    iconBg: "#eff6ff",
    title: "Simples Nacional",
    description:
      "Ideal para micro e pequenas empresas. Arrecadação unificada de tributos com alíquotas progressivas divididas por anexos e faixas de faturamento.",
  },
  {
    id: "lucroPresumido" as const,
    iconColor: "#2563eb",
    iconBg: "#eff6ff",
    title: "Lucro Presumido",
    description:
      "Regime simplificado para determinar a base de cálculo do IRPJ e da CSLL através de percentuais fixos pré-definidos pela legislação.",
  },
  {
    id: "lucroReal" as const,
    iconColor: "#2563eb",
    iconBg: "#eff6ff",
    title: "Lucro Real",
    description:
      "Regime obrigatório para grandes faturamentos, onde a tributação é calculada com base no lucro líquido real gerado pela empresa no período.",
  },
];

export function InicioPage({
  canOpenAdmin = false,
  onOpenAdmin,
  onLogout,
  onSectionChange,
}: Props) {
  const handleSectionChange = (
    section: "inicio" | "simplesNacional" | "lucroPresumido" | "lucroReal"
  ) => {
    if (onSectionChange) {
      onSectionChange(section);
      return;
    }
    if (section === "simplesNacional") {
      window.location.hash = "#/simples-nacional";
    } else if (section === "lucroPresumido") {
      window.location.hash = "#/lucro-presumido";
    } else if (section === "lucroReal") {
      window.location.hash = "#/lucro-real";
    }
  };

  return (
    <main className="page">
      <CalculoHeader
        canOpenAdmin={canOpenAdmin}
        onOpenAdmin={onOpenAdmin}
        onLogout={onLogout}
        currentSection="inicio"
        onSectionChange={handleSectionChange}
      />

      <div className="container">
        {/* Hero */}
        <div className="inicio-hero">
          <h1 className="inicio-hero-title">
            Descomplique a Gestão Fiscal da sua Empresa
          </h1>
          <p className="inicio-hero-sub">
            O <strong>Simulador Tributário</strong> é uma plataforma analítica
            desenvolvida para guiar empresários, contadores e gestores
            financeiros através do complexo ecossistema tributário brasileiro.
            Diante do panorama da Nova Reforma Tributária, nossa ferramenta
            ajuda você a planejar o futuro do seu negócio, comparando a
            viabilidade de transição de regimes fiscais para mitigar riscos e
            otimizar custos com precisão.
          </p>
        </div>

        {/* Cards */}
        <div className="inicio-grid">
          {regimes.map((regime) => {
            return (
              <div key={regime.id} className="inicio-card">
                <div className="inicio-card-header">
                  <h2 className="inicio-card-title">{regime.title}</h2>
                </div>

                <p className="inicio-card-desc">{regime.description}</p>

                <button
                  type="button"
                  className="inicio-card-btn"
                  onClick={() => handleSectionChange(regime.id)}
                >
                  Simular Cenário
                  <ChevronRight size={16} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
      <CalculoFooter />
    </main>
  );
}
