import multer from "multer";

// Fica em memória só até o service validar e mandar para o storage. Teto geral = maior limite (vídeo, 100 MB).
export const receberArquivoDeMidia = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024, files: 1 },
}).single("arquivo");
