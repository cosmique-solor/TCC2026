import { useCallback, useEffect, useRef, useState } from "react";

export interface EstadoDaMidia {
  tempoMs: number;
  duracaoMs: number;
  tocando: boolean;
  terminou: boolean;
}

/**
 * O tempo da letra vem SEMPRE de `currentTime` do <audio>/<video>, lido a cada quadro enquanto toca.
 * Nada de setTimeout/setInterval: eles escorregam e a letra sairia de sincronia.
 */
export function useTempoDaMidia() {
  const midiaRef = useRef<HTMLMediaElement | null>(null);
  const definirMidia = useCallback((elemento: HTMLMediaElement | null) => {
    midiaRef.current = elemento;
  }, []);
  const [estado, setEstado] = useState<EstadoDaMidia>({ tempoMs: 0, duracaoMs: 0, tocando: false, terminou: false });

  useEffect(() => {
    const midia = midiaRef.current;
    if (!midia) return;
    let quadro = 0;
    const eventosDeLeitura = ["seeked", "loadedmetadata", "durationchange"];

    const ler = () =>
      setEstado({
        tempoMs: midia.currentTime * 1000,
        duracaoMs: Number.isFinite(midia.duration) ? midia.duration * 1000 : 0,
        tocando: !midia.paused && !midia.ended,
        terminou: midia.ended,
      });
    const acompanhar = () => {
      ler();
      quadro = requestAnimationFrame(acompanhar);
    };
    const comecar = () => {
      cancelAnimationFrame(quadro);
      acompanhar();
    };
    const parar = () => {
      cancelAnimationFrame(quadro);
      ler();
    };

    midia.addEventListener("play", comecar);
    midia.addEventListener("pause", parar);
    midia.addEventListener("ended", parar);
    for (const evento of eventosDeLeitura) midia.addEventListener(evento, ler);
    ler();

    return () => {
      cancelAnimationFrame(quadro);
      midia.removeEventListener("play", comecar);
      midia.removeEventListener("pause", parar);
      midia.removeEventListener("ended", parar);
      for (const evento of eventosDeLeitura) midia.removeEventListener(evento, ler);
    };
  }, []);

  const tocar = useCallback(async () => {
    try {
      await midiaRef.current?.play();
    } catch {
      /* o navegador pode recusar até haver um clique; o botão tenta de novo */
    }
  }, []);
  const pausar = useCallback(() => midiaRef.current?.pause(), []);
  const irPara = useCallback((ms: number) => {
    if (midiaRef.current) midiaRef.current.currentTime = Math.max(0, ms) / 1000;
  }, []);

  return { definirMidia, estado, tocar, pausar, irPara };
}
