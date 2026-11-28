import { useCallback, useEffect, useState } from "react";
import { ErroDaApi } from "../api/cliente";
import { excluirMusica, listarMusicas, obterMusica } from "../api/musicas";
import { CabecalhoAero } from "../components/CabecalhoAero";
import { CascataDeMusicas } from "../components/CascataDeMusicas";
import { DialogoMusica } from "../components/DialogoMusica";
import { Lupa, SetaDireita, SetaEsquerda } from "../components/Icones";
import { useSessaoAtiva } from "../contexts/SessaoContext";
import type { Musica, MusicaComLinhas, StatusMusica } from "../types/api";

type Filtro = "todas" | StatusMusica;
type EstadoDoDialogo = { aberto: false } | { aberto: true; musica: MusicaComLinhas | null };

const FILTROS: { valor: Filtro; rotulo: string }[] = [
  { valor: "todas", rotulo: "Todas" },
  { valor: "PRONTA", rotulo: "Prontas" },
  { valor: "RASCUNHO", rotulo: "Rascunhos" },
];

export function Biblioteca({ aoCantar }: { aoCantar: (musicaId: string) => void }) {
  const { sessao, encerrarSessao } = useSessaoAtiva();
  const token = sessao.token;

  const [musicas, setMusicas] = useState<Musica[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [selecionadaId, setSelecionadaId] = useState<string | null>(null);
  const [dialogo, setDialogo] = useState<EstadoDoDialogo>({ aberto: false });
  const [versao, setVersao] = useState(0);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [abrindoEdicao, setAbrindoEdicao] = useState(false);

  const tratarErro = useCallback(
    (falha: unknown) => {
      if (falha instanceof ErroDaApi && falha.status === 401) return encerrarSessao();
      setErro(falha instanceof ErroDaApi ? falha.message : "Algo deu errado. Tente novamente.");
    },
    [encerrarSessao],
  );

  // Busca no servidor (com pequena espera ao digitar). `cancelado` descarta respostas antigas que chegam atrasadas.
  useEffect(() => {
    let cancelado = false;
    setCarregando(true);
    const espera = window.setTimeout(
      async () => {
        try {
          const lista = await listarMusicas(token, { busca: busca.trim(), ...(filtro === "todas" ? {} : { status: filtro }) });
          if (cancelado) return;
          setMusicas(lista);
          setErro(null);
        } catch (falha) {
          if (!cancelado) tratarErro(falha);
        } finally {
          if (!cancelado) setCarregando(false);
        }
      },
      busca ? 250 : 0,
    );
    return () => {
      cancelado = true;
      window.clearTimeout(espera);
    };
  }, [token, busca, filtro, versao, tratarErro]);

  useEffect(() => {
    if (!aviso) return;
    const t = window.setTimeout(() => setAviso(null), 6000);
    return () => window.clearTimeout(t);
  }, [aviso]);

  useEffect(() => setConfirmandoExclusao(false), [selecionadaId]);
  useEffect(() => {
    if (!confirmandoExclusao) return;
    const t = window.setTimeout(() => setConfirmandoExclusao(false), 3500);
    return () => window.clearTimeout(t);
  }, [confirmandoExclusao]);

  const indiceCentral = Math.max(0, musicas.findIndex((m) => m.id === selecionadaId));
  const selecionada = musicas[indiceCentral];

  function cantar(musica: Musica) {
    if (musica.status !== "PRONTA") {
      setAviso(`“${musica.titulo}” é um rascunho: a letra ainda não tem tempos. Edite a música e cole uma letra no formato .lrc.`);
      return;
    }
    aoCantar(musica.id);
  }

  async function editar(musica: Musica) {
    setAbrindoEdicao(true);
    try {
      setDialogo({ aberto: true, musica: await obterMusica(token, musica.id) });
    } catch (falha) {
      tratarErro(falha);
    } finally {
      setAbrindoEdicao(false);
    }
  }

  async function excluir(musica: Musica) {
    if (!confirmandoExclusao) return setConfirmandoExclusao(true);
    try {
      await excluirMusica(token, musica.id);
      setSelecionadaId(null);
      setVersao((v) => v + 1);
      setAviso("Música excluída.");
    } catch (falha) {
      tratarErro(falha);
    }
  }

  function aoSalvarNoDialogo(resultado: { id: string; status: StatusMusica }) {
    setDialogo({ aberto: false });
    setSelecionadaId(resultado.id);
    setVersao((v) => v + 1);
    setAviso(
      resultado.status === "PRONTA"
        ? "Música salva e pronta para cantar."
        : "Música salva como rascunho: falta uma letra com tempos para liberar o Palco.",
    );
  }

  const filtrando = busca !== "" || filtro !== "todas";

  return (
    <div className="app">
      <CabecalhoAero nome={sessao.usuario.nome} aoSair={encerrarSessao} />
      <main className="miolo">
        <section className="vidro ferramentas" aria-label="Ferramentas da biblioteca">
          <label className="busca">
            <Lupa />
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Pesquisar por título ou artista"
              aria-label="Pesquisar por título ou artista"
            />
          </label>
          <div className="segmentos" role="group" aria-label="Filtrar por situação">
            {FILTROS.map((f) => (
              <button key={f.valor} type="button" className="btn" aria-pressed={filtro === f.valor} onClick={() => setFiltro(f.valor)}>
                {f.rotulo}
              </button>
            ))}
          </div>
          <button type="button" className="btn principal" onClick={() => setDialogo({ aberto: true, musica: null })}>
            Adicionar música
          </button>
        </section>

        {erro && (
          <p role="alert" className="vidro faixa erro-faixa">
            {erro}
          </p>
        )}
        {aviso && (
          <p role="status" className="vidro faixa">
            {aviso}
          </p>
        )}

        {!selecionada ? (
          <section className="vazio">
            {carregando ? (
              <p>Carregando sua biblioteca…</p>
            ) : filtrando ? (
              <p>Nenhuma música encontrada.</p>
            ) : (
              <>
                <p className="vazio-titulo">Palco vazio. Suba a primeira faixa.</p>
                <button type="button" className="btn principal" onClick={() => setDialogo({ aberto: true, musica: null })}>
                  Adicionar música
                </button>
              </>
            )}
          </section>
        ) : (
          <>
            <div className="flip">
              <button type="button" className="seta" aria-label="Música anterior" disabled={indiceCentral === 0} onClick={() => setSelecionadaId(musicas[indiceCentral - 1]?.id ?? null)}>
                <SetaEsquerda />
              </button>
              <CascataDeMusicas
                musicas={musicas}
                indiceCentral={indiceCentral}
                aoSelecionar={(i) => setSelecionadaId(musicas[i]?.id ?? null)}
                aoAbrir={cantar}
              />
              <button type="button" className="seta" aria-label="Próxima música" disabled={indiceCentral >= musicas.length - 1} onClick={() => setSelecionadaId(musicas[indiceCentral + 1]?.id ?? null)}>
                <SetaDireita />
              </button>
            </div>

            <section className="vidro detalhes" aria-live="polite">
              <div>
                <h2 className="titulo-vidro">{selecionada.titulo}</h2>
                <p className="artista">{selecionada.artista || "Artista desconhecido"}</p>
                <ul className="chips">
                  <li>{selecionada.tipoMidia === "VIDEO" ? "Vídeo MP4" : "Áudio MP3"}</li>
                  <li className={selecionada.status === "PRONTA" ? "pronta" : "rascunho"}>
                    {selecionada.status === "PRONTA" ? "Pronta para cantar" : "Rascunho"}
                  </li>
                  <li>Adicionada em {new Date(selecionada.criadoEm).toLocaleDateString("pt-BR")}</li>
                </ul>
                {selecionada.status === "RASCUNHO" && (
                  <p className="ajuda">A letra ainda não tem tempos. Edite a música e cole uma letra no formato .lrc para liberar o Palco.</p>
                )}
              </div>
              <div className="acoes">
                <button type="button" className="btn principal" disabled={selecionada.status !== "PRONTA"} onClick={() => cantar(selecionada)}>
                  Cantar
                </button>
                <button type="button" className="btn" disabled={abrindoEdicao} onClick={() => editar(selecionada)}>
                  {abrindoEdicao ? "Abrindo…" : "Editar"}
                </button>
                <button type="button" className={confirmandoExclusao ? "btn perigo" : "btn"} onClick={() => excluir(selecionada)}>
                  {confirmandoExclusao ? "Confirmar exclusão" : "Excluir"}
                </button>
              </div>
            </section>
          </>
        )}
      </main>

      {dialogo.aberto && <DialogoMusica musica={dialogo.musica} aoFechar={() => setDialogo({ aberto: false })} aoSalvar={aoSalvarNoDialogo} />}
    </div>
  );
}
