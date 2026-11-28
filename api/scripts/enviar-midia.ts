/**
 * Sobe um MP3/MP4 que já está no seu computador para o bucket do Supabase e registra a música no Neon.
 * Usa o mesmo caminho da API (musicasService): validação do arquivo, upload e insert no banco.
 *
 * Uso (na pasta api):
 *   npm run midia:enviar -- --email voce@email.com --titulo "Nome da música" [--artista "Nome"] [--arquivo uploads/x.mp4] [--letra letra.lrc]
 *
 * Sem --arquivo, usa o único .mp4/.mp3 da pasta uploads/. Precisa de DATABASE_URL e SUPABASE_* no .env.
 */
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { env } from "../src/config/env";
import { pool } from "../src/db/client";
import { musicasService } from "../src/modules/musicas/musicas.service";
import { usuariosRepository } from "../src/modules/usuarios/usuarios.repository";
import { AppError } from "../src/shared/errors";

const TIPOS: Record<string, string> = { ".mp3": "audio/mpeg", ".mp4": "video/mp4" };

function falhar(mensagem: string): never {
  throw new AppError(mensagem);
}

async function descobrirArquivoPadrao(): Promise<string> {
  const pasta = path.resolve(process.cwd(), "uploads");
  const candidatos = (await readdir(pasta).catch(() => [])).filter((nome) => path.extname(nome).toLowerCase() in TIPOS);
  if (candidatos.length === 1 && candidatos[0]) return path.join(pasta, candidatos[0]);
  return falhar(
    candidatos.length === 0
      ? "Nenhum .mp3/.mp4 em uploads/. Informe o caminho com --arquivo."
      : `Há ${candidatos.length} arquivos em uploads/. Escolha um com --arquivo.`,
  );
}

async function principal(): Promise<void> {
  const { values } = parseArgs({
    options: {
      email: { type: "string" },
      titulo: { type: "string" },
      artista: { type: "string", default: "" },
      arquivo: { type: "string" },
      letra: { type: "string" },
    },
  });
  if (!values.email || !values.titulo) falhar('Informe --email (dono da música) e --titulo "Nome da música".');

  // Sem isso, o serviço cairia no disco local e o "upload" não chegaria ao bucket.
  if (!env.SUPABASE_URL || !env.SUPABASE_CHAVE_SECRETA || !env.SUPABASE_BUCKET) {
    falhar("Defina SUPABASE_URL, SUPABASE_SECRET_KEY e SUPABASE_BUCKET no .env antes de rodar.");
  }

  const usuario = await usuariosRepository.buscarUsuarioPorEmail(values.email.trim().toLowerCase());
  if (!usuario) falhar(`Não existe usuário com o e-mail ${values.email}. Crie a conta no app primeiro.`);

  const caminho = path.resolve(values.arquivo ?? (await descobrirArquivoPadrao()));
  const mimetype = TIPOS[path.extname(caminho).toLowerCase()];
  if (!mimetype) falhar("Só aceito arquivos .mp3 ou .mp4.");
  const buffer = await readFile(caminho).catch(() => falhar(`Não consegui ler o arquivo: ${caminho}`));
  const letra = values.letra ? await readFile(path.resolve(values.letra), "utf8").catch(() => falhar("Não consegui ler o arquivo de letra.")) : undefined;

  console.log(`Enviando ${path.basename(caminho)} (${(buffer.length / 1024 / 1024).toFixed(1)} MB) para o bucket "${env.SUPABASE_BUCKET}"...`);

  // O serviço só usa buffer, mimetype e size; o resto do tipo do multer não importa aqui.
  const arquivo = { buffer, mimetype, size: buffer.length, originalname: path.basename(caminho) } as Express.Multer.File;
  const musica = await musicasService.criarMusicaComMidia(
    usuario.id,
    { titulo: values.titulo, artista: values.artista ?? "", ...(letra !== undefined ? { letra } : {}) },
    arquivo,
  );

  console.log("\nPronto. Música registrada no Neon:");
  console.log(`  id:      ${musica.id}`);
  console.log(`  título:  ${musica.titulo}`);
  console.log(`  tipo:    ${musica.tipoMidia}`);
  console.log(`  status:  ${musica.status}${musica.status === "RASCUNHO" ? " (falta letra com tempo para abrir no Palco)" : ""}`);
  console.log(`  url:     ${musica.midiaUrl}`);
}

principal()
  .catch((erro: unknown) => {
    const mensagem = erro instanceof Error ? (erro instanceof AppError ? erro.mensagem : erro.message) : String(erro);
    console.error(`\nFalhou: ${mensagem}`);
    if (/maximum allowed size|exceeded|too large|413/i.test(mensagem)) {
      console.error(
        "\nO Supabase recusou o tamanho. No plano Free o limite é 50 MB por arquivo (Storage > Settings, e o limite do bucket).\n" +
          "Opções: assinar o Pro e subir o limite global, ou reduzir o vídeo (veja o comando ffmpeg que passei na conversa).",
      );
    }
    process.exitCode = 1;
  })
  .finally(() => pool.end());
