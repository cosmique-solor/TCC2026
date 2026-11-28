import type { ErrorRequestHandler } from "express";
import multer from "multer";
import { ZodError } from "zod";
import { AppError } from "../errors";

export const tratarErros: ErrorRequestHandler = (erro: unknown, _req, res, _next) => {
  if (erro instanceof AppError) {
    res.status(erro.status).json({ erro: erro.mensagem });
    return;
  }
  if (erro instanceof ZodError) {
    res.status(400).json({
      erro: "Dados inválidos.",
      detalhes: erro.issues.map((i) => ({ campo: i.path.map(String).join("."), mensagem: i.message })),
    });
    return;
  }
  if (erro instanceof multer.MulterError) {
    const status = erro.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    res.status(status).json({ erro: status === 413 ? "O arquivo é grande demais." : "Falha no envio do arquivo." });
    return;
  }
  console.error(erro);
  res.status(500).json({ erro: "Erro interno. Tente novamente." });
};
