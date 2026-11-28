import type { StatusMusica } from "../../db/schema";
import type { LinhaDaLetra } from "./letra.parser";

/** Regra de negócio central: a música só é PRONTA se TODAS as linhas têm tempo. */
export function calcularStatusDaMusica(linhas: LinhaDaLetra[]): StatusMusica {
  const todasTemTempo = linhas.length > 0 && linhas.every((linha) => linha.inicioMs !== null);
  return todasTemTempo ? "PRONTA" : "RASCUNHO";
}

/** Letra completa é guardada em ordem de tempo; letra incompleta mantém a ordem que a pessoa escreveu. */
export function ordenarLinhasPorTempoSeCompleta(linhas: LinhaDaLetra[]): LinhaDaLetra[] {
  if (calcularStatusDaMusica(linhas) !== "PRONTA") return linhas;
  return [...linhas].sort((a, b) => (a.inicioMs ?? 0) - (b.inicioMs ?? 0));
}
