import type { TipoMidia } from "../../db/schema";
import { AppError } from "../../shared/errors";

const LIMITE_EM_MB: Record<TipoMidia, number> = { AUDIO: 20, VIDEO: 100 };

// O mimetype vem do cliente e pode ser falsificado; por isso conferimos também o começo do arquivo.
const pareceMp4 = (b: Buffer) => b.subarray(4, 8).toString("latin1") === "ftyp";
const pareceMp3 = (b: Buffer) =>
  b.subarray(0, 3).toString("latin1") === "ID3" || (b[0] === 0xff && ((b[1] ?? 0) & 0xe0) === 0xe0);

export interface MidiaValidada {
  tipo: TipoMidia;
  extensao: ".mp3" | ".mp4";
}

export function validarArquivoDeMidia(arquivo: Express.Multer.File): MidiaValidada {
  let resultado: MidiaValidada | null = null;
  if (arquivo.mimetype === "audio/mpeg" && pareceMp3(arquivo.buffer)) resultado = { tipo: "AUDIO", extensao: ".mp3" };
  if (arquivo.mimetype === "video/mp4" && pareceMp4(arquivo.buffer)) resultado = { tipo: "VIDEO", extensao: ".mp4" };
  if (!resultado) throw new AppError("Formato não aceito. Envie um arquivo MP3 ou MP4.", 415);

  const limite = LIMITE_EM_MB[resultado.tipo];
  if (arquivo.size > limite * 1024 * 1024) {
    throw new AppError(`O arquivo passa do limite de ${limite} MB para ${resultado.tipo === "AUDIO" ? "áudio" : "vídeo"}.`, 413);
  }
  return resultado;
}
