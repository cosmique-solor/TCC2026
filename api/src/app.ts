import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { usuariosRoutes } from "./modules/usuarios/usuarios.routes";
import { musicasRoutes } from "./modules/musicas/musicas.routes";
import { tratarErros } from "./shared/middlewares/tratarErros";
import { DIRETORIO_UPLOADS } from "./shared/storage/DiscoStorage";

const app = express();

app.use(cors({ origin: env.CORS_ORIGEM }));
app.use(express.json({ limit: "1mb" }));

app.get("/saude", (_req, res) => {
  res.json({ ok: true });
});
app.use("/arquivos", express.static(DIRETORIO_UPLOADS)); // só no modo disco (dev); serve Range, necessário para pular no áudio
app.use("/usuarios", usuariosRoutes);
app.use("/musicas", musicasRoutes);

app.use(tratarErros); // sempre por último
export { app };