export type TipoMidia = "AUDIO" | "VIDEO";
export type StatusMusica = "RASCUNHO" | "PRONTA";
export type Cantor = "A" | "B" | "AMBOS";

export interface UsuarioPublico {
  id: string;
  nome: string;
  email: string;
}

export interface Sessao {
  token: string;
  usuario: UsuarioPublico;
}

export interface Musica {
  id: string;
  titulo: string;
  artista: string;
  midiaUrl: string;
  tipoMidia: TipoMidia;
  duracaoSegundos: number | null;
  status: StatusMusica;
  presetId: string | null;
  criadoEm: string;
}

export interface LinhaLetra {
  ordem: number;
  texto: string;
  inicioMs: number | null;
  cantor: Cantor;
}

export interface MusicaComLinhas extends Musica {
  linhas: LinhaLetra[];
}
