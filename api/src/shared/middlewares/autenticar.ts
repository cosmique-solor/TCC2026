import type { Request, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../../config/env";
import { AppError } from "../errors";

export const autenticar: RequestHandler = (req, _res, next) => {
  const cabecalho = req.headers.authorization;
  if (!cabecalho?.startsWith("Bearer ")) throw new AppError("Faça login para continuar.", 401);

  try {
    const payload = jwt.verify(cabecalho.slice(7), env.JWT_SECRET);
    if (typeof payload === "string" || typeof payload.sub !== "string") throw new Error("token inválido");
    req.usuarioId = payload.sub;
    next();
  } catch {
    throw new AppError("Sessão expirada. Entre novamente.", 401);
  }
};

/** Devolve o id do usuário logado ou lança 401. Evita `!` e `as` nos controllers. */
export function obterUsuarioLogado(req: Request): string {
  if (!req.usuarioId) throw new AppError("Faça login para continuar.", 401);
  return req.usuarioId;
}
