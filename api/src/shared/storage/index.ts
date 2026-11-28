import { DiscoStorage } from "./DiscoStorage";
import type { StorageService } from "./StorageService";

// Único ponto de troca: em produção, apontar para a classe de Cloudflare R2, Cloudinary ou Supabase.
export const storage: StorageService = new DiscoStorage();
