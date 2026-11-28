import { Router } from "express";
import { usuariosController } from "./usuarios.controller";

export const usuariosRoutes = Router();

usuariosRoutes.post("/cadastro", usuariosController.cadastrarUsuario);
usuariosRoutes.post("/login", usuariosController.entrarComEmailESenha);
// Logout: com JWT, quem "sai" é o front, apagando o token guardado.
