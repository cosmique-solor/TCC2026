import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { ArquivoParaSalvar, ArquivoSalvo, StorageService } from "./StorageService";

// Em bucket privado o navegador só toca o vídeo com uma URL assinada. Ela precisa durar mais que uma sessão
// de karaokê: o <video> pede pedaços (Range) com a mesma URL durante toda a reprodução.
const VALIDADE_DA_URL_ASSINADA_EM_SEGUNDOS = 6 * 60 * 60;

const TIPO_DO_ARQUIVO: Record<ArquivoParaSalvar["extensao"], string> = {
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
};

interface ConfigSupabase {
  url: string;
  chaveSecreta: string;
  bucket: string;
}

export class SupabaseStorage implements StorageService {
  private readonly cliente: SupabaseClient;
  private readonly bucket: string;
  private bucketEhPublico: Promise<boolean> | undefined;

  constructor({ url, chaveSecreta, bucket }: ConfigSupabase) {
    // Chave secreta = poder total sobre o projeto. Só existe no servidor; sem sessão de usuário.
    this.cliente = createClient(url, chaveSecreta, { auth: { persistSession: false, autoRefreshToken: false } });
    this.bucket = bucket;
  }

  async salvarArquivo(arquivo: ArquivoParaSalvar): Promise<ArquivoSalvo> {
    const chave = `${randomUUID()}${arquivo.extensao}`;
    const { error } = await this.cliente.storage.from(this.bucket).upload(chave, arquivo.buffer, {
      contentType: TIPO_DO_ARQUIVO[arquivo.extensao],
      upsert: false,
    });
    if (error) throw new Error(`Supabase Storage (upload): ${error.message}`);

    // O que vai para a coluna midia_url é só uma referência. A URL de reprodução é resolvida em `obterUrls`.
    const url = (await this.ehPublico()) ? this.urlPublica(chave) : `supabase://${this.bucket}/${chave}`;
    return { chave, url };
  }

  async removerArquivo(chave: string): Promise<void> {
    const { error } = await this.cliente.storage.from(this.bucket).remove([chave]);
    if (error) throw new Error(`Supabase Storage (remover): ${error.message}`);
  }

  async obterUrls(chaves: string[]): Promise<Array<string | null>> {
    if (chaves.length === 0) return [];

    if (await this.ehPublico()) return chaves.map((chave) => this.urlPublica(chave));

    // Uma única chamada para a lista inteira (a Biblioteca lista várias músicas de uma vez).
    const { data, error } = await this.cliente.storage
      .from(this.bucket)
      .createSignedUrls(chaves, VALIDADE_DA_URL_ASSINADA_EM_SEGUNDOS);
    if (error || !data) throw new Error(`Supabase Storage (URL assinada): ${error?.message ?? "sem resposta"}`);

    const urlPorChave = new Map<string, string>();
    for (const item of data) {
      if (item.path && item.signedUrl && !item.error) urlPorChave.set(item.path, item.signedUrl);
    }
    return chaves.map((chave) => urlPorChave.get(chave) ?? null);
  }

  private urlPublica(chave: string): string {
    return this.cliente.storage.from(this.bucket).getPublicUrl(chave).data.publicUrl;
  }

  /** Descobre uma vez se o bucket é público ou privado, assim funciona com qualquer um dos dois. */
  private ehPublico(): Promise<boolean> {
    this.bucketEhPublico ??= this.cliente.storage.getBucket(this.bucket).then(({ data, error }) => {
      if (error || !data) {
        this.bucketEhPublico = undefined; // tenta de novo no próximo pedido
        throw new Error(`Supabase Storage: não consegui ler o bucket "${this.bucket}" (${error?.message ?? "sem resposta"}).`);
      }
      return data.public;
    });
    return this.bucketEhPublico;
  }
}
