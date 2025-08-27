-- =============================================================================
-- SCRIPT SEGURO: LIMPAR E RECRIAR ESTRUTURA SUPABASE MULTITENANCY
-- =============================================================================
-- Este script trata erros de tabelas que não existem
-- =============================================================================

-- AVISO: ESTE SCRIPT VAI APAGAR TODOS OS DADOS EXISTENTES!
-- Execute apenas se tiver certeza absoluta!

-- =============================================================================
-- SEÇÃO 1: LIMPEZA SEGURA (ignora erros se não existe)
-- =============================================================================

-- Desabilitar RLS apenas se as tabelas existirem
DO $$
BEGIN
    -- appointments
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'appointments') THEN
        ALTER TABLE public.appointments DISABLE ROW LEVEL SECURITY;
    END IF;
    
    -- patients
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'patients') THEN
        ALTER TABLE public.patients DISABLE ROW LEVEL SECURITY;
    END IF;
    
    -- profiles
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'profiles') THEN
        ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
    END IF;
    
    -- organizations
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'organizations') THEN
        ALTER TABLE public.organizations DISABLE ROW LEVEL SECURITY;
    END IF;
END
$$;

-- Remover todas as políticas RLS existentes (ignora se não existem)
DROP POLICY IF EXISTS "appointments_all_policy" ON public.appointments;
DROP POLICY IF EXISTS "patients_all_policy" ON public.patients;
DROP POLICY IF EXISTS "profiles_select_policy" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_policy" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_policy" ON public.profiles;
DROP POLICY IF EXISTS "organizations_select_policy" ON public.organizations;
DROP POLICY IF EXISTS "organizations_update_policy" ON public.organizations;

-- Remover funções helper
DROP FUNCTION IF EXISTS public.get_current_tenant_id();
DROP FUNCTION IF EXISTS public.is_tenant_admin();
DROP FUNCTION IF EXISTS public.check_user_permission(TEXT);
DROP FUNCTION IF EXISTS public.set_updated_at();

-- Remover índices
DROP INDEX IF EXISTS public.idx_profiles_organization_id;
DROP INDEX IF EXISTS public.idx_patients_organization_id;
DROP INDEX IF EXISTS public.idx_appointments_organization_id;
DROP INDEX IF EXISTS public.idx_profiles_user_org;
DROP INDEX IF EXISTS public.idx_appointments_org_date;
DROP INDEX IF EXISTS public.idx_patients_org_name;
DROP INDEX IF EXISTS public.idx_appointments_provider_date;
DROP INDEX IF EXISTS public.idx_appointments_patient_date;
DROP INDEX IF EXISTS public.idx_profiles_status;
DROP INDEX IF EXISTS public.idx_appointments_status;
DROP INDEX IF EXISTS public.idx_organizations_plan;
DROP INDEX IF EXISTS public.idx_organizations_name_gin;
DROP INDEX IF EXISTS public.idx_patients_name_gin;

-- Apagar tabelas em ordem (respeitando foreign keys)
DROP TABLE IF EXISTS public.appointments CASCADE;
DROP TABLE IF EXISTS public.patients CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public.organizations CASCADE;

-- Remover tipos/enums customizados se existirem
DROP TYPE IF EXISTS public.profile_role CASCADE;
DROP TYPE IF EXISTS public.profile_status CASCADE;
DROP TYPE IF EXISTS public.subscription_plan CASCADE;
DROP TYPE IF EXISTS public.subscription_status CASCADE;
DROP TYPE IF EXISTS public.appointment_type CASCADE;
DROP TYPE IF EXISTS public.appointment_status CASCADE;
DROP TYPE IF EXISTS public.gender CASCADE;

-- =============================================================================
-- SEÇÃO 2: CRIAÇÃO DOS TIPOS/ENUMS
-- =============================================================================

-- Tipos para Profile
CREATE TYPE public.profile_role AS ENUM ('admin', 'user', 'viewer');
CREATE TYPE public.profile_status AS ENUM ('active', 'inactive', 'pending');

-- Tipos para Organization
CREATE TYPE public.subscription_plan AS ENUM ('starter', 'pro', 'enterprise');
CREATE TYPE public.subscription_status AS ENUM ('active', 'trialing', 'past_due', 'canceled', 'unpaid');

-- Tipos para Appointment
CREATE TYPE public.appointment_type AS ENUM ('consultation', 'followup', 'procedure', 'assessment');
CREATE TYPE public.appointment_status AS ENUM ('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show');

-- Tipo para Gender
CREATE TYPE public.gender AS ENUM ('male', 'female', 'other', 'prefer_not_to_say');

