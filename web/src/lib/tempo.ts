import type { LinhaLetra } from "../types/api";

export function formatarTempo(ms: number): string {
  const segundos = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(segundos / 60)).padStart(2, "0")}:${String(segundos % 60).padStart(2, "0")}`;
}

/** 62500 ms → "[01:02.50]" (formato .lrc) */
export function formatarTempoLrc(ms: number): string {
  const centesimos = Math.round(ms / 10);
  const minutos = Math.floor(centesimos / 6000);
  const segundos = Math.floor((centesimos % 6000) / 100);
  const resto = centesimos % 100;
  return `[${String(minutos).padStart(2, "0")}:${String(segundos).padStart(2, "0")}.${String(resto).padStart(2, "0")}]`;
}

export const converterLinhasEmTexto = (linhas: LinhaLetra[]): string =>
  linhas.map((l) => (l.inicioMs !== null ? formatarTempoLrc(l.inicioMs) : "") + l.texto).join("\n");
