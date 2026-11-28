import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useInclinacao } from "../../hooks/useInclinacao";
import { useOciosidade } from "../../hooks/useOciosidade";
import { useTempoDaMidia } from "../../hooks/useTempoDaMidia";
import { calcularDuracaoDaIntro, calcularProgressoDaLinha, encontrarIndiceDaLinha, selecionarLinhasComTempo } from "../../lib/palco";
import type { MusicaComLinhas } from "../../types/api";
import type { EstiloCss } from "../../types/css";
import { AberturaDoPalco } from "./AberturaDoPalco";
import { ControlesDoPalco } from "./ControlesDoPalco";
import { IntroDoPalco } from "./IntroDoPalco";
import { LetraAtual } from "./LetraAtual";
import { PisoDeLadrilhos } from "./PisoDeLadrilhos";

export function PalcoAoVivo({ musica, aoVoltar }: { musica: MusicaComLinhas; aoVoltar: () => void }) {
  const linhas = useMemo(() => selecionarLinhasComTempo(musica.linhas), [musica.linhas]);
  const introMs = useMemo(() => calcularDuracaoDaIntro(linhas), [linhas]);
  const temDueto = useMemo(() => linhas.some((l) => l.cantor !== "AMBOS"), [linhas]);

  const { definirMidia, estado, tocar, pausar, irPara } = useTempoDaMidia();
  const [iniciado, setIniciado] = useState(false);
  const [dueto, setDueto] = useState(false);
  const [erroDeMidia, setErroDeMidia] = useState(false);
  const palcoRef = useRef<HTMLDivElement>(null);
  const cenaRef = useInclinacao<HTMLDivElement>(3);
  const ocioso = useOciosidade(estado.tocando, 2800);

  const fimMs = estado.duracaoMs || (linhas[linhas.length - 1]?.inicioMs ?? 0) + 4500;
  const indice = encontrarIndiceDaLinha(linhas, estado.tempoMs);
  const progresso = calcularProgressoDaLinha(linhas, indice, estado.tempoMs, fimMs);
  const emIntro = iniciado && introMs > 0 && estado.tempoMs < introMs && !estado.terminou;
  const linhaAtual = indice >= 0 ? (linhas[indice] ?? null) : null;
  const proxima = linhas[indice + 1] ?? null;
  const cantorEmDestaque = !dueto || !linhaAtual ? "S" : linhaAtual.cantor;

  const alternar = useCallback(() => (estado.tocando ? pausar() : void tocar()), [estado.tocando, pausar, tocar]);
  const comecar = () => {
    setIniciado(true);
    void tocar();
  };
  const reiniciar = () => {
    irPara(0);
    void tocar();
  };
  const alternarTelaCheia = () => {
    const alvo = document.fullscreenElement ? document.exitFullscreen() : palcoRef.current?.requestFullscreen();
    alvo?.catch(() => undefined);
  };

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (!iniciado) return;
      const emControle = e.target instanceof HTMLElement && ["BUTTON", "INPUT"].includes(e.target.tagName);
      if (e.code === "Space" && !emControle) {
        e.preventDefault();
        alternar();
      } else if (e.code === "ArrowRight" && linhas[indice + 1]) irPara(linhas[indice + 1]?.inicioMs ?? 0);
      else if (e.code === "ArrowLeft") irPara(linhas[Math.max(0, indice - 1)]?.inicioMs ?? 0);
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [iniciado, alternar, irPara, linhas, indice]);

  const estiloDoHolofote: EstiloCss = { "--hx": cantorEmDestaque === "A" ? "28%" : cantorEmDestaque === "B" ? "72%" : "50%" };

  return (
    <div className="palco" ref={palcoRef}>
      {musica.tipoMidia === "VIDEO" ? (
        <video ref={definirMidia} src={musica.midiaUrl} className="palco-video" playsInline preload="auto" onError={() => setErroDeMidia(true)} />
      ) : (
        <audio ref={definirMidia} src={musica.midiaUrl} preload="auto" onError={() => setErroDeMidia(true)} />
      )}

      <div className="cena3d" ref={cenaRef}>
        <div className="holofote" style={estiloDoHolofote} />
        {iniciado && !emIntro && <LetraAtual atual={linhaAtual} proxima={proxima} progresso={progresso} dueto={dueto} />}
        <PisoDeLadrilhos linhas={linhas} indiceAtual={emIntro ? -1 : indice} dueto={dueto} aoEscolher={irPara} />
      </div>

      {!iniciado && <AberturaDoPalco titulo={musica.titulo} artista={musica.artista} introMs={introMs} aoComecar={comecar} aoVoltar={aoVoltar} />}
      {emIntro && (
        <IntroDoPalco
          titulo={musica.titulo}
          artista={musica.artista}
          restanteMs={introMs - estado.tempoMs}
          totalMs={introMs}
          primeiraLinha={linhas[0]?.texto ?? null}
        />
      )}
      {iniciado && estado.terminou && (
        <div className="sobreposicao">
          <div className="cartao-palco vidro-escuro">
            <p className="rotulo-palco">Fim da apresentação</p>
            <h2>{musica.titulo}</h2>
            <div className="fila-botoes">
              <button type="button" className="btn principal" onClick={reiniciar}>
                Cantar de novo
              </button>
              <button type="button" className="btn" onClick={aoVoltar}>
                Voltar à biblioteca
              </button>
            </div>
          </div>
        </div>
      )}
      {erroDeMidia && (
        <div className="sobreposicao">
          <div className="cartao-palco vidro-escuro">
            <p role="alert">Não foi possível carregar o arquivo desta música. Verifique se a API está no ar.</p>
            <button type="button" className="btn" onClick={aoVoltar}>
              Voltar à biblioteca
            </button>
          </div>
        </div>
      )}

      {iniciado && (
        <ControlesDoPalco
          oculto={ocioso}
          tocando={estado.tocando}
          tempoMs={estado.tempoMs}
          duracaoMs={estado.duracaoMs}
          introMs={introMs}
          temDueto={temDueto}
          dueto={dueto}
          aoAlternar={alternar}
          aoBuscar={irPara}
          aoMudarDueto={setDueto}
          aoTelaCheia={alternarTelaCheia}
          aoVoltar={aoVoltar}
        />
      )}
    </div>
  );
}
