# Live Karaoke Singer — TCC Web 2026

Monte o seu karaokê: suba uma música (MP3 ou MP4), cole a letra com tempos (.lrc) e cante no Palco.

```
karaoke/
├── api/   Node + Express 5 + TypeScript + Zod + Drizzle (Postgres/Neon)   → veja api/README.md
└── web/   React + TypeScript + Vite                                       → este arquivo
```

## Como rodar (dois terminais)

```bash
# 1) API
cd api && npm install
copy .env.example .env      # Windows (no Mac/Linux: cp .env.example .env)
# abra o .env e preencha DATABASE_URL (Neon) e JWT_SECRET
npm run db:migrate && npm run dev                 # http://localhost:3333

# 2) Front
cd web && npm install
copy .env.example .env      # Windows (no Mac/Linux: cp .env.example .env)
npm run dev                                       # http://localhost:5173
```

`npm run typecheck` (nas duas pastas) precisa passar antes de todo Pull Request.

## O que o app faz

| Tela | O que tem |
|---|---|
| **Entrar** | login e criar conta (RF001), cartão de vidro que inclina com o mouse |
| **Biblioteca** | cascata 3D (estilo Flip 3D), busca por título/artista, filtro Todas/Prontas/Rascunhos, adicionar, editar e excluir (RF002) |
| **Adicionar música** | upload de MP3 (até 20 MB) ou MP4 (até 100 MB) com barra de progresso (RF003), letra colada ou importada de .lrc (RF004) |
| **Palco** | player em tela cheia, letra sincronizada com a mídia (RF007), holofote, brilho de luva, piso de ladrilhos clicável, dueto quando a letra tem cantores marcados (RF010) |

- **Pronta × Rascunho (RF006):** a música só é Pronta se todas as linhas têm tempo. Rascunho não abre no Palco, e o servidor também recusa (409).
- **Introdução de 15 s:** ao começar, os primeiros 15 segundos da música tocam **sem letra**, com contagem regressiva. Se a primeira linha da letra vier antes dos 15 s, a intro termina nela (não dá para esconder uma linha que já deveria estar sendo cantada). Regra em `web/src/lib/palco.ts`.
- **Sincronia:** o tempo vem sempre do `currentTime` do `<audio>/<video>`, lido a cada quadro (`hooks/useTempoDaMidia.ts`). Nada de `setTimeout`.

## Visual: Windows 7 Aero (sem janelas do Windows)

É só a aparência do app: não há área de trabalho, barra de tarefas nem botões de minimizar. Vidro translúcido, botões brilhantes com divisão no meio, botão padrão que "respira", foco azul, bolhas flutuando e fonte Segoe UI (com Open Sans de reserva em Mac/Linux).

Efeitos 3D: cascata em perspectiva com reflexo, cartões que viram ao chegar, letra com relevo e profundidade que se inclina com o mouse, piso de ladrilhos em perspectiva. Tudo respeita "reduzir movimento" do sistema.

## Estrutura do `web/src`

```
api/         cliente (único lugar com fetch), usuarios, musicas
contexts/    SessaoContext (token no localStorage)
hooks/       useTempoDaMidia, useInclinacao, useOciosidade
lib/         palco.ts (intro, linha atual, progresso), tempo.ts (.lrc)
components/  Cascata, Dialogo, Cabecalho, FundoAero, Icones, palco/*
pages/       Entrar, Biblioteca, Palco
styles/      aero.css, palco.css
```

## O que foi verificado

- `tsc` estrito sem erros (zero `any`) e build do Vite nas duas pastas.
- 17 + 7 verificações automáticas das regras (intro, tempo, .lrc, status).
- Fluxo completo em um navegador de verdade (Chromium) contra a API real: login, upload pelo diálogo, Pronta/Rascunho, edição devolvendo a letra em .lrc, intro com contagem sem letra, linha certa por tempo, clique no ladrilho, celular.

**Não foi testado:** reprodução em tempo real com som (o navegador de teste não tem placa de áudio), Neon de verdade e produção.

## Pendências

1. **Confirmar com o professor:** Drizzle como ORM, Neon como banco, serviço externo de arquivos, se o tema é aceito como opção do TCC.
2. **Armazenamento de mídia para produção** (R2, Cloudinary ou Supabase): a API hoje grava em disco, só serve para desenvolvimento.
3. **Editor de letra** (marcar tempos apertando uma tecla, RF005) e marcação de cantor A/B para o dueto: a API já aceita (`PUT /musicas/:id/linhas`), falta a tela.
4. Presets de legenda (RF009), sala de dueto (RF011), gravação (RF012) e histórico (RF013).

## Git (nada de push na `main`)

```bash
git checkout -b feature/front-aero develop
git add . && git commit -m "feat: front React com visual Aero, biblioteca 3D e palco com intro"
git push -u origin feature/front-aero      # Pull Request para develop
```
