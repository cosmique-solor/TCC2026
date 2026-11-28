import "dotenv/config";
import { z } from "zod";

// Variáveis de ambiente também são "dados de fora": passam por Zod.
const esquemaDoAmbiente = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(16),
  PORT: z.coerce.number().int().default(3333),
  URL_PUBLICA: z.string().default("https://karaokelivesingerapi.onrender.com"),
  CORS_ORIGEM: z.string().default("https://livekaraokesinger.vercel.app"),

  // Supabase Storage (produção). Se nenhuma estiver definida, a API usa o disco local (só para desenvolvimento).
  SUPABASE_URL: z.string().url().optional(),
  SUPABASE_SECRET_KEY: z.string().min(1).optional(), // chave "secret" (sb_secret_...) — nunca vai para o front
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(), // nome antigo da mesma chave, aceito como alternativa
  SUPABASE_BUCKET: z.string().min(1).default("videos"), // nome do bucket no Supabase Storage
});

const resultado = esquemaDoAmbiente.safeParse(process.env);

if (!resultado.success) {
  const problemas = resultado.error.issues.map((i) => `  - ${i.path.map(String).join(".")}`).join("\n");
  console.error(
    [
      "",
      "Falta configurar a API. Estas variáveis estão ausentes ou inválidas:",
      problemas,
      "",
      "Como resolver:",
      "  1. Na pasta api, copie .env.example para .env (Windows: copy .env.example .env)",
      "  2. Abra o .env e preencha DATABASE_URL (string de conexão do Neon) e JWT_SECRET (mínimo 16 caracteres)",
      "  3. Rode de novo: npm run dev",
      "",
    ].join("\n"),
  );
  process.exit(1);
}

export const env = {
  ...resultado.data,
  /** A chave secreta do Supabase, venha ela com o nome novo ou com o antigo. */
  SUPABASE_CHAVE_SECRETA: resultado.data.SUPABASE_SECRET_KEY ?? resultado.data.SUPABASE_SERVICE_ROLE_KEY,
};
