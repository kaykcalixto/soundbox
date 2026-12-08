# Checklist de compatibilidade da infraestrutura V2

Este checklist valida a fronteira entre o frontend React, o Nginx, a API
Laravel, o Storage público e o PostgreSQL. Ele não adiciona endpoints de
domínio; serve como referência para as tasks seguintes.

## Rotas e fallback SPA

- `/api/*` permanece encaminhado ao Laravel/PHP-FPM.
- `/storage/*` permanece servido pelo Nginx a partir do link público do
  Laravel.
- As demais URLs são encaminhadas ao serviço `frontend`, cujo Vite aplica o
  fallback SPA para rotas do `BrowserRouter`, incluindo `/playlist/{slug}`.
- O `BrowserRouter` usa `VITE_BASE_PATH` quando o frontend é publicado em um
  subdiretório.

## CORS e reprodução

- As origens da API são configuradas por `CORS_ALLOWED_ORIGINS` e
  `CORS_ALLOWED_ORIGIN_PATTERNS`.
- `/storage/*` responde com `Accept-Ranges: bytes`.
- Os headers `Content-Length` e `Content-Range` são expostos para o elemento
  HTML `<audio>`.
- O limite de upload permanece em 50 MB no Nginx e no PHP/Laravel.

## Persistência e execução

- O runtime Docker usa PostgreSQL 16 no serviço `db`.
- Os testes Laravel podem sobrescrever o banco para SQLite em memória.
- `make migrate` aplica migrations e cria o link do Storage.
- `make test` executa a suíte PHPUnit no container backend.

## Validação no ambiente Docker

Com Docker disponível, executar na raiz do projeto:

```sh
make up
make migrate
make test
```

Verificações HTTP esperadas:

- `GET /playlist/example` retorna o shell do frontend, sem 404 do Laravel.
- `GET /api/...` retorna JSON da API.
- `GET /storage/...` retorna o arquivo público e `Accept-Ranges: bytes`.
