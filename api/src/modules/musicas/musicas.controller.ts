import type { Request, Response } from "express";
import { obterUsuarioLogado } from "../../shared/middlewares/autenticar";
import {
  edicaoDaMusicaSchema,
  filtrosDaListaSchema,
  idDaMusicaSchema,
  letraEmTextoSchema,
  linhasDaLetraSchema,
  novaMusicaSchema,
} from "./musicas.schema";
import { musicasService } from "./musicas.service";

export const musicasController = {
  async listarMusicas(req: Request, res: Response): Promise<void> {
    const filtros = filtrosDaListaSchema.parse(req.query);
    res.json(await musicasService.listarMusicasDoUsuario(obterUsuarioLogado(req), filtros));
  },

  async obterMusica(req: Request, res: Response): Promise<void> {
    const { id } = idDaMusicaSchema.parse(req.params);
    res.json(await musicasService.obterMusicaDoUsuario(obterUsuarioLogado(req), id));
  },

  async criarMusica(req: Request, res: Response): Promise<void> {
    const dto = novaMusicaSchema.parse(req.body);
    res.status(201).json(await musicasService.criarMusicaComMidia(obterUsuarioLogado(req), dto, req.file));
  },

  async editarMusica(req: Request, res: Response): Promise<void> {
    const { id } = idDaMusicaSchema.parse(req.params);
    const dto = edicaoDaMusicaSchema.parse(req.body);
    res.json(await musicasService.editarDadosDaMusica(obterUsuarioLogado(req), id, dto));
  },

  async substituirLetraPorTexto(req: Request, res: Response): Promise<void> {
    const { id } = idDaMusicaSchema.parse(req.params);
    const { letra } = letraEmTextoSchema.parse(req.body);
    res.json(await musicasService.substituirLetraPorTexto(obterUsuarioLogado(req), id, letra));
  },

  async substituirLinhasDaLetra(req: Request, res: Response): Promise<void> {
    const { id } = idDaMusicaSchema.parse(req.params);
    const dto = linhasDaLetraSchema.parse(req.body);
    res.json(await musicasService.substituirLinhasDaLetra(obterUsuarioLogado(req), id, dto));
  },

  async abrirMusicaNoPalco(req: Request, res: Response): Promise<void> {
    const { id } = idDaMusicaSchema.parse(req.params);
    res.json(await musicasService.abrirMusicaNoPalco(obterUsuarioLogado(req), id));
  },

  async excluirMusica(req: Request, res: Response): Promise<void> {
    const { id } = idDaMusicaSchema.parse(req.params);
    await musicasService.excluirMusicaDoUsuario(obterUsuarioLogado(req), id);
    res.status(204).end();
  },
};
