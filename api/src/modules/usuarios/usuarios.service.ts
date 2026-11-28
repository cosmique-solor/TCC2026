import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../config/env";
import { AppError } from "../../shared/errors";
import type { CadastroDto, LoginDto } from "./usuarios.schema";
import { usuariosRepository, type UsuarioDoBanco } from "./usuarios.repository";

const CUSTO_DO_HASH = 10;

function montarRespostaDeSessao(usuario: UsuarioDoBanco) {
  const token = jwt.sign({}, env.JWT_SECRET, { subject: usuario.id, expiresIn: "7d" });
  // A senha (mesmo em hash) nunca sai da API.
  return { token, usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email } };
}

export const usuariosService = {
  async cadastrarUsuario(dto: CadastroDto) {
    if (await usuariosRepository.buscarUsuarioPorEmail(dto.email)) {
      throw new AppError("Este e-mail já está cadastrado.", 409);
    }
    const senhaHash = await bcrypt.hash(dto.senha, CUSTO_DO_HASH);
    const usuario = await usuariosRepository.criarUsuario({ nome: dto.nome, email: dto.email, senhaHash });
    return montarRespostaDeSessao(usuario);
  },

  async entrarComEmailESenha(dto: LoginDto) {
    const usuario = await usuariosRepository.buscarUsuarioPorEmail(dto.email);
    const senhaConfere = usuario ? await bcrypt.compare(dto.senha, usuario.senhaHash) : false;
    // Mesma mensagem para "e-mail não existe" e "senha errada": não revela quem tem conta.
    if (!usuario || !senhaConfere) throw new AppError("E-mail ou senha incorretos.", 401);
    return montarRespostaDeSessao(usuario);
  },
};
