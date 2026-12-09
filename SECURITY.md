# Security Policy / Política de Segurança

## Reporting a vulnerability / Como relatar

Please **do not open a public issue** for a security problem. Use GitHub's private reporting:
<https://github.com/flaviomauro/ayvumd/security/advisories/new>

Não abra uma issue pública para um problema de segurança. Use o relato privado do GitHub (link acima).
You can expect an answer within 7 days. / Você receberá uma resposta em até 7 dias.

## Supported versions

Only the latest published version receives fixes.

## Security model (summary)

- The visual editor runs in a VS Code webview with a strict Content Security Policy: no `eval`, no
  network, scripts only from the extension's own `dist/` folder or by a per-document nonce.
- Remote images are **off** by default (`markdownVisual.allowRemoteImages`). Exported HTML follows
  the same setting and never loads anything over plain `http:`.
- Links leaving the editor are limited to `http`, `https` and `mailto`; `command:`, `vscode:`,
  `file:` and `javascript:` are blocked.
- PDF export runs a local headless browser without a shell, with no network unless remote images are
  on, in a private temporary folder removed afterwards. The browser path is read only from the user's
  own settings, never from a workspace.
- Pasted files are written only inside the workspace, never through symbolic links, unless the user's
  own settings say otherwise.

## Accepted risks

| Risk | Reason | Owner | Review |
|---|---|---|---|
| `style-src 'unsafe-inline'` in the webview | Diagrams and the editor create style elements at run time; no `unsafe-eval` and scripts stay nonce-restricted | @flaviomauro | 2027-06-09 |
| Exported HTML allows `file:` pictures and videos | Needed to show the images that sit beside the exported file | @flaviomauro | 2027-06-09 |

## Dependencies

Versions are pinned exactly, `.npmrc` disables install scripts, and CI runs `npm audit` and
`npm audit signatures`. Dependabot proposes updates weekly.
