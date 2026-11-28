import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "../../config/env";
import type { ArquivoParaSalvar, ArquivoSalvo, StorageService } from "./StorageService";

export const DIRETORIO_UPLOADS = path.resolve(process.cwd(), "uploads");

/** Só para desenvolvimento: o disco de hospedagens gratuitas é apagado a cada deploy. */
export class DiscoStorage implements StorageService {
  async salvarArquivo(arquivo: ArquivoParaSalvar): Promise<ArquivoSalvo> {
    await mkdir(DIRETORIO_UPLOADS, { recursive: true });
    const chave = `${randomUUID()}${arquivo.extensao}`;
    await writeFile(path.join(DIRETORIO_UPLOADS, chave), arquivo.buffer);
    return { chave, url: `${env.URL_PUBLICA}/arquivos/${chave}` };
  }

  async removerArquivo(chave: string): Promise<void> {
    await rm(path.join(DIRETORIO_UPLOADS, path.basename(chave)), { force: true });
  }

  async obterUrls(chaves: string[]): Promise<Array<string | null>> {
    return chaves.map((chave) => `${env.URL_PUBLICA}/arquivos/${chave}`);
  }
}
