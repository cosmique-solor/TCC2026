import type { Sessao } from "../types/api";
import { requisitar } from "./cliente";

export const cadastrarUsuario = (dados: { nome: string; email: string; senha: string }) =>
  requisitar<Sessao>("/usuarios/cadastro", { metodo: "POST", corpo: dados });

export const entrarComEmailESenha = (dados: { email: string; senha: string }) =>
  requisitar<Sessao>("/usuarios/login", { metodo: "POST", corpo: dados });
