import { useEffect, useState } from "react";
import { ErroDaApi } from "../api/cliente";
import { abrirMusicaNoPalco } from "../api/musicas";
import { PalcoAoVivo } from "../components/palco/PalcoAoVivo";
import { useSessaoAtiva } from "../contexts/SessaoContext";
import type { MusicaComLinhas } from "../types/api";

export function Palco({ musicaId, aoVoltar }: { musicaId: string; aoVoltar: () => void }) {
  const { sessao, encerrarSessao } = useSessaoAtiva();
  const [musica, setMusica] = useState<MusicaComLinhas | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let cancelado = false;
    abrirMusicaNoPalco(sessao.token, musicaId)
      .then((m) => !cancelado && setMusica(m))
      .catch((falha: unknown) => {
        if (cancelado) return;
        if (falha instanceof ErroDaApi && falha.status === 401) return encerrarSessao();
        setErro(falha instanceof ErroDaApi ? falha.message : "Algo deu errado. Tente novamente.");
      });
    return () => {
      cancelado = true;
    };
  }, [sessao.token, musicaId, encerrarSessao]);

  if (erro) {
    return (
      <div className="palco">
        <div className="sobreposicao">
          <div className="cartao-palco vidro-escuro">
            <p role="alert">{erro}</p>
            <button type="button" className="btn" onClick={aoVoltar}>
              Voltar à biblioteca
            </button>
          </div>
        </div>
      </div>
    );
  }
  if (!musica) return <div className="palco palco-carregando">Montando o palco…</div>;
  return <PalcoAoVivo musica={musica} aoVoltar={aoVoltar} />;
}