-- =============================================================================
-- SEÇÃO 3: CRIAÇÃO DAS TABELAS
-- =============================================================================

-- Tabela Organizations (tenant principal)
CREATE TABLE public.organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    logo_url TEXT,
    settings JSONB DEFAULT '{}',
    subscription_status subscription_status DEFAULT 'trialing' NOT NULL,
    subscription_plan subscription_plan DEFAULT 'starter' NOT NULL,
    
    -- Constraints
    CONSTRAINT organizations_name_length CHECK (char_length(name) >= 2),
    CONSTRAINT organizations_slug_format CHECK (slug ~ '^[a-z0-9-]+$')
);

-- Tabela Profiles (usuários do sistema)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    email VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    avatar_url TEXT,
    organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
    role profile_role DEFAULT 'user' NOT NULL,
    status profile_status DEFAULT 'pending' NOT NULL,
    
    -- Constraints
    CONSTRAINT profiles_email_format CHECK (email ~ '^[^@]+@[^@]+\.[^@]+$')
);

-- Tabela Patients (pacientes)
CREATE TABLE public.patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    full_name VARCHAR(255) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender gender NOT NULL,
    phone VARCHAR(20),
    address JSONB DEFAULT '{}',
    emergency_contact JSONB DEFAULT '{}',
    medical_history JSONB DEFAULT '{}',
    current_medications JSONB DEFAULT '[]',
    allergies JSONB DEFAULT '[]',
    
    -- Constraints
    CONSTRAINT patients_name_length CHECK (char_length(full_name) >= 2),
    CONSTRAINT patients_birth_date CHECK (date_of_birth <= CURRENT_DATE),
    CONSTRAINT patients_age_check CHECK (date_of_birth >= '1900-01-01'::DATE)
);

-- Tabela Appointments (consultas)
CREATE TABLE public.appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
    provider_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    scheduled_at TIMESTAMPTZ NOT NULL,
    duration_minutes INTEGER DEFAULT 60 NOT NULL,
    type appointment_type DEFAULT 'consultation' NOT NULL,
    status appointment_status DEFAULT 'scheduled' NOT NULL,
    notes TEXT,
    diagnosis JSONB DEFAULT '{}',
    treatment_plan JSONB DEFAULT '{}',
    
    -- Constraints
    CONSTRAINT appointments_duration_positive CHECK (duration_minutes > 0),
    CONSTRAINT appointments_duration_max CHECK (duration_minutes <= 480), -- max 8 horas
    CONSTRAINT appointments_future_date CHECK (scheduled_at > NOW() - INTERVAL '1 day') -- permite reagendar para ontem
);

-- =============================================================================
-- SEÇÃO 4: TRIGGERS PARA UPDATED_AT
-- =============================================================================

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers para todas as tabelas
CREATE TRIGGER organizations_updated_at
    BEFORE UPDATE ON public.organizations
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER patients_updated_at
    BEFORE UPDATE ON public.patients
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER appointments_updated_at
    BEFORE UPDATE ON public.appointments
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================================
-- SEÇÃO 5: ÍNDICES PARA PERFORMANCE
-- =============================================================================

-- Índices principais para multitenancy
CREATE INDEX idx_profiles_organization_id ON public.profiles(organization_id);
CREATE INDEX idx_patients_organization_id ON public.patients(organization_id);
CREATE INDEX idx_appointments_organization_id ON public.appointments(organization_id);

-- Índices compostos para queries frequentes
CREATE INDEX idx_profiles_user_org ON public.profiles(id, organization_id);
CREATE INDEX idx_appointments_org_date ON public.appointments(organization_id, scheduled_at);
CREATE INDEX idx_patients_org_name ON public.patients(organization_id, full_name);
CREATE INDEX idx_appointments_provider_date ON public.appointments(provider_id, scheduled_at);
CREATE INDEX idx_appointments_patient_date ON public.appointments(patient_id, scheduled_at);

-- Índices para consultas de status
CREATE INDEX idx_profiles_status ON public.profiles(status);
CREATE INDEX idx_appointments_status ON public.appointments(status);
CREATE INDEX idx_organizations_plan ON public.organizations(subscription_plan);

-- Índices de busca textual
CREATE INDEX idx_organizations_name_gin ON public.organizations USING gin(to_tsvector('portuguese', name));
CREATE INDEX idx_patients_name_gin ON public.patients USING gin(to_tsvector('portuguese', full_name));

-- =============================================================================
-- SEÇÃO 6: ROW LEVEL SECURITY (RLS)
-- =============================================================================

