# Contratos de infraestrutura da API V2

Este documento registra as regras compartilhadas pelas próximas tasks do V2.
Ele não adiciona endpoints de domínio; os endpoints de playlists públicas,
favoritos, histórico e busca serão implementados nas tasks correspondentes.

## Transporte

- A API usa JSON sob `/api`.
- O frontend envia `Accept: application/json` e, em rotas protegidas,
  `Authorization: Bearer <token>`.
- Erros de validação usam `422` com `message` e `errors` por campo.
- Sessão ausente ou token inválido usa `401`; ownership negado usa `403`.
- Recurso público inexistente ou privado deve usar `404` para não revelar sua
  existência.
- Listas devem usar paginação Laravel e manter o envelope `data`/`links`/`meta`.
- Conflitos de unicidade ou slug usam `409` quando não forem erros de validação
  de campo.
- A API usa o limiter nomeado `api`, por usuário autenticado ou IP, configurado
  por `API_RATE_LIMIT_PER_MINUTE` (60 por minuto por padrão). Endpoints futuros
  podem declarar limites mais restritivos.

## Banco e Storage

- O runtime Docker usa PostgreSQL 16 (`DB_CONNECTION=pgsql`, `DB_HOST=db`).
- A suíte PHPUnit mantém SQLite em memória via `phpunit.xml`; isso é uma
  sobrescrita de teste, não a configuração de produção.
- URLs públicas de áudio e capa são produzidas por
  `Storage::disk('public')->url(...)`; caminhos físicos nunca fazem parte de
  resources.
- O Nginx expõe `/storage/` diretamente com `Accept-Ranges: bytes` e headers
  CORS de leitura para o elemento HTML `<audio>`.

## CORS

As origens, padrões, cache e credenciais são configuráveis por:

- `CORS_ALLOWED_ORIGINS`
- `CORS_ALLOWED_ORIGIN_PATTERNS`
- `CORS_MAX_AGE`
- `CORS_SUPPORTS_CREDENTIALS`

O valor de origens é uma lista separada por vírgulas. Não incluir `*` quando
credenciais estiverem habilitadas.

## Frontend e URLs

- O frontend usa `BrowserRouter` e a rota pública-base `/playlist/:slug` fica
  fora de `ProtectedRoute`.
- Vite usa `/` por padrão; deployments em subpath podem definir
  `VITE_BASE_PATH`.
- O Nginx encaminha `/api` e `/storage` para o backend e as demais URLs para o
  serviço frontend, que aplica o fallback SPA.
