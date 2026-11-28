import { useEffect, useState } from "react";
import { FundoAero } from "./components/FundoAero";
import { useSessao } from "./contexts/SessaoContext";
import { Biblioteca } from "./pages/Biblioteca";
import { Entrar } from "./pages/Entrar";
import { Palco } from "./pages/Palco";

type Tela = { nome: "biblioteca" } | { nome: "palco"; musicaId: string };

export default function App() {
  const { sessao } = useSessao();
  const [tela, setTela] = useState<Tela>({ nome: "biblioteca" });

  useEffect(() => {
    if (!sessao) setTela({ nome: "biblioteca" });
  }, [sessao]);

  return (
    <>
      <FundoAero />
      {!sessao ? (
        <Entrar />
      ) : tela.nome === "palco" ? (
        <Palco musicaId={tela.musicaId} aoVoltar={() => setTela({ nome: "biblioteca" })} />
      ) : (
        <Biblioteca aoCantar={(musicaId) => setTela({ nome: "palco", musicaId })} />
      )}
    </>
  );
}
