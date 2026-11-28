import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { criarMusica, editarMusica } from "../api/musicas";
import { ErroDaApi } from "../api/cliente";
import { useSessaoAtiva } from "../contexts/SessaoContext";
import { converterLinhasEmTexto } from "../lib/tempo";
import type { MusicaComLinhas, StatusMusica } from "../types/api";

interface Props {
  /** null = adicionar música nova; com valor = editar. */
  musica: MusicaComLinhas | null;
  aoFechar: () => void;
  aoSalvar: (resultado: { id: string; status: StatusMusica }) => void;
}

const LIMITE_EM_MB = { AUDIO: 20, VIDEO: 100 };

/** Mesma regra do servidor, só para avisar antes de enviar um arquivo grande à toa. O servidor continua sendo quem decide. */
function validarArquivoLocal(arquivo: File): string | null {
  const ehVideo = arquivo.type === "video/mp4" || /\.mp4$/i.test(arquivo.name);
  const ehAudio = arquivo.type === "audio/mpeg" || /\.mp3$/i.test(arquivo.name);
  if (!ehVideo && !ehAudio) return "Formato não aceito. Escolha um arquivo MP3 ou MP4.";
  const limite = ehVideo ? LIMITE_EM_MB.VIDEO : LIMITE_EM_MB.AUDIO;
  if (arquivo.size > limite * 1024 * 1024) return `O arquivo passa do limite de ${limite} MB para ${ehVideo ? "vídeo" : "áudio"}.`;
  return null;
}

export function DialogoMusica({ musica, aoFechar, aoSalvar }: Props) {
  const { sessao, encerrarSessao } = useSessaoAtiva();
  const letraInicial = musica ? converterLinhasEmTexto(musica.linhas) : "";
  const [titulo, setTitulo] = useState(musica?.titulo ?? "");
  const [artista, setArtista] = useState(musica?.artista ?? "");
  const [letra, setLetra] = useState(letraInicial);
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [progresso, setProgresso] = useState(0);
  const entradaDeArquivo = useRef<HTMLInputElement>(null);
  const entradaDeLrc = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !enviando) aoFechar();
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aoFechar, enviando]);

  function aoEscolherArquivo(e: ChangeEvent<HTMLInputElement>) {
    const escolhido = e.target.files?.[0];
    e.target.value = "";
    if (!escolhido) return;
    const problema = validarArquivoLocal(escolhido);
    setErro(problema);
    setArquivo(problema ? null : escolhido);
  }

  async function aoImportarLrc(e: ChangeEvent<HTMLInputElement>) {
    const escolhido = e.target.files?.[0];
    e.target.value = "";
    if (escolhido) setLetra(await escolhido.text());
  }

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando) return;
    const tituloLimpo = titulo.trim();
    if (!tituloLimpo) return setErro("Informe o título da música.");
    if (!musica && !arquivo) return setErro("Escolha um arquivo MP3 ou MP4.");

    setErro(null);
    setEnviando(true);
    try {
      const artistaLimpo = artista.trim();
      if (musica) {
        // Só reenvia a letra se ela mudou: reenviar apaga marcações de cantor (A/B) feitas depois.
        const dados = { titulo: tituloLimpo, artista: artistaLimpo, ...(letra !== letraInicial ? { letra } : {}) };
        const salva = await editarMusica(sessao.token, musica.id, dados);
        aoSalvar({ id: salva.id, status: salva.status });
      } else if (arquivo) {
        const criada = await criarMusica(sessao.token, { titulo: tituloLimpo, artista: artistaLimpo, letra, arquivo }, setProgresso);
        aoSalvar({ id: criada.id, status: criada.status });
      }
    } catch (falha) {
      if (falha instanceof ErroDaApi && falha.status === 401) return encerrarSessao();
      setErro(falha instanceof ErroDaApi ? falha.message : "Algo deu errado. Tente novamente.");
      setEnviando(false);
    }
  }

  return (
    <div
      className="fundo-dialogo"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !enviando) aoFechar();
      }}
    >
      <form className="vidro dialogo" role="dialog" aria-modal="true" aria-labelledby="titulo-dialogo" onSubmit={salvar}>
        <h2 id="titulo-dialogo" className="titulo-vidro">
          {musica ? "Editar música" : "Adicionar música"}
        </h2>

        <div className="conteudo-claro">
          <label className="campo">
            Título
            <input autoFocus value={titulo} maxLength={120} onChange={(e) => setTitulo(e.target.value)} />
          </label>
          <label className="campo">
            Artista
            <input value={artista} maxLength={120} onChange={(e) => setArtista(e.target.value)} />
          </label>

          {musica ? (
            <p className="ajuda">O arquivo de mídia não pode ser trocado. Para usar outro, adicione como nova música.</p>
          ) : (
            <div className="campo">
              Arquivo (MP3 até 20 MB, MP4 até 100 MB)
              <div className="linha-arquivo">
                <input readOnly value={arquivo?.name ?? ""} placeholder="Nenhum arquivo escolhido" aria-label="Arquivo escolhido" />
                <button type="button" className="btn" onClick={() => entradaDeArquivo.current?.click()}>
                  Escolher…
                </button>
              </div>
            </div>
          )}

          <label className="campo">
            Letra
            <textarea
              rows={8}
              value={letra}
              onChange={(e) => setLetra(e.target.value)}
              placeholder="Cole a letra, uma linha por verso."
            />
          </label>
          <div className="linha-ajuda">
            <small className="ajuda">Com tempos no formato [mm:ss.xx] a música fica pronta para cantar. Sem tempos, fica como rascunho.</small>
            <button type="button" className="btn" onClick={() => entradaDeLrc.current?.click()}>
              Importar .lrc…
            </button>
          </div>

          {enviando && !musica && (
            <div className="progresso" role="progressbar" aria-label="Envio do arquivo" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progresso}>
              <span style={{ width: `${progresso}%` }} />
            </div>
          )}
          {erro && (
            <p role="alert" className="erro">
              {erro}
            </p>
          )}
        </div>

        <div className="rodape-dialogo">
          <button type="submit" className="btn principal" disabled={enviando}>
            {enviando ? "Salvando…" : "Salvar"}
          </button>
          <button type="button" className="btn" onClick={aoFechar} disabled={enviando}>
            Cancelar
          </button>
        </div>

        <input ref={entradaDeArquivo} type="file" hidden accept=".mp3,.mp4,audio/mpeg,video/mp4" onChange={aoEscolherArquivo} />
        <input ref={entradaDeLrc} type="file" hidden accept=".lrc,.txt,text/plain" onChange={aoImportarLrc} />
      </form>
    </div>
  );
}
