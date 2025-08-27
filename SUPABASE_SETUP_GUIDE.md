# 🚀 Guia Completo: Configurar Supabase Multitenancy

## Passo 1: Acesso ao Supabase

1. **Acesse o Supabase Dashboard**
   - Vá para https://supabase.com/dashboard
   - Faça login na sua conta
   - Selecione seu projeto (ou crie um novo)

## Passo 2: Executar Script de Limpeza e Criação

1. **Abrir SQL Editor**
   - No painel lateral esquerdo, clique em **"SQL Editor"**
   - Ou vá diretamente para: `https://supabase.com/dashboard/project/[SEU_PROJECT_ID]/sql`

2. **Copiar e Executar o Script**
   - Abra o arquivo `CLEAN_AND_SETUP_SUPABASE.sql`
   - Copie **todo o conteúdo** do arquivo
   - Cole no SQL Editor do Supabase
   - Clique em **"Run"** ou pressione `Ctrl+Enter`

⚠️ **AVISO IMPORTANTE**: Este script vai **APAGAR TODOS OS DADOS** existentes no banco!

## Passo 3: Configurar Variáveis de Ambiente

1. **Obter Credenciais**
   - No Supabase Dashboard, vá para **Settings → API**
   - Copie:
     - **Project URL** (algo como `https://[projeto].supabase.co`)
     - **anon public key** (uma chave longa começando com `eyJ...`)

2. **Configurar .env.local**
   ```bash
   # Na pasta do projeto
   cp .env.local.example .env.local
   ```
   
   Edite `.env.local` e substitua:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://[SEU_PROJETO].supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=[SUA_CHAVE_ANON_AQUI]
   ```

## Passo 4: Criar Usuários de Teste

Para testar o sistema, você precisa criar usuários no Supabase Auth primeiro:

1. **Via Supabase Dashboard**
   - Vá para **Authentication → Users**
   - Clique em **"Add User"**
   - Crie os usuários de teste:
     - `admin@drrafaelbraz.com` / senha: `123456`
     - `secretaria@drrafaelbraz.com` / senha: `123456`
     - `medico@saolucas.com` / senha: `123456`

2. **Ou via SQL** (execute no SQL Editor):
   ```sql
   -- Inserir usuários no auth.users (ajuste os IDs se necessário)
   INSERT INTO auth.users 
     (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token) 
   VALUES 
     ('550e8400-e29b-41d4-a716-446655440010', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@drrafaelbraz.com', crypt('123456', gen_salt('bf')), NOW(), NOW(), NOW(), '', '', '', ''),
     ('550e8400-e29b-41d4-a716-446655440011', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'secretaria@drrafaelbraz.com', crypt('123456', gen_salt('bf')), NOW(), NOW(), NOW(), '', '', '', '');
   ```

## Passo 5: Verificar Se Tudo Funcionou

Execute no SQL Editor para validar:

```sql
-- 1. Verificar tabelas criadas
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- 2. Verificar RLS habilitado
SELECT 
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('organizations', 'profiles', 'patients', 'appointments');

-- 3. Verificar dados inseridos
SELECT 'organizations' as table_name, count(*) as records FROM public.organizations
UNION ALL
SELECT 'profiles', count(*) FROM public.profiles
UNION ALL
SELECT 'patients', count(*) FROM public.patients
UNION ALL
SELECT 'appointments', count(*) FROM public.appointments;

-- 4. Verificar políticas RLS
SELECT 
    schemaname,
    tablename,
    policyname
FROM pg_policies 
WHERE schemaname = 'public' 
ORDER BY tablename, policyname;
```

## Passo 6: Testar a Aplicação

1. **Iniciar o desenvolvimento**
   ```bash
   npm run dev
   ```

2. **Acessar a aplicação**
   - Abra http://localhost:3000
   - Você deve ver a tela de login
   - Use: `admin@drrafaelbraz.com` / `123456`

3. **Verificar multitenancy**
   - Após login, deve aparecer o dashboard
   - Verifique se mostra informações da organização
   - Deve mostrar contadores de pacientes e consultas

## 🔧 Resolução de Problemas

### Erro: "Invalid login credentials"
- Verifique se o usuário foi criado no Supabase Auth
- Confirme que as credenciais em `.env.local` estão corretas

### Erro: "Project reference in URL is not valid"
- Verifique se `NEXT_PUBLIC_SUPABASE_URL` está correto
- URL deve ser como: `https://abcdefghijk.supabase.co`

### Tabelas não aparecem
- Verifique se o script SQL foi executado completamente
- Verifique se não há erros no SQL Editor

### RLS bloqueia acesso
- Certifique-se de que o usuário tem um `profile` criado com `status = 'active'`
- Verifique se o `organization_id` do profile está correto

## 📋 Checklist Final

- [ ] Script `CLEAN_AND_SETUP_SUPABASE.sql` executado com sucesso
- [ ] Arquivo `.env.local` configurado com credenciais corretas
- [ ] Usuários de teste criados no Supabase Auth
- [ ] Aplicação iniciando sem erros (`npm run dev`)
- [ ] Login funcionando com usuário de teste
- [ ] Dashboard mostrando informações da organização
- [ ] Contadores de pacientes/consultas aparecendo

## 🎉 Resultado Esperado

Após seguir todos os passos, você terá:

✅ **Banco Supabase limpo e estruturado**  
✅ **Multitenancy com RLS funcionando**  
✅ **3 organizações de exemplo**  
✅ **4 usuários de exemplo**  
✅ **Pacientes e consultas de teste**  
✅ **Sistema de autenticação real**  
✅ **Dashboard com informações multitenancy**  

## 🔄 Próximos Passos

Depois de tudo funcionando:
1. Criar mais usuários via interface
2. Testar isolamento entre tenants
3. Implementar funcionalidades específicas
4. Configurar deploy em produção
