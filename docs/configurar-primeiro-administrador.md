# Configuração do Primeiro Administrador — KILIAM Forneria

**Projeto:** Sistema Web para Pizzaria — SENAI (3º Período)  
**Responsável:** Davi Kiliam de Almeida  

Por segurança, o sistema **não permite cadastro público de administradores** nem possui senhas fixas no código-fonte. O primeiro administrador deve ser cadastrado diretamente pelo painel do Supabase.

---

## Passo a Passo

1. **Crie o usuário no Supabase Authentication:**
   - Acesse o painel do projeto no Supabase (`https://supabase.com/dashboard`).
   - Vá em **Authentication → Users → Add user → Create new user**.
   - Informe o e-mail da gerência (ex.: `gerencia@kiliamforneria.com.br`) e defina uma senha forte.
   - Marque **Auto Confirm User** para ativar o acesso imediatamente.
   - Copie o **User UID** (`uuid`) gerado para esse usuário.

2. **Registre o usuário na tabela `public.administradores`:**
   - Abra o **SQL Editor** do Supabase.
   - Execute o comando abaixo substituindo `<USER_UID>` pelo UUID copiado:

```sql
INSERT INTO public.administradores (id, nome, email, situacao)
VALUES (
  '<USER_UID>',
  'Davi Kiliam de Almeida',
  'gerencia@kiliamforneria.com.br',
  'ativo'
)
ON CONFLICT (id) DO UPDATE SET
  situacao = 'ativo';
```

3. **Valide o acesso:**
   - Acesse `/admin/login` na aplicação.
   - Entre com o e-mail e a senha criados no passo 1.
   - O sistema verificará a existência e a situação (`ativo`) na tabela `administradores` e liberará o acesso ao `/admin/dashboard`.

> **Importante:** Clientes comuns autenticados em `auth.users` que não possuam registro ativo em `public.administradores` são bloqueados tanto pela interface (`AdminRoute`) quanto pelas políticas RLS e funções RPC (`public.is_admin()`).
