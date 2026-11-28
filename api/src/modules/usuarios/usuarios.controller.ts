import type { Request, Response } from "express";
import { cadastroSchema, loginSchema } from "./usuarios.schema";
import { usuariosService } from "./usuarios.service";

export const usuariosController = {
  async cadastrarUsuario(req: Request, res: Response): Promise<void> {
    const dto = cadastroSchema.parse(req.body);
    res.status(201).json(await usuariosService.cadastrarUsuario(dto));
  },

  async entrarComEmailESenha(req: Request, res: Response): Promise<void> {
    const dto = loginSchema.parse(req.body);
    res.json(await usuariosService.entrarComEmailESenha(dto));
  },
};
