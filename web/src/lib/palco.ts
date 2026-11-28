import type { Cantor, LinhaLetra } from "../types/api";

export interface LinhaComTempo {
  ordem: number;
  texto: string;
  inicioMs: number;
  cantor: Cantor;
}

/** A introdução é o começo da música, sem letra. */
export const DURACAO_DA_INTRO_MS = 15000;
/** Uma linha nunca demora mais que isso para ser preenchida (evita preenchimento eterno em solos e finais). */
const TEMPO_MAXIMO_DE_PREENCHIMENTO_MS = 8000;

export function selecionarLinhasComTempo(linhas: LinhaLetra[]): LinhaComTempo[] {
  return linhas.flatMap((l) =>
    l.inicioMs === null ? [] : [{ ordem: l.ordem, texto: l.texto, inicioMs: l.inicioMs, cantor: l.cantor }],
  );
}

/** 15 s de música sem letra. Se a primeira linha vier antes disso, a intro termina nela (não dá para esconder uma linha já cantada). */
export function calcularDuracaoDaIntro(linhas: LinhaComTempo[]): number {
  const primeira = linhas[0];
  return primeira ? Math.min(DURACAO_DA_INTRO_MS, primeira.inicioMs) : 0;
}

export function encontrarIndiceDaLinha(linhas: LinhaComTempo[], tempoMs: number): number {
  let indice = -1;
  for (let i = 0; i < linhas.length; i++) {
    const linha = linhas[i];
    if (linha && linha.inicioMs <= tempoMs) indice = i;
    else break;
  }
  return indice;
}

/** 0 a 100: quanto da linha atual já foi "cantado". Interpolado entre esta linha e a próxima (sincronia por linha). */
export function calcularProgressoDaLinha(linhas: LinhaComTempo[], indice: number, tempoMs: number, fimMs: number): number {
  const atual = linhas[indice];
  if (!atual) return 0;
  const proxima = linhas[indice + 1];
  const intervalo = Math.min((proxima ? proxima.inicioMs : fimMs) - atual.inicioMs, TEMPO_MAXIMO_DE_PREENCHIMENTO_MS);
  if (intervalo <= 0) return 100;
  return Math.min(100, Math.max(0, ((tempoMs - atual.inicioMs) / (intervalo * 0.85)) * 100));
}
