import { formatarTempo } from "../../lib/tempo";
import type { EstiloCss } from "../../types/css";
import { Pausar, SetaEsquerda, TelaCheia, Tocar } from "../Icones";

interface Props {
  oculto: boolean;
  tocando: boolean;
  tempoMs: number;
  duracaoMs: number;
  introMs: number;
  temDueto: boolean;
  dueto: boolean;
  aoAlternar: () => void;
  aoBuscar: (ms: number) => void;
  aoMudarDueto: (dueto: boolean) => void;
  aoTelaCheia: () => void;
  aoVoltar: () => void;
}

/** Barra de vidro Aero, no estilo do player do Windows 7, com o orbe de tocar no meio. */
export function ControlesDoPalco(p: Props) {
  const porcentagem = p.duracaoMs > 0 ? Math.min(100, (p.tempoMs / p.duracaoMs) * 100) : 0;
  const marcaDaIntro = p.duracaoMs > 0 && p.introMs > 0 ? (p.introMs / p.duracaoMs) * 100 : null;
  const estilo: EstiloCss = { "--prog": `${porcentagem}%` };

  return (
    <div className="controles vidro-escuro" data-oculto={p.oculto}>
      <button type="button" className="btn" onClick={p.aoVoltar}>
        <SetaEsquerda tamanho={14} /> Biblioteca
      </button>

      <button type="button" className="orbe-tocar pequeno" onClick={p.aoAlternar} aria-label={p.tocando ? "Pausar" : "Tocar"}>
        {p.tocando ? <Pausar tamanho={22} /> : <Tocar tamanho={22} />}
      </button>

      <span className="tempo">{formatarTempo(p.tempoMs)}</span>
      <div className="busca-tempo" style={estilo}>
        <input
          type="range"
          min={0}
          max={Math.max(1, p.duracaoMs)}
          step={100}
          value={Math.min(p.tempoMs, Math.max(1, p.duracaoMs))}
          onChange={(e) => p.aoBuscar(Number(e.target.value))}
          aria-label="Posição da música"
        />
        {marcaDaIntro !== null && <span className="marca-intro" style={{ left: `${marcaDaIntro}%` }} title="Fim da introdução" />}
      </div>
      <span className="tempo">{formatarTempo(p.duracaoMs)}</span>

      {p.temDueto && (
        <div className="segmentos" role="group" aria-label="Modo">
          <button type="button" className="btn" aria-pressed={!p.dueto} onClick={() => p.aoMudarDueto(false)}>
            Solo
          </button>
          <button type="button" className="btn" aria-pressed={p.dueto} onClick={() => p.aoMudarDueto(true)}>
            Dueto
          </button>
        </div>
      )}
      <button type="button" className="btn" onClick={p.aoTelaCheia} aria-label="Tela cheia">
        <TelaCheia />
      </button>
    </div>
  );
}
