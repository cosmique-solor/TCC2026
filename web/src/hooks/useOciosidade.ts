import { useEffect, useState } from "react";

/** true depois de `ms` sem mexer o mouse/tocar/teclar, mas só enquanto `ativo` (ex.: música tocando). */
export function useOciosidade(ativo: boolean, ms: number): boolean {
  const [ocioso, setOcioso] = useState(false);

  useEffect(() => {
    if (!ativo) {
      setOcioso(false);
      return;
    }
    let temporizador = window.setTimeout(() => setOcioso(true), ms);
    const acordar = () => {
      setOcioso(false);
      window.clearTimeout(temporizador);
      temporizador = window.setTimeout(() => setOcioso(true), ms);
    };
    const eventos = ["pointermove", "pointerdown", "keydown"] as const;
    for (const e of eventos) window.addEventListener(e, acordar);
    return () => {
      window.clearTimeout(temporizador);
      for (const e of eventos) window.removeEventListener(e, acordar);
    };
  }, [ativo, ms]);

  return ocioso;
}