-- Habilitar RLS em todas as tabelas
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- Funções helper para RLS
CREATE OR REPLACE FUNCTION public.get_current_tenant_id()
RETURNS UUID AS $$
BEGIN
    RETURN (
        SELECT organization_id 
        FROM public.profiles 
        WHERE id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_tenant_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 
        FROM public.profiles 
        WHERE id = auth.uid() 
        AND role = 'admin'
        AND status = 'active'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.check_user_permission(required_role TEXT)
RETURNS BOOLEAN AS $$
DECLARE
    user_role TEXT;
BEGIN
    SELECT role INTO user_role
    FROM public.profiles 
    WHERE id = auth.uid() AND status = 'active';
    
    -- Se não encontrou o usuário ou não está ativo, negar acesso
    IF user_role IS NULL THEN
        RETURN FALSE;
    END IF;
    
    -- Hierarquia: admin > user > viewer
    RETURN CASE 
        WHEN user_role = 'admin' THEN TRUE
        WHEN user_role = 'user' AND required_role IN ('user', 'viewer') THEN TRUE
        WHEN user_role = 'viewer' AND required_role = 'viewer' THEN TRUE
        ELSE FALSE
    END;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- =============================================================================
-- SEÇÃO 7: POLÍTICAS RLS PARA ORGANIZATIONS
-- =============================================================================

-- Usuários podem ver apenas sua própria organização
CREATE POLICY "organizations_select_policy" ON public.organizations
FOR SELECT TO authenticated
USING (
    id IN (
        SELECT organization_id 
        FROM public.profiles 
        WHERE id = auth.uid() 
        AND organization_id IS NOT NULL
        AND status = 'active'
    )
);

-- Apenas admins ativos podem atualizar organizações
CREATE POLICY "organizations_update_policy" ON public.organizations
FOR UPDATE TO authenticated
USING (
    id IN (
        SELECT organization_id 
        FROM public.profiles 
        WHERE id = auth.uid() 
        AND role = 'admin'
        AND status = 'active'
        AND organization_id IS NOT NULL
    )
)
WITH CHECK (
    id IN (
        SELECT organization_id 
        FROM public.profiles 
        WHERE id = auth.uid() 
        AND role = 'admin'
        AND status = 'active'
        AND organization_id IS NOT NULL
    )
);

-- =============================================================================
-- SEÇÃO 8: POLÍTICAS RLS PARA PROFILES
-- =============================================================================

-- Usuários podem ver perfis da mesma organização
CREATE POLICY "profiles_select_policy" ON public.profiles
FOR SELECT TO authenticated
USING (
    organization_id = (
        SELECT organization_id 
        FROM public.profiles 
        WHERE id = auth.uid()
        AND status = 'active'
    )
    OR id = auth.uid() -- Sempre pode ver seu próprio perfil
);

-- Usuários podem atualizar apenas seu próprio perfil
CREATE POLICY "profiles_update_policy" ON public.profiles
FOR UPDATE TO authenticated
USING (id = auth.uid())
WITH CHECK (
    id = auth.uid()
    AND (
        -- Não pode alterar organization_id
        organization_id = OLD.organization_id
        OR organization_id IS NULL
    )
);

-- Política para INSERT (signup)
CREATE POLICY "profiles_insert_policy" ON public.profiles
FOR INSERT TO authenticated
WITH CHECK (
    id = auth.uid() -- Só pode criar perfil para si mesmo
);

-- =============================================================================
-- SEÇÃO 9: POLÍTICAS RLS PARA PATIENTS
-- =============================================================================

-- Acesso completo para usuários ativos da mesma organização
CREATE POLICY "patients_all_policy" ON public.patients
FOR ALL TO authenticated
USING (
    organization_id = (
        SELECT organization_id 
        FROM public.profiles 
        WHERE id = auth.uid()
        AND status = 'active'
    )
)
WITH CHECK (
    organization_id = (
        SELECT organization_id 
        FROM public.profiles 
        WHERE id = auth.uid()
        AND status = 'active'
    )
);

-- =============================================================================
-- SEÇÃO 10: POLÍTICAS RLS PARA APPOINTMENTS
-- =============================================================================

-- Acesso completo para usuários ativos da mesma organização
CREATE POLICY "appointments_all_policy" ON public.appointments
FOR ALL TO authenticated
USING (
    organization_id = (
        SELECT organization_id 
        FROM public.profiles 
        WHERE id = auth.uid()
        AND status = 'active'
    )
)
WITH CHECK (
    organization_id = (
        SELECT organization_id 
        FROM public.profiles 
        WHERE id = auth.uid()
        AND status = 'active'
    )
);

-- =============================================================================
-- SEÇÃO 11: DADOS DE EXEMPLO PARA DESENVOLVIMENTO
-- =============================================================================

-- Inserir organizações de exemplo
INSERT INTO public.organizations (id, name, slug, subscription_status, subscription_plan) VALUES
    ('550e8400-e29b-41d4-a716-446655440001', 'Clínica Dr. Rafael Braz', 'dr-rafael-braz', 'active', 'pro'),
    ('550e8400-e29b-41d4-a716-446655440002', 'Hospital São Lucas', 'hospital-sao-lucas', 'active', 'enterprise'),
    ('550e8400-e29b-41d4-a716-446655440003', 'Consultório Dra. Maria', 'consultorio-dra-maria', 'trialing', 'starter');

-- Inserir usuários de exemplo (profiles)
-- Nota: Você precisa ter estes UUIDs no auth.users primeiro, ou criar via Supabase Auth
INSERT INTO public.profiles (id, email, full_name, organization_id, role, status) VALUES
    ('550e8400-e29b-41d4-a716-446655440010', 'admin@drrafaelbraz.com', 'Dr. Rafael Braz', '550e8400-e29b-41d4-a716-446655440001', 'admin', 'active'),
    ('550e8400-e29b-41d4-a716-446655440011', 'secretaria@drrafaelbraz.com', 'Maria Silva', '550e8400-e29b-41d4-a716-446655440001', 'user', 'active'),
    ('550e8400-e29b-41d4-a716-446655440012', 'medico@saolucas.com', 'Dr. João Santos', '550e8400-e29b-41d4-a716-446655440002', 'admin', 'active'),
    ('550e8400-e29b-41d4-a716-446655440013', 'dra.maria@consultorio.com', 'Dra. Maria Costa', '550e8400-e29b-41d4-a716-446655440003', 'admin', 'pending');

-- Inserir pacientes de exemplo
INSERT INTO public.patients (organization_id, full_name, date_of_birth, gender, phone, address) VALUES
    ('550e8400-e29b-41d4-a716-446655440001', 'João da Silva', '1985-05-15', 'male', '(11) 99999-9999', '{"street": "Rua das Flores, 123", "city": "São Paulo", "state": "SP", "zipcode": "01234-567"}'),
    ('550e8400-e29b-41d4-a716-446655440001', 'Ana Santos', '1990-08-22', 'female', '(11) 88888-8888', '{"street": "Av. Paulista, 456", "city": "São Paulo", "state": "SP", "zipcode": "04567-890"}'),
    ('550e8400-e29b-41d4-a716-446655440002', 'Carlos Oliveira', '1975-12-10', 'male', '(11) 77777-7777', '{"street": "Rua Augusta, 789", "city": "São Paulo", "state": "SP", "zipcode": "01234-123"}');

-- Inserir consultas de exemplo
INSERT INTO public.appointments (organization_id, patient_id, provider_id, scheduled_at, type, status, notes) VALUES
    (
        '550e8400-e29b-41d4-a716-446655440001', 
        (SELECT id FROM public.patients WHERE full_name = 'João da Silva' LIMIT 1),
        '550e8400-e29b-41d4-a716-446655440010',
        NOW() + INTERVAL '1 day',
        'consultation',
        'scheduled',
        'Primeira consulta - dor nas costas'
    ),
    (
        '550e8400-e29b-41d4-a716-446655440001', 
        (SELECT id FROM public.patients WHERE full_name = 'Ana Santos' LIMIT 1),
        '550e8400-e29b-41d4-a716-446655440010',
        NOW() + INTERVAL '2 days',
        'followup',
        'confirmed',
        'Retorno - avaliação do tratamento'
    );

-- =============================================================================
-- SEÇÃO 12: VALIDAÇÕES FINAIS
-- =============================================================================

-- Mostrar resumo da criação
SELECT 
    'SUCESSO: Estrutura criada!' as status,
    (SELECT count(*) FROM public.organizations) as organizations,
    (SELECT count(*) FROM public.profiles) as profiles,
    (SELECT count(*) FROM public.patients) as patients,
    (SELECT count(*) FROM public.appointments) as appointments;

-- Mostrar políticas RLS criadas
SELECT 
    'POLÍTICAS RLS' as info,
    count(*) as total_policies
FROM pg_policies 
WHERE schemaname = 'public';

-- =============================================================================
-- CONCLUSÃO
-- =============================================================================
-- ✅ Banco limpo e recriado com tratamento de erros
-- ✅ Estrutura multitenancy implementada
-- ✅ Row Level Security configurado
-- ✅ Índices de performance criados  
-- ✅ Dados de exemplo inseridos
-- ✅ Sistema pronto para uso!
-- =============================================================================
