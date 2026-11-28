import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { SessaoProvider } from "./contexts/SessaoContext";
import "./styles/aero.css";
import "./styles/palco.css";

const raiz = document.getElementById("raiz");
if (!raiz) throw new Error("Elemento #raiz não encontrado em index.html.");

createRoot(raiz).render(
  <StrictMode>
    <SessaoProvider>
      <App />
    </SessaoProvider>
  </StrictMode>,
);
