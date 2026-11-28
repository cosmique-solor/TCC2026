import type { Cantor } from "../../db/schema";

export interface LinhaDaLetra {
  texto: string;
  inicioMs: number | null;
  cantor: Cantor;
}

const LINHA_COM_TEMPO = /^\[(\d+):(\d+(?:[.,]\d+)?)\]\s*(.*)$/; // [mm:ss.xx] texto
const LINHA_DE_METADADO = /^\[[a-z]+:[^\]]*\]$/i; // [ar:Artista], [ti:Título]...

/** Converte letra colada ou arquivo .lrc em linhas. Linhas sem tempo ficam com inicioMs = null. */
export function converterTextoEmLinhas(texto: string): LinhaDaLetra[] {
  return texto
    .split(/\r?\n/)
    .map((linha) => linha.trim())
    .filter((linha) => linha !== "" && !LINHA_DE_METADADO.test(linha))
    .map((linha): LinhaDaLetra => {
      const encontrado = LINHA_COM_TEMPO.exec(linha);
      if (!encontrado) return { texto: linha, inicioMs: null, cantor: "AMBOS" };
      const minutos = Number(encontrado[1]);
      const segundos = Number((encontrado[2] ?? "0").replace(",", "."));
      return {
        texto: (encontrado[3] ?? "").trim(),
        inicioMs: Math.round((minutos * 60 + segundos) * 1000),
        cantor: "AMBOS",
      };
    })
    .filter((linha) => linha.texto !== "");
}
