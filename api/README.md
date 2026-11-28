# Live Karaoke Singer — API

Back-end do TCC Web 2026 (etapas 3 e 4 da jornada): **Node + Express 5 + TypeScript + Zod + Drizzle ORM + Postgres (Neon)**.

## Como rodar

```bash
npm install
copy .env.example .env        # Windows (no Mac/Linux: cp). Depois preencha DATABASE_URL (Neon) e JWT_SECRET
npm run db:generate           # só se mudar src/db/schema.ts
npm run db:migrate            # cria as tabelas no banco
npm run dev                   # http://localhost:3333
npm run typecheck             # confere os tipos (precisa passar antes de todo PR)
```

Requer Node 20+. No Neon, use a connection string com `?sslmode=require`.

## Estrutura (uma responsabilidade por arquivo)

```
server.ts                       ponto de entrada (liga o app na porta)
drizzle.config.ts               configuração das migrações
src/
├── config/env.ts               variáveis de ambiente validadas com Zod
├── db/schema.ts                tabelas (Drizzle) = diagrama da etapa 3
├── db/client.ts                conexão
├── shared/
│   ├── errors.ts               AppError (erro previsto, com status HTTP)
│   ├── middlewares/            autenticar, tratarErros, receberArquivo (multer)
│   └── storage/                StorageService (contrato) + DiscoStorage (dev)
└── modules/
    ├── usuarios/               schema (Zod) → controller → service → repository → routes
    └── musicas/
        ├── musicas.schema.ts       valida tudo que entra
        ├── musicas.controller.ts   lê a requisição, chama o service, responde
        ├── musicas.service.ts      regras de negócio e orquestração
        ├── musicas.repository.ts   única camada que fala com o banco
        ├── musicas.regras.ts       regra do status PRONTA/RASCUNHO
        ├── letra.parser.ts         texto simples ou .lrc → linhas
        └── midia.validador.ts      tipo e tamanho do arquivo
```

Fluxo de uma requisição: `routes → controller (Zod no req.body) → service → repository → banco`.

## Rotas (para testar no Insomnia/Postman)

| Método | Rota | O que faz | Auth |
|---|---|---|---|
| POST | `/usuarios/cadastro` | cria conta, devolve token | não |
| POST | `/usuarios/login` | entra, devolve token | não |
| GET | `/musicas?busca=&status=` | lista só as músicas da pessoa | sim |
| POST | `/musicas` | `multipart/form-data`: `titulo`, `artista`, `letra` (opcional), `arquivo` (MP3/MP4) | sim |
| GET | `/musicas/:id` | música + linhas | sim |
| PATCH | `/musicas/:id` | edita título, artista e/ou letra | sim |
| DELETE | `/musicas/:id` | exclui música, linhas e arquivo | sim |
| PUT | `/musicas/:id/letra` | `{ "letra": "..." }` texto simples ou .lrc | sim |
| PUT | `/musicas/:id/linhas` | `{ "linhas": [{ "texto", "inicioMs", "cantor" }] }` (editor de sincronia) | sim |
| GET | `/musicas/:id/palco` | dados para cantar; **409 se for RASCUNHO** | sim |

Header de autenticação: `Authorization: Bearer <token>`.

## Regras de negócio e onde ficam

- **Status:** PRONTA só se todas as linhas têm tempo → `musicas.regras.ts`. Letra e status são gravados na mesma transação.
- **Palco só com música PRONTA:** checado no servidor (`abrirMusicaNoPalco`), não só na tela.
- **Cada pessoa só vê o que é dela:** todo acesso passa por `buscarMusicaDoUsuario(usuarioId, id)`. Música alheia dá 404, não 403, para não revelar que existe.
- **Upload:** MP3 até 20 MB e MP4 até 100 MB. Conferimos o mimetype **e** os primeiros bytes do arquivo, porque o mimetype vem do cliente e pode ser falsificado.
- **O banco guarda só a URL da mídia** e a chave no storage, nunca o arquivo.
- **Senha:** bcrypt. Login com a mesma mensagem para e-mail inexistente e senha errada.

## O que foi verificado

- `npm run typecheck` sem erros (strict + `noUncheckedIndexedAccess`, zero `any`).
- Migração SQL gerada pelo Drizzle (`drizzle/`).
- Regras da letra testadas (7 verificações: .lrc, metadados, ordenação, status).
- Fluxo completo rodado contra um Postgres de teste (PGlite): cadastro, login, 409/401/400, upload, 415 (arquivo falso), 413 (22 MB), rascunho → 409 no Palco, .lrc → PRONTA, isolamento entre duas contas, `Range` 206 no arquivo, exclusão apagando o arquivo.

**Não foi testado:** contra o Neon de verdade, nem em produção.

## Confirmar com o professor antes de seguir

1. **Drizzle** é aceito como ORM? (Prisma é a alternativa.)
2. **Neon** pode ser o banco?
3. **Armazenamento de arquivos:** `DiscoStorage` grava no disco e serve só para desenvolvimento, porque o disco da hospedagem é apagado a cada deploy. Para publicar, é preciso uma classe que implemente `StorageService` para Cloudflare R2, Cloudinary ou Supabase Storage. Basta trocar uma linha em `src/shared/storage/index.ts`.

## Git (regra da turma: nada de push na `main`)

```bash
git checkout -b feature/api-musicas develop
git add .
git commit -m "feat: api de usuarios e musicas com upload, letra e status"
git push -u origin feature/api-musicas   # e abrir Pull Request para develop
```

## Falta fazer

Presets de legenda (RF009), sala de dueto (RF011), gravação (RF012) e histórico (RF013), a implementação de storage de produção, e os testes automatizados dentro do projeto.
