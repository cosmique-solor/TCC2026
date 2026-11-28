import { AppError } from "../../shared/errors";
import { storage } from "../../shared/storage";
import { converterTextoEmLinhas, type LinhaDaLetra } from "./letra.parser";
import { validarArquivoDeMidia } from "./midia.validador";
import { musicasRepository, type LinhaDoBanco, type MusicaDoBanco } from "./musicas.repository";
import { calcularStatusDaMusica, ordenarLinhasPorTempoSeCompleta } from "./musicas.regras";
import type { EdicaoDaMusicaDto, FiltrosDaLista, LinhasDaLetraDto, NovaMusicaDto } from "./musicas.schema";

// Não devolvemos `midiaChave`: é detalhe interno do storage.
function montarRespostaDaMusica(m: MusicaDoBanco, midiaUrl: string) {
  return {
    id: m.id,
    titulo: m.titulo,
    artista: m.artista,
    midiaUrl,
    tipoMidia: m.tipoMidia,
    duracaoSegundos: m.duracaoSegundos,
    status: m.status,
    presetId: m.presetId,
    criadoEm: m.criadoEm,
  };
}

const montarRespostaDaLinha = (l: LinhaDoBanco) => ({ ordem: l.ordem, texto: l.texto, inicioMs: l.inicioMs, cantor: l.cantor });

/**
 * A URL de reprodução é pedida ao storage a cada resposta: em bucket privado ela expira, então a que está
 * no banco (`midiaUrl`) não serve como fonte. Se o storage não achar o arquivo, devolve "" (o player mostra
 * erro de mídia) em vez de cair numa URL antiga do banco, que poderia apontar para localhost.
 */
async function resolverUrlsDeMidia(lista: MusicaDoBanco[]): Promise<string[]> {
  const urls = await storage.obterUrls(lista.map((m) => m.midiaChave));
  return lista.map((m, indice) => {
    const url = urls[indice];
    if (!url) console.warn(`Mídia não encontrada no storage: chave "${m.midiaChave}" (música ${m.id}).`);
    return url ?? "";
  });
}

async function exigirMusicaDoUsuario(usuarioId: string, musicaId: string): Promise<MusicaDoBanco> {
  const musica = await musicasRepository.buscarMusicaDoUsuario(usuarioId, musicaId);
  // 404 também para música de outra pessoa: não revela que ela existe.
  if (!musica) throw new AppError("Música não encontrada.", 404);
  return musica;
}

async function aplicarLetraNaMusica(musicaId: string, linhas: LinhaDaLetra[]) {
  const linhasOrdenadas = ordenarLinhasPorTempoSeCompleta(linhas);
  const status = calcularStatusDaMusica(linhasOrdenadas);
  await musicasRepository.substituirLinhasDaLetra(musicaId, linhasOrdenadas, status);
  return { status, totalDeLinhas: linhasOrdenadas.length };
}

async function montarMusicaComLinhas(musica: MusicaDoBanco) {
  const [linhas, [midiaUrl = ""]] = await Promise.all([
    musicasRepository.listarLinhasDaMusica(musica.id),
    resolverUrlsDeMidia([musica]),
  ]);
  return { ...montarRespostaDaMusica(musica, midiaUrl), linhas: linhas.map(montarRespostaDaLinha) };
}

export const musicasService = {
  async listarMusicasDoUsuario(usuarioId: string, filtros: FiltrosDaLista) {
    const lista = await musicasRepository.listarMusicasDoUsuario(usuarioId, filtros);
    const urls = await resolverUrlsDeMidia(lista);
    return lista.map((musica, indice) => montarRespostaDaMusica(musica, urls[indice] ?? ""));
  },

  async obterMusicaDoUsuario(usuarioId: string, musicaId: string) {
    return montarMusicaComLinhas(await exigirMusicaDoUsuario(usuarioId, musicaId));
  },

  async criarMusicaComMidia(usuarioId: string, dto: NovaMusicaDto, arquivo: Express.Multer.File | undefined) {
    if (!arquivo) throw new AppError("Envie um arquivo MP3 ou MP4 no campo “arquivo”.", 400);
    const { tipo, extensao } = validarArquivoDeMidia(arquivo);

    const salvo = await storage.salvarArquivo({ buffer: arquivo.buffer, extensao });
    try {
      const musica = await musicasRepository.criarMusica({
        usuarioId,
        titulo: dto.titulo,
        artista: dto.artista,
        midiaUrl: salvo.url,
        midiaChave: salvo.chave,
        tipoMidia: tipo,
      });
      const linhas = dto.letra ? converterTextoEmLinhas(dto.letra) : [];
      const resultado = linhas.length > 0 ? await aplicarLetraNaMusica(musica.id, linhas) : { status: musica.status, totalDeLinhas: 0 };
      const [midiaUrl = ""] = await resolverUrlsDeMidia([musica]);
      return { ...montarRespostaDaMusica(musica, midiaUrl), ...resultado };
    } catch (erro) {
      await storage.removerArquivo(salvo.chave); // não deixa arquivo órfão se o banco falhar
      throw erro;
    }
  },

  async editarDadosDaMusica(usuarioId: string, musicaId: string, dto: EdicaoDaMusicaDto) {
    await exigirMusicaDoUsuario(usuarioId, musicaId);
    const dados: { titulo?: string; artista?: string } = {};
    if (dto.titulo !== undefined) dados.titulo = dto.titulo;
    if (dto.artista !== undefined) dados.artista = dto.artista;
    if (Object.keys(dados).length > 0) await musicasRepository.atualizarDadosDaMusica(musicaId, dados);
    if (dto.letra !== undefined) await aplicarLetraNaMusica(musicaId, converterTextoEmLinhas(dto.letra));
    return this.obterMusicaDoUsuario(usuarioId, musicaId);
  },

  async substituirLetraPorTexto(usuarioId: string, musicaId: string, letra: string) {
    await exigirMusicaDoUsuario(usuarioId, musicaId);
    return aplicarLetraNaMusica(musicaId, converterTextoEmLinhas(letra));
  },

  async substituirLinhasDaLetra(usuarioId: string, musicaId: string, dto: LinhasDaLetraDto) {
    await exigirMusicaDoUsuario(usuarioId, musicaId);
    return aplicarLetraNaMusica(musicaId, dto.linhas);
  },

  /** Só músicas PRONTAS abrem no Palco. A regra fica no servidor, não só na tela. */
  async abrirMusicaNoPalco(usuarioId: string, musicaId: string) {
    const musica = await exigirMusicaDoUsuario(usuarioId, musicaId);
    if (musica.status !== "PRONTA") {
      throw new AppError("Esta música ainda é um rascunho. Sincronize a letra antes de cantar.", 409);
    }
    return montarMusicaComLinhas(musica);
  },

  async excluirMusicaDoUsuario(usuarioId: string, musicaId: string): Promise<void> {
    const musica = await exigirMusicaDoUsuario(usuarioId, musicaId);
    await musicasRepository.excluirMusica(musica.id);
    await storage.removerArquivo(musica.midiaChave).catch(console.error);
  },
};
