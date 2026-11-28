import "dotenv/config";
import { z } from "zod";

// Variáveis de ambiente também são "dados de fora": passam por Zod.
const esquemaDoAmbiente = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(16),
  PORT: z.coerce.number().int().default(3333),
  URL_PUBLICA: z.string().default("https://karaokelivesingerapi.onrender.com"),
  CORS_ORIGEM: z.string().default("https://livekaraokesinger.vercel.app"),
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

export const env = resultado.data;
