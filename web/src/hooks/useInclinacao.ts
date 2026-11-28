import { useEffect, useRef } from "react";

/** Efeito 3D: inclina o elemento (variáveis --rx/--ry) conforme o ponteiro se move. Desligado com "reduzir movimento". */
export function useInclinacao<T extends HTMLElement>(grauMaximo: number) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const elemento = ref.current;
    if (!elemento || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let quadro = 0;

    const aoMover = (e: PointerEvent) => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        elemento.style.setProperty("--ry", `${(x * grauMaximo * 2).toFixed(2)}deg`);
        elemento.style.setProperty("--rx", `${(-y * grauMaximo * 2).toFixed(2)}deg`);
      });
    };
    window.addEventListener("pointermove", aoMover);
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener("pointermove", aoMover);
    };
  }, [grauMaximo]);

  return ref;
}
