import type { Musica, MusicaComLinhas, StatusMusica } from "../types/api";
import { ErroDaApi, URL_DA_API, extrairMensagem, lerJsonSeguro, requisitar } from "./cliente";

export function listarMusicas(token: string, filtros: { busca: string; status?: StatusMusica }) {
  const parametros = new URLSearchParams();
  if (filtros.busca) parametros.set("busca", filtros.busca);
  if (filtros.status) parametros.set("status", filtros.status);
  const consulta = parametros.toString();
  return requisitar<Musica[]>(`/musicas${consulta ? `?${consulta}` : ""}`, { token });
}

export const obterMusica = (token: string, id: string) => requisitar<MusicaComLinhas>(`/musicas/${id}`, { token });

/** Só devolve se a música estiver PRONTA; rascunho dá 409 (regra do servidor). */
export const abrirMusicaNoPalco = (token: string, id: string) => requisitar<MusicaComLinhas>(`/musicas/${id}/palco`, { token });

export const editarMusica = (token: string, id: string, dados: { titulo: string; artista: string; letra?: string }) =>
  requisitar<MusicaComLinhas>(`/musicas/${id}`, { metodo: "PATCH", corpo: dados, token });

export const excluirMusica = (token: string, id: string) => requisitar<void>(`/musicas/${id}`, { metodo: "DELETE", token });

export interface NovaMusica {
  titulo: string;
  artista: string;
  letra: string;
  arquivo: File;
}

/** Usa XMLHttpRequest porque o `fetch` ainda não informa o progresso de envio (importante para vídeos de até 100 MB). */
export function criarMusica(token: string, dados: NovaMusica, aoProgredir: (porcento: number) => void): Promise<Musica> {
  return new Promise((resolver, rejeitar) => {
    const formulario = new FormData();
    formulario.append("titulo", dados.titulo);
    formulario.append("artista", dados.artista);
    if (dados.letra.trim()) formulario.append("letra", dados.letra);
    formulario.append("arquivo", dados.arquivo);

    const envio = new XMLHttpRequest();
    envio.open("POST", `${URL_DA_API}/musicas`);
    envio.setRequestHeader("authorization", `Bearer ${token}`);
    envio.upload.onprogress = (e) => {
      if (e.lengthComputable) aoProgredir(Math.round((e.loaded / e.total) * 100));
    };
    envio.onerror = () => rejeitar(new ErroDaApi("Falha no envio. Verifique sua conexão.", 0));
    envio.onload = () => {
      const dadosDaResposta = lerJsonSeguro(envio.responseText);
      if (envio.status >= 200 && envio.status < 300) resolver(dadosDaResposta as Musica);
      else rejeitar(new ErroDaApi(extrairMensagem(dadosDaResposta), envio.status));
    };
    envio.send(formulario);
  });
}
