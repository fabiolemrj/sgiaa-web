# SGIAA — Frontend Web

Aplicação Angular 20 do SGIAA — Sistema de Gestão de Instrutores e Agenda Acadêmica.

Este repositório foi extraído do monorepo `fabiolemrj/SGIAA`, que permanece como versão de referência.

## Turmas e ocorrências

A lista de turmas possui a ação **Detalhes** (`/turmas/:id`), que exibe os dados da turma e a sublista de ocorrências (Problema, Deficiência, Caso de sucesso, Observação de participante e Pontuação do instrutor). A consulta é liberada para usuários autenticados; as ações de escrita (turma e ocorrências) são ocultadas sem a permissão `REGISTROS_GERENCIAR` e também validadas pelo backend. Turmas canceladas exibem as ocorrências somente para consulta.

## Estrutura

```text
Dockerfile              # build local/Compose (raiz da solution)
Dockerfile.render       # build Render (raiz da solution)
angular.json
package.json
assets/branding/        # identidade visual copiada do monorepo
public/
src/                    # código Angular
deploy/docker/
  nginx.conf
  nginx.render.conf
render.yaml
```

## Requisitos

- Node.js 24 LTS
- npm
- Chrome/Chromium (testes Karma headless)
- Docker (opcional)

## Desenvolvimento

```powershell
npm ci
npm start
```

A aplicação estará disponível em `http://localhost:4200/`. A URL da API é configurada em `src/environments/environment.ts` (desenvolvimento) e `src/environments/environment.prod.ts` (`/api/v1`, relativo para uso com o proxy Nginx).

## Qualidade e build

```powershell
npm run lint
npm run build -- --configuration production
npm test -- --watch=false --browsers=ChromeHeadless
```

O build de produção gera `dist/sgiaa-web/browser`.

## Docker

Os Dockerfiles ficam na raiz do repositório:

```powershell
docker build -f Dockerfile -t sgiaa-web:local .
docker build -f Dockerfile.render -t sgiaa-web:render .
```

- `Dockerfile`: Nginx com `deploy/docker/nginx.conf` (proxy para `api:8080`, uso em Compose).
- `Dockerfile.render`: template Nginx `deploy/docker/nginx.render.conf` com variáveis `PORT` (padrão `8080`), `API_HOST` (padrão `sgiaa-api`) e `API_PORT` (padrão `10000`).

## Deploy no Render

O `render.yaml` define o serviço `sgiaa-web` com `dockerfilePath: ./Dockerfile.render` e escuta na porta indicada por `PORT`.

## Manual do usuário

O Manual do Usuário é publicado junto com o frontend em `/manual/index.html` (link na página **Sobre**), gerado com MkDocs Material a partir de `docs/manual` do repositório de referência `fabiolemrj/SGIAA`.

Para atualizar, rode na raiz de `fabiolemrj/SGIAA`:

```powershell
mkdocs build --strict --site-dir site
```

E copie o conteúdo de `site/` para `public/manual/` neste repositório.

## Documentação

A documentação funcional, técnica, contrato da API e manuais permanecem no repositório de referência `fabiolemrj/SGIAA` (`docs/`).