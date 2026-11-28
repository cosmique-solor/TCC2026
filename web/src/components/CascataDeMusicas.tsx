import { useRef, type KeyboardEvent, type WheelEvent } from "react";
import type { Musica } from "../types/api";
import type { EstiloCss } from "../types/css";
import { NotaMusical } from "./Icones";

interface Props {
  musicas: Musica[];
  indiceCentral: number;
  aoSelecionar: (indice: number) => void;
  aoAbrir: (musica: Musica) => void;
}

const ALCANCE_VISIVEL = 5;

/** Cascata em 3D, no estilo do Flip 3D do Windows 7: a música do meio de frente, as outras recuando em perspectiva. */
export function CascataDeMusicas({ musicas, indiceCentral, aoSelecionar, aoAbrir }: Props) {
  const ultimaRoda = useRef(0);
  const limitar = (i: number) => Math.min(musicas.length - 1, Math.max(0, i));

  function aoTeclar(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight") aoSelecionar(limitar(indiceCentral + 1));
    else if (e.key === "ArrowLeft") aoSelecionar(limitar(indiceCentral - 1));
    else if (e.key === "Home") aoSelecionar(0);
    else if (e.key === "End") aoSelecionar(musicas.length - 1);
    else return;
    e.preventDefault();
  }

  function aoRolar(e: WheelEvent<HTMLDivElement>) {
    const força = e.deltaY || e.deltaX;
    const agora = Date.now();
    if (Math.abs(força) < 10 || agora - ultimaRoda.current < 180) return;
    ultimaRoda.current = agora;
    aoSelecionar(limitar(indiceCentral + (força > 0 ? 1 : -1)));
  }

  return (
    <div className="cascata" role="listbox" aria-label="Suas músicas" tabIndex={0} onKeyDown={aoTeclar} onWheel={aoRolar}>
      {musicas.map((m, i) => {
        const deslocamento = i - indiceCentral;
        const distancia = Math.abs(deslocamento);
        if (distancia > ALCANCE_VISIVEL) return null;
        const estilo: EstiloCss = { "--o": deslocamento, "--a": distancia, "--s": Math.sign(deslocamento) };
        const pronta = m.status === "PRONTA";
        return (
          <button
            key={m.id}
            type="button"
            role="option"
            aria-selected={deslocamento === 0}
            tabIndex={-1}
            className="cartao3d"
            data-centro={deslocamento === 0}
            style={estilo}
            onClick={() => (deslocamento === 0 ? aoAbrir(m) : aoSelecionar(i))}
          >
            <span className="arte">
              <NotaMusical tamanho={64} />
              <span className={`selo ${pronta ? "pronta" : "rascunho"}`}>{pronta ? "Pronta" : "Rascunho"}</span>
            </span>
            <span className="rotulo">
              <b>{m.titulo}</b>
              <small>{m.artista || "Artista desconhecido"}</small>
            </span>
          </button>
        );
      })}
    </div>
  );
}
