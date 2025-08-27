# 🎯 EXECUTAR SQL NO SUPABASE - GUIA RÁPIDO

## ⚡ Execução Manual (Recomendado)

### Passo 1: Acessar Supabase Dashboard
1. Abra: https://supabase.com/dashboard
2. Faça login
3. Selecione seu projeto: **tkqjkxezwnauvnumykhn**

### Passo 2: Abrir SQL Editor  
1. No menu lateral esquerdo, clique em **"SQL Editor"**
2. Ou acesse diretamente: https://supabase.com/dashboard/project/tkqjkxezwnauvnumykhn/sql

### Passo 3: Executar o Script
1. **Abra o arquivo** `CLEAN_AND_SETUP_SUPABASE.sql` no seu editor
2. **Selecione TUDO** (`Cmd+A`)
3. **Copie** (`Cmd+C`)
4. **Cole no SQL Editor** do Supabase (`Cmd+V`)
5. **Clique em "Run"** ou pressione `Cmd+Enter`

⚠️ **IMPORTANTE**: Este script vai **APAGAR TODOS OS DADOS** existentes!

---

## ✅ O Que Vai Acontecer

### Limpeza Completa
- 🗑️ Remove todas as tabelas existentes
- 🗑️ Remove todas as políticas RLS
- 🗑️ Remove funções e índices

### Recriação
- 📋 Cria 4 tabelas: `organizations`, `profiles`, `patients`, `appointments`
- 🔒 Configura Row Level Security (RLS)
- 📊 Cria índices para performance
- 🛡️ Configura políticas de segurança

### Dados de Exemplo
- **3 organizações**: Dr. Rafael Braz, Hospital São Lucas, Consultório Dra. Maria
- **4 usuários**: admin, secretaria, médico, dra.maria
- **3 pacientes** distribuídos entre as organizações
- **2 consultas** de exemplo

---

## 🔍 Verificar Se Funcionou

Após executar o script, execute estas consultas no SQL Editor:

```sql
-- 1. Verificar tabelas criadas
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- 2. Verificar dados inseridos
SELECT 'organizations' as table_name, count(*) as records FROM public.organizations
UNION ALL
SELECT 'profiles', count(*) FROM public.profiles
UNION ALL  
SELECT 'patients', count(*) FROM public.patients
UNION ALL
SELECT 'appointments', count(*) FROM public.appointments;

-- 3. Verificar RLS habilitado
SELECT tablename, rowsecurity as rls_enabled 
FROM pg_tables 
WHERE schemaname = 'public';
```

**Resultado esperado:**
- ✅ 4 tabelas criadas
- ✅ organizations: 3 registros
- ✅ profiles: 4 registros  
- ✅ patients: 3 registros
- ✅ appointments: 2 registros
- ✅ RLS habilitado em todas as tabelas

---

## 🚨 Se Algo Der Errado

### Erro de Sintaxe
- Copie e cole **exatamente** todo o conteúdo do arquivo
- Certifique-se de que não perdeu nenhuma linha

### Erro de Permissão  
- Verifique se está logado como **Owner** do projeto
- Verifique se está no projeto correto

### Tabelas Não Aparecem
- Execute as consultas de verificação acima
- Recarregue a página do Dashboard

---

## 🎉 Próximo Passo

Após executar o SQL com sucesso:

```bash
npm run dev
```

1. Acesse http://localhost:3000
2. Clique em "Login" 
3. Use: `admin@drrafaelbraz.com` / `123456`

**Importante**: Você precisará criar os usuários no **Authentication > Users** do Supabase primeiro!

---

## 📞 Dúvidas?

Se tiver problemas:
1. Verifique se copiou o SQL completo
2. Confirme que está no projeto correto
3. Execute as consultas de verificação
4. Recarregue a página e tente novamente
