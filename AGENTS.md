# Regras do Projeto — Freework

## Fluxo Git obrigatório (Commit & Push)
- Após concluir qualquer alteração de código ou configuração pedida pelo utilizador, fazer sempre `git add` dos ficheiros relevantes, `git commit` com mensagem clara em português (estilo Conventional Commits, ex.: `feat:`, `fix:`, `chore:`) e `git push origin main`.
- Se `git` não estiver no `PATH` do Windows, usar o executável instalado pelo GitHub Desktop (`$env:USERPROFILE\AppData\Local\GitHubDesktop\app-*\resources\app\git\cmd\git.exe`, escolhendo a versão mais recente).
- Ao executar `git push` em ambiente não interativo, definir `GIT_TERMINAL_PROMPT=0` e `GCM_INTERACTIVE=never` para evitar bloqueios; caso falte autenticação no Git Credential Manager, avisar o utilizador para fazer o push pelo GitHub Desktop ou autenticar o Git no terminal.

## Cache PWA (GitHub Pages)
- Sempre que `public/js/app.js`, `public/js/store.js` ou `public/css/styles.css` forem alterados, incrementar a versão de cache (`?v=N` em `public/index.html` e `CACHE_NAME` em `public/sw.js`).
