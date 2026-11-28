import { z } from "zod";

const titulo = z.string().trim().min(1, "Informe o título.").max(120);
const artista = z.string().trim().max(120);
const letraEmTexto = z.string().max(20000);

export const idDaMusicaSchema = z.object({ id: z.string().uuid("Id inválido.") });

export const filtrosDaListaSchema = z.object({
  busca: z.string().trim().max(120).optional(),
  status: z.enum(["RASCUNHO", "PRONTA"]).optional(),
});

export const novaMusicaSchema = z.object({
  titulo,
  artista: artista.default(""),
  letra: letraEmTexto.optional(),
});

export const edicaoDaMusicaSchema = z.object({
  titulo: titulo.optional(),
  artista: artista.optional(),
  letra: letraEmTexto.optional(),
});

export const letraEmTextoSchema = z.object({ letra: letraEmTexto });

// Corpo que o editor de letra vai mandar ao sincronizar: tempos marcados à mão.
export const linhasDaLetraSchema = z.object({
  linhas: z
    .array(
      z.object({
        texto: z.string().trim().min(1).max(300),
        inicioMs: z.number().int().min(0).nullable(),
        cantor: z.enum(["A", "B", "AMBOS"]).default("AMBOS"),
      }),
    )
    .max(500),
});

export type FiltrosDaLista = z.infer<typeof filtrosDaListaSchema>;
export type NovaMusicaDto = z.infer<typeof novaMusicaSchema>;
export type EdicaoDaMusicaDto = z.infer<typeof edicaoDaMusicaSchema>;
export type LinhasDaLetraDto = z.infer<typeof linhasDaLetraSchema>;
