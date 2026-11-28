import { memo } from "react";
import type { LinhaComTempo } from "../../lib/palco";

interface Props {
  linhas: LinhaComTempo[];
  indiceAtual: number;
  dueto: boolean;
  aoEscolher: (inicioMs: number) => void;
}

/** Piso em perspectiva: um ladrilho por linha da letra. O da linha atual acende; clicar num ladrilho pula para ela. */
export const PisoDeLadrilhos = memo(function PisoDeLadrilhos({ linhas, indiceAtual, dueto, aoEscolher }: Props) {
  return (
    <nav className="piso" aria-label="Linhas da letra">
      <div className="trilho">
        {linhas.map((l, i) => (
          <button
            key={l.ordem}
            type="button"
            className="ladrilho"
            data-cantor={dueto ? l.cantor : "S"}
            data-estado={i === indiceAtual ? "acesa" : i < indiceAtual ? "passou" : "futura"}
            onClick={() => aoEscolher(l.inicioMs)}
            aria-label={`Ir para a linha ${i + 1}: ${l.texto}`}
          >
            {String(i + 1).padStart(2, "0")}
          </button>
        ))}
      </div>
    </nav>
  );
});
