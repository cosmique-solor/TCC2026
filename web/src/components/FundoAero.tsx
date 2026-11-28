import type { EstiloCss } from "../types/css";

// Bolhas translúcidas flutuando, como o protetor de tela do Windows 7. Valores fixos (sem random) para não "pular" a cada render.
const BOLHAS = Array.from({ length: 10 }, (_, i) => ({
  tamanho: 46 + ((i * 37) % 96),
  esquerda: (i * 11 + 6) % 94,
  duracao: 24 + ((i * 7) % 20),
  atraso: -((i * 5) % 22),
}));

export function FundoAero() {
  return (
    <div className="fundo-aero" aria-hidden="true">
      {BOLHAS.map((b, i) => {
        const estilo: EstiloCss = {
          width: b.tamanho,
          height: b.tamanho,
          left: `${b.esquerda}%`,
          animationDuration: `${b.duracao}s`,
          animationDelay: `${b.atraso}s`,
        };
        return <span key={i} className="bolha" style={estilo} />;
      })}
    </div>
  );
}
