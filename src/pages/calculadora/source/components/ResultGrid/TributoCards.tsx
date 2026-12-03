import { Fragment } from "react";
import type { Tributo } from "../../types/calculo";
import { formatMoney, percent } from "../../utils/formatters";

type Props = {
  groups: Tributo[][];
};

export function TributoCards({ groups }: Props) {
  return (
    <div className="grid grid-5aaaa">
      {groups.map((group, groupIndex) => (
        <Fragment key={groupIndex}>
          {group.map((tributo) => (
            <div key={tributo.nome} className="card-tributos">
              <div className="card-title">{tributo.nome}</div>
              <div className="card-sub">{percent(tributo.aliquota)}</div>
              <div className="card-value">{formatMoney(tributo.valor)}</div>
            </div>
          ))}
        </Fragment>
      ))}
    </div>
  );
}
