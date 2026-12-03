import type { LucroRealResponse } from "../../types/calculo";
import { formatMoney } from "../../utils/formatters";

type Props = {
  calc: LucroRealResponse["calculos"];
};

export function ResultadoLucroReal({ calc }: Props) {
  const parseValue = (input: unknown): number => {
    if (typeof input === "number") return input;
    if (typeof input === "object" && input !== null && "valor" in input) {
      const maybe = (input as { valor?: unknown }).valor;
      return typeof maybe === "number" ? maybe : 0;
    }
    return 0;
  };

  const pis = parseValue(calc.pisecofins.PIS);
  const cofins = parseValue(calc.pisecofins.COFINS);
  const cbsCredito = parseValue(calc.apuracao_cbs.cbs_credito);
  const cbsDebito = parseValue(calc.apuracao_cbs.cbs_debito);
  const pismaiscofins = pis + cofins;

  const cbsFinal = parseValue(calc.finais?.cbs_final);

  return (
    <div className="surface-results">
      <section className="section tributos-section">
        <h2>Tributos</h2>

        <div className="grid grid-4">
          <div className="card">
            <div className="card-title">PIS</div>
            <div className="card-value">{formatMoney(pis)}</div>
          </div>

          <div className="card">
            <div className="card-title">COFINS</div>
            <div className="card-value">{formatMoney(cofins)}</div>
          </div>

          <div className="card card-divider-left">
            <div className="card-title">CBS - Crédito</div>
            <div className="card-value">{formatMoney(cbsCredito)}</div>
          </div>

          <div className="card">
            <div className="card-title">CBS - Débito</div>
            <div className="card-value">{formatMoney(cbsDebito)}</div>
          </div>
        </div>
      </section>

      <section className="sectionaa">
        <h2>Comparação Final</h2>
        <div className="grid grid-2">
          <div className="card">
            <div className="card-title">PIS + COFINS</div>
            <div className="card-value">{formatMoney(pismaiscofins)}</div>
          </div>

          <div className="card">
            <div className="card-title">CBS Final</div>
            <div className="card-value">{formatMoney(cbsFinal)}</div>
          </div>
        </div>
      </section>
    </div>
  );
}
