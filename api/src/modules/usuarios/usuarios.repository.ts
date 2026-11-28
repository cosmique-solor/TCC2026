import { eq } from "drizzle-orm";
import { db } from "../../db/client";
import { usuarios } from "../../db/schema";

export type UsuarioDoBanco = typeof usuarios.$inferSelect;

export const usuariosRepository = {
  async buscarUsuarioPorEmail(email: string): Promise<UsuarioDoBanco | undefined> {
    const [usuario] = await db.select().from(usuarios).where(eq(usuarios.email, email)).limit(1);
    return usuario;
  },

  async criarUsuario(dados: { nome: string; email: string; senhaHash: string }): Promise<UsuarioDoBanco> {
    const [usuario] = await db.insert(usuarios).values(dados).returning();
    if (!usuario) throw new Error("Falha ao inserir o usuário.");
    return usuario;
  },
};
