-- =============================================================================
-- SETUP DO BANCO SUPABASE PARA MULTITENANCY
-- =============================================================================
-- Este script configura Row Level Security (RLS) para isolamento de dados
-- entre organizações (tenants) no projeto semdor_base
-- =============================================================================

-- 1. HABILITAR RLS EM TODAS AS TABELAS MULTITENANCY
-- =============================================================================

ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- 2. POLÍTICAS PARA TABELA ORGANIZATIONS
-- =============================================================================

-- Usuários podem ver apenas sua própria organização
CREATE POLICY "organizations_select_policy" ON public.organizations
FOR SELECT TO authenticated
USING (
  id IN (
    SELECT organization_id 
    FROM public.profiles 
    WHERE id = auth.uid() AND organization_id IS NOT NULL
  )
);

-- Apenas admins podem atualizar organizações
CREATE POLICY "organizations_update_policy" ON public.organizations
FOR UPDATE TO authenticated
USING (
  id IN (
    SELECT organization_id 
    FROM public.profiles 
    WHERE id = auth.uid() 
    AND role = 'admin'
    AND organization_id IS NOT NULL
  )
)
WITH CHECK (
  id IN (
    SELECT organization_id 
    FROM public.profiles 
    WHERE id = auth.uid() 
    AND role = 'admin'
    AND organization_id IS NOT NULL
  )
);

-- 3. POLÍTICAS PARA TABELA PROFILES
-- =============================================================================

-- Usuários podem ver perfis da mesma organização
CREATE POLICY "profiles_select_policy" ON public.profiles
FOR SELECT TO authenticated
USING (
  organization_id = (
    SELECT organization_id 
    FROM public.profiles 
    WHERE id = auth.uid()
  )
);

-- Usuários podem atualizar apenas seu próprio perfil
CREATE POLICY "profiles_update_policy" ON public.profiles
FOR UPDATE TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- Apenas admins podem inserir novos perfis
CREATE POLICY "profiles_insert_policy" ON public.profiles
FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
    AND role = 'admin' 
    AND organization_id = NEW.organization_id
  )
  OR
  -- Permitir que usuários criem seu próprio perfil (signup)
  id = auth.uid()
);

-- 4. POLÍTICAS PARA TABELA PATIENTS
-- =============================================================================

-- Acesso completo para usuários da mesma organização
CREATE POLICY "patients_all_policy" ON public.patients
FOR ALL TO authenticated
USING (
  organization_id = (
    SELECT organization_id 
    FROM public.profiles 
    WHERE id = auth.uid()
  )
)
WITH CHECK (
  organization_id = (
    SELECT organization_id 
    FROM public.profiles 
    WHERE id = auth.uid()
  )
);

-- 5. POLÍTICAS PARA TABELA APPOINTMENTS
-- =============================================================================

-- Acesso completo para usuários da mesma organização
CREATE POLICY "appointments_all_policy" ON public.appointments
FOR ALL TO authenticated
USING (
  organization_id = (
    SELECT organization_id 
    FROM public.profiles 
    WHERE id = auth.uid()
  )
)
WITH CHECK (
  organization_id = (
    SELECT organization_id 
    FROM public.profiles 
    WHERE id = auth.uid()
  )
);

-- 6. FUNÇÕES HELPER PARA MULTITENANCY
-- =============================================================================

-- Função para obter o ID do tenant atual
CREATE OR REPLACE FUNCTION get_current_tenant_id()
RETURNS UUID AS $$
BEGIN
  RETURN (
    SELECT organization_id 
    FROM public.profiles 
    WHERE id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para verificar se usuário é admin do tenant
CREATE OR REPLACE FUNCTION is_tenant_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM public.profiles 
    WHERE id = auth.uid() 
    AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Função para verificar permissões de usuário
CREATE OR REPLACE FUNCTION check_user_permission(required_role TEXT)
RETURNS BOOLEAN AS $$
DECLARE
  user_role TEXT;
BEGIN
  SELECT role INTO user_role
  FROM public.profiles 
  WHERE id = auth.uid();
  
  -- Hierarquia: admin > user > viewer
  RETURN CASE 
    WHEN user_role = 'admin' THEN TRUE
    WHEN user_role = 'user' AND required_role IN ('user', 'viewer') THEN TRUE
    WHEN user_role = 'viewer' AND required_role = 'viewer' THEN TRUE
    ELSE FALSE
  END;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. ÍNDICES PARA PERFORMANCE
-- =============================================================================

-- Índices nas colunas organization_id para otimizar as consultas RLS
CREATE INDEX IF NOT EXISTS idx_profiles_organization_id ON public.profiles(organization_id);
CREATE INDEX IF NOT EXISTS idx_patients_organization_id ON public.patients(organization_id);
CREATE INDEX IF NOT EXISTS idx_appointments_organization_id ON public.appointments(organization_id);

-- Índices compostos para consultas frequentes
CREATE INDEX IF NOT EXISTS idx_profiles_user_org ON public.profiles(id, organization_id);
CREATE INDEX IF NOT EXISTS idx_appointments_org_date ON public.appointments(organization_id, scheduled_at);
CREATE INDEX IF NOT EXISTS idx_patients_org_name ON public.patients(organization_id, full_name);

-- 8. DADOS DE TESTE (OPCIONAL)
-- =============================================================================
-- Execute esta seção apenas em ambientes de desenvolvimento/teste

-- Criar uma organização de exemplo
INSERT INTO public.organizations (
  id, 
  name, 
  slug, 
  subscription_status, 
  subscription_plan
) VALUES (
  gen_random_uuid(),
  'Clínica Dr. Rafael Braz',
  'dr-rafael-braz',
  'active',
  'pro'
) ON CONFLICT DO NOTHING;

-- 9. VALIDAÇÕES E VERIFICAÇÕES
-- =============================================================================

-- Verificar se RLS está habilitado em todas as tabelas
SELECT 
  schemaname,
  tablename,
  rowsecurity as rls_enabled
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('organizations', 'profiles', 'patients', 'appointments');

-- Verificar políticas criadas
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd,
  roles
FROM pg_policies 
WHERE schemaname = 'public' 
ORDER BY tablename, policyname;

-- =============================================================================
-- NOTAS IMPORTANTES:
-- =============================================================================
-- 1. Este script deve ser executado no Supabase SQL Editor
-- 2. Certifique-se de que as tabelas existam antes de executar
-- 3. As políticas RLS garantem isolamento completo entre tenants
-- 4. Nunca exponha o SUPABASE_SERVICE_ROLE_KEY no frontend
-- 5. Teste sempre o isolamento entre diferentes organizações
-- 6. Em produção, execute apenas as seções 1-7, pule a seção 8
-- 7. Monitore performance e adicione índices conforme necessário
-- =============================================================================
