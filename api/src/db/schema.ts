import { index, integer, pgEnum, pgTable, text, timestamp, unique, uuid, varchar } from "drizzle-orm/pg-core";

export const tipoMidiaEnum = pgEnum("tipo_midia", ["AUDIO", "VIDEO"]);
export const statusMusicaEnum = pgEnum("status_musica", ["RASCUNHO", "PRONTA"]);
export const cantorEnum = pgEnum("cantor", ["A", "B", "AMBOS"]);

export type TipoMidia = (typeof tipoMidiaEnum.enumValues)[number];
export type StatusMusica = (typeof statusMusicaEnum.enumValues)[number];
export type Cantor = (typeof cantorEnum.enumValues)[number];

export const usuarios = pgTable("usuarios", {
  id: uuid("id").primaryKey().defaultRandom(),
  nome: varchar("nome", { length: 80 }).notNull(),
  email: varchar("email", { length: 160 }).notNull().unique(),
  senhaHash: text("senha_hash").notNull(),
  criadoEm: timestamp("criado_em").notNull().defaultNow(),
});

export const presetsLegenda = pgTable(
  "presets_legenda",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    usuarioId: uuid("usuario_id").notNull().references(() => usuarios.id, { onDelete: "cascade" }),
    nome: varchar("nome", { length: 60 }).notNull(),
    fonte: varchar("fonte", { length: 60 }).notNull().default("Archivo"),
    tamanho: integer("tamanho").notNull().default(48),
    corA: varchar("cor_a", { length: 7 }).notNull().default("#FF2D3F"),
    corB: varchar("cor_b", { length: 7 }).notNull().default("#7FE3FF"),
    corAmbos: varchar("cor_ambos", { length: 7 }).notNull().default("#FFC93C"),
    contorno: integer("contorno").notNull().default(0),
    brilho: integer("brilho").notNull().default(50),
    posicao: varchar("posicao", { length: 20 }).notNull().default("centro"),
    efeito: varchar("efeito", { length: 30 }).notNull().default("preenchimento"),
  },
  (t) => [index("presets_usuario_idx").on(t.usuarioId)],
);

// O banco guarda só a URL da mídia (e a chave no serviço de armazenamento), nunca o arquivo.
export const musicas = pgTable(
  "musicas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    usuarioId: uuid("usuario_id").notNull().references(() => usuarios.id, { onDelete: "cascade" }),
    titulo: varchar("titulo", { length: 120 }).notNull(),
    artista: varchar("artista", { length: 120 }).notNull().default(""),
    midiaUrl: text("midia_url").notNull(),
    midiaChave: text("midia_chave").notNull(),
    tipoMidia: tipoMidiaEnum("tipo_midia").notNull(),
    duracaoSegundos: integer("duracao_segundos"),
    status: statusMusicaEnum("status").notNull().default("RASCUNHO"),
    presetId: uuid("preset_id").references(() => presetsLegenda.id, { onDelete: "set null" }),
    criadoEm: timestamp("criado_em").notNull().defaultNow(),
  },
  (t) => [index("musicas_usuario_idx").on(t.usuarioId)],
);

export const linhasLetra = pgTable(
  "linhas_letra",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    musicaId: uuid("musica_id").notNull().references(() => musicas.id, { onDelete: "cascade" }),
    ordem: integer("ordem").notNull(),
    texto: varchar("texto", { length: 300 }).notNull(),
    inicioMs: integer("inicio_ms"), // null = ainda sem tempo (rascunho)
    cantor: cantorEnum("cantor").notNull().default("AMBOS"),
  },
  (t) => [unique("linhas_musica_ordem_uq").on(t.musicaId, t.ordem)],
);

// Apresentacao e SalaDueto (Desejável) entram depois da etapa 5.
