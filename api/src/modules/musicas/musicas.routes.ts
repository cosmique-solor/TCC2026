import { Router } from "express";
import { autenticar } from "../../shared/middlewares/autenticar";
import { receberArquivoDeMidia } from "../../shared/middlewares/receberArquivo";
import { musicasController } from "./musicas.controller";

export const musicasRoutes = Router();

musicasRoutes.use(autenticar); // tudo daqui exige login

musicasRoutes.get("/", musicasController.listarMusicas);
musicasRoutes.post("/", receberArquivoDeMidia, musicasController.criarMusica);
musicasRoutes.get("/:id", musicasController.obterMusica);
musicasRoutes.patch("/:id", musicasController.editarMusica);
musicasRoutes.delete("/:id", musicasController.excluirMusica);
musicasRoutes.put("/:id/letra", musicasController.substituirLetraPorTexto);
musicasRoutes.put("/:id/linhas", musicasController.substituirLinhasDaLetra);
musicasRoutes.get("/:id/palco", musicasController.abrirMusicaNoPalco);
