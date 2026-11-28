import { and, asc, desc, eq, ilike, or } from "drizzle-orm";
import { db } from "../../db/client";
import { linhasLetra, musicas, type StatusMusica } from "../../db/schema";
import type { LinhaDaLetra } from "./letra.parser";

export type MusicaDoBanco = typeof musicas.$inferSelect;
export type NovaMusicaNoBanco = typeof musicas.$inferInsert;
export type LinhaDoBanco = typeof linhasLetra.$inferSelect;

const escaparCuringasDoLike = (texto: string) => texto.replace(/[\\%_]/g, "\\$&");

export const musicasRepository = {
  async listarMusicasDoUsuario(
    usuarioId: string,
    filtros: { busca?: string | undefined; status?: StatusMusica | undefined },
  ): Promise<MusicaDoBanco[]> {
    const termo = filtros.busca ? `%${escaparCuringasDoLike(filtros.busca)}%` : undefined;
    return db
      .select()
      .from(musicas)
      .where(
        and(
          eq(musicas.usuarioId, usuarioId),
          filtros.status ? eq(musicas.status, filtros.status) : undefined,
          termo ? or(ilike(musicas.titulo, termo), ilike(musicas.artista, termo)) : undefined,
        ),
      )
      .orderBy(desc(musicas.criadoEm));
  },

  // Sempre filtra por usuarioId: é isso que garante "uma pessoa nunca vê músicas de outra".
  async buscarMusicaDoUsuario(usuarioId: string, musicaId: string): Promise<MusicaDoBanco | undefined> {
    const [musica] = await db
      .select()
      .from(musicas)
      .where(and(eq(musicas.id, musicaId), eq(musicas.usuarioId, usuarioId)))
      .limit(1);
    return musica;
  },

  async listarLinhasDaMusica(musicaId: string): Promise<LinhaDoBanco[]> {
    return db.select().from(linhasLetra).where(eq(linhasLetra.musicaId, musicaId)).orderBy(asc(linhasLetra.ordem));
  },

  async criarMusica(dados: NovaMusicaNoBanco): Promise<MusicaDoBanco> {
    const [musica] = await db.insert(musicas).values(dados).returning();
    if (!musica) throw new Error("Falha ao inserir a música.");
    return musica;
  },

  async atualizarDadosDaMusica(musicaId: string, dados: { titulo?: string; artista?: string }): Promise<void> {
    await db.update(musicas).set(dados).where(eq(musicas.id, musicaId));
  },

  async excluirMusica(musicaId: string): Promise<void> {
    await db.delete(musicas).where(eq(musicas.id, musicaId)); // as linhas saem junto (ON DELETE CASCADE)
  },

  /** Troca a letra inteira e o status na mesma transação: nunca fica letra nova com status velho. */
  async substituirLinhasDaLetra(musicaId: string, linhas: LinhaDaLetra[], status: StatusMusica): Promise<void> {
    await db.transaction(async (tx) => {
      await tx.delete(linhasLetra).where(eq(linhasLetra.musicaId, musicaId));
      if (linhas.length > 0) {
        await tx.insert(linhasLetra).values(linhas.map((linha, indice) => ({ ...linha, musicaId, ordem: indice + 1 })));
      }
      await tx.update(musicas).set({ status }).where(eq(musicas.id, musicaId));
    });
  },
};
