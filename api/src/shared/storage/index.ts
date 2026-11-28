import { env } from "../../config/env";
import { DiscoStorage } from "./DiscoStorage";
import { SupabaseStorage } from "./SupabaseStorage";
import type { StorageService } from "./StorageService";

// Único ponto de troca de armazenamento.
// Com as variáveis SUPABASE_* preenchidas (Render), a mídia vai para o bucket; sem elas, para o disco (dev local).
function escolherStorage(): StorageService {
  const url = env.SUPABASE_URL;
  const chaveSecreta = env.SUPABASE_CHAVE_SECRETA;
  const bucket = env.SUPABASE_BUCKET;

  if (url && chaveSecreta && bucket) {
    console.log(`Armazenamento de mídia: Supabase (bucket "${bucket}")`);
    return new SupabaseStorage({ url, chaveSecreta, bucket });
  }

  // Configuração pela metade é erro: melhor falhar no boot do que mandar vídeo para um disco que o Render apaga.
  if (url || chaveSecreta || bucket) {
    throw new Error("Configuração do Supabase incompleta: defina SUPABASE_URL, SUPABASE_SECRET_KEY e SUPABASE_BUCKET.");
  }

  console.warn("Armazenamento de mídia: DISCO LOCAL (variáveis SUPABASE_* ausentes). Use só em desenvolvimento.");
  return new DiscoStorage();
}

export const storage: StorageService = escolherStorage();
