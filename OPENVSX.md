# Publicação no Open VSX

Guia para empacotar e publicar esta extensão no [Open VSX Registry](https://open-vsx.org/).

## Pré-requisitos no Open VSX

1. Crie uma conta em [open-vsx.org](https://open-vsx.org/) usando sua conta do GitHub (`flaviomauro`).
2. Aceite o **Eclipse Foundation Open VSX Publisher Agreement** nas configurações do perfil.
3. Crie o namespace `flaviomauro`:
   ```bash
   npx ovsx create-namespace flaviomauro -p <SEU_TOKEN_OVSX>
   ```
   (Ou crie diretamente pela interface web do Open VSX em **Settings → Namespaces**.)
4. Gere um **Access Token** em **Settings → Access Tokens** no Open VSX.

## Publicação manual

1. Instale as dependências e rode os checks:
   ```bash
   npm ci
   npm run typecheck
   npm test
   ```
2. Gere o pacote `.vsix`:
   ```bash
   npm run package
   ```
   Isso gera `ayvumd-<versão>.vsix` na raiz do projeto (com `LICENSE`, `README.md`, `CHANGELOG.md`, `dist/`, `l10n/` e `media/`).
3. Publique no Open VSX:
   ```bash
   npx ovsx publish ayvumd-0.1.0.vsix -p <SEU_TOKEN_OVSX>
   ```
   Ou deixando o `ovsx` empacotar e publicar direto:
   ```bash
   OVSX_PAT=<SEU_TOKEN_OVSX> npm run publish:ovsx
   ```

## Publicação automática via GitHub Actions

O workflow [.github/workflows/publish-openvsx.yml](.github/workflows/publish-openvsx.yml) publica automaticamente no Open VSX quando uma tag `v*` (ex.: `v0.1.0`) é enviada para o repositório, ou quando acionado manualmente (`workflow_dispatch`).

Para ativá-lo:
1. No repositório `https://github.com/flaviomauro/ayvumd`, acesse **Settings → Environments** e crie o environment `openvsx`, com você como **Required reviewer** (a publicação só roda depois da sua aprovação).
2. Nesse environment, em **Environment secrets**, crie o secret `OVSX_PAT` com o seu Access Token do Open VSX.
3. Faça bump da `version` no `package.json`, crie a tag e envie:
   ```bash
   git tag v0.1.0
   git push origin v0.1.0
   ```
