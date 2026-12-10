# Guia de Deploy em Produção (Vercel + Supabase) — KILIAM Forneria

**Projeto:** Sistema Web para Pizzaria — SENAI (3º Período)  
**Responsável:** Davi Kiliam de Almeida  

---

## 1. Pré-requisitos no Supabase
Antes de publicar o front-end:
1. Confirme que as duas migrations foram aplicadas no **SQL Editor** do projeto `stwjmksdzrnjjsapstiz`:
   - `supabase/migrations/202612100001_initial_schema.sql`
   - `supabase/migrations/202612100002_admin_operacional.sql`
2. Confirme que o cardápio inicial foi populado com `supabase/seed.sql` (sem sobrescrever pedidos existentes).
3. Cadastre o primeiro administrador seguindo [`docs/configurar-primeiro-administrador.md`](./configurar-primeiro-administrador.md).

---

## 2. Preparação do Repositório GitHub
1. Verifique que `.env.local` está listado no `.gitignore` (nunca envie `.env.local` ao GitHub).
2. Inicialize e envie o repositório (após autorização do proprietário):
```bash
git init
git add .
git commit -m "feat: painel administrativo, gestao operacional e preparacao para deploy (3o periodo SENAI)"
git branch -M main
git remote add origin <URL_DO_SEU_REPOSITORIO_GITHUB>
git push -u origin main
```

---

## 3. Publicação na Vercel
1. Acesse [vercel.com](https://vercel.com) e clique em **Add New → Project**.
2. Importe o repositório do GitHub.
3. Configure as opções de build (detectadas automaticamente pelo Vite):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Adicione as **Environment Variables** na Vercel:
   - `VITE_SUPABASE_URL` = `https://stwjmksdzrnjjsapstiz.supabase.co`
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = `sb_publishable_P26ZcW2seiGMMG215jCI2Q_WAdR3ko5`
5. Clique em **Deploy**. O arquivo `vercel.json` garante o fallback SPA para todas as rotas (`/cardapio`, `/admin/dashboard`, etc.).

---

## 4. Configuração Obrigatória no Supabase Após o Deploy
Após a Vercel gerar a URL pública (ex.: `https://kiliam-forneria.vercel.app`):
1. No painel do Supabase, acesse **Authentication → URL Configuration**.
2. Em **Site URL**, informe a URL pública de produção (`https://kiliam-forneria.vercel.app`).
3. Em **Redirect URLs**, adicione:
   - `https://kiliam-forneria.vercel.app/**`
   - `https://kiliam-forneria.vercel.app/login`
   - `http://localhost:5173/**` (para testes locais)
