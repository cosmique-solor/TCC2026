CREATE TYPE "public"."cantor" AS ENUM('A', 'B', 'AMBOS');--> statement-breakpoint
CREATE TYPE "public"."status_musica" AS ENUM('RASCUNHO', 'PRONTA');--> statement-breakpoint
CREATE TYPE "public"."tipo_midia" AS ENUM('AUDIO', 'VIDEO');--> statement-breakpoint
CREATE TABLE "linhas_letra" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"musica_id" uuid NOT NULL,
	"ordem" integer NOT NULL,
	"texto" varchar(300) NOT NULL,
	"inicio_ms" integer,
	"cantor" "cantor" DEFAULT 'AMBOS' NOT NULL,
	CONSTRAINT "linhas_musica_ordem_uq" UNIQUE("musica_id","ordem")
);
--> statement-breakpoint
CREATE TABLE "musicas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"usuario_id" uuid NOT NULL,
	"titulo" varchar(120) NOT NULL,
	"artista" varchar(120) DEFAULT '' NOT NULL,
	"midia_url" text NOT NULL,
	"midia_chave" text NOT NULL,
	"tipo_midia" "tipo_midia" NOT NULL,
	"duracao_segundos" integer,
	"status" "status_musica" DEFAULT 'RASCUNHO' NOT NULL,
	"preset_id" uuid,
	"criado_em" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "presets_legenda" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"usuario_id" uuid NOT NULL,
	"nome" varchar(60) NOT NULL,
	"fonte" varchar(60) DEFAULT 'Archivo' NOT NULL,
	"tamanho" integer DEFAULT 48 NOT NULL,
	"cor_a" varchar(7) DEFAULT '#FF2D3F' NOT NULL,
	"cor_b" varchar(7) DEFAULT '#7FE3FF' NOT NULL,
	"cor_ambos" varchar(7) DEFAULT '#FFC93C' NOT NULL,
	"contorno" integer DEFAULT 0 NOT NULL,
	"brilho" integer DEFAULT 50 NOT NULL,
	"posicao" varchar(20) DEFAULT 'centro' NOT NULL,
	"efeito" varchar(30) DEFAULT 'preenchimento' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "usuarios" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nome" varchar(80) NOT NULL,
	"email" varchar(160) NOT NULL,
	"senha_hash" text NOT NULL,
	"criado_em" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "usuarios_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "linhas_letra" ADD CONSTRAINT "linhas_letra_musica_id_musicas_id_fk" FOREIGN KEY ("musica_id") REFERENCES "public"."musicas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "musicas" ADD CONSTRAINT "musicas_usuario_id_usuarios_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "musicas" ADD CONSTRAINT "musicas_preset_id_presets_legenda_id_fk" FOREIGN KEY ("preset_id") REFERENCES "public"."presets_legenda"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "presets_legenda" ADD CONSTRAINT "presets_legenda_usuario_id_usuarios_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "musicas_usuario_idx" ON "musicas" USING btree ("usuario_id");--> statement-breakpoint
CREATE INDEX "presets_usuario_idx" ON "presets_legenda" USING btree ("usuario_id");