import type { LinhaComTempo } from "../../lib/palco";
import type { EstiloCss } from "../../types/css";

interface Props {
  atual: LinhaComTempo | null;
  proxima: LinhaComTempo | null;
  progresso: number;
  dueto: boolean;
}

export function LetraAtual({ atual, proxima, progresso, dueto }: Props) {
  const cantorDe = (l: LinhaComTempo) => (dueto ? l.cantor : "S");
  const estiloDoPreenchimento: EstiloCss = { "--p": progresso.toFixed(1) };

  return (
    <div className="letra-bloco">
      {atual ? (
        // key = nova linha, novo elemento: a animação de chegada em 3D roda de novo a cada verso.
        <div className="linha atual" key={atual.ordem} data-cantor={cantorDe(atual)}>
          <span className="texto">
            <span className="camada base">{atual.texto}</span>
            <span className="camada preenchida" aria-hidden="true" style={estiloDoPreenchimento}>
              {atual.texto}
            </span>
            <i className="luva" data-ativa={progresso > 0 && progresso < 100} style={{ left: `${progresso}%` }} />
          </span>
        </div>
      ) : (
        <div className="linha atual" />
      )}
      {proxima && (
        <div className="linha prox" data-cantor={cantorDe(proxima)}>
          <span className="texto">{proxima.texto}</span>
        </div>
      )}
    </div>
  );
}
