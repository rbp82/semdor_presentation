-- Configuração Simples e Direta do Supabase Multitenancy
-- Execute este script no SQL Editor do Supabase

-- 1. Limpar tudo (ignora erros)
DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS patients CASCADE;  
DROP TABLE IF EXISTS profiles CASCADE;
DROP TABLE IF EXISTS organizations CASCADE;
DROP TYPE IF EXISTS profile_role CASCADE;
DROP TYPE IF EXISTS profile_status CASCADE;
DROP TYPE IF EXISTS subscription_plan CASCADE;
DROP TYPE IF EXISTS subscription_status CASCADE;
DROP TYPE IF EXISTS appointment_type CASCADE;
DROP TYPE IF EXISTS appointment_status CASCADE;
DROP TYPE IF EXISTS gender CASCADE;

-- 2. Criar tipos
CREATE TYPE profile_role AS ENUM ('admin', 'user', 'viewer');
CREATE TYPE profile_status AS ENUM ('active', 'inactive', 'pending');
CREATE TYPE subscription_plan AS ENUM ('starter', 'pro', 'enterprise');
CREATE TYPE subscription_status AS ENUM ('active', 'trialing', 'past_due', 'canceled', 'unpaid');
CREATE TYPE appointment_type AS ENUM ('consultation', 'followup', 'procedure', 'assessment');
CREATE TYPE appointment_status AS ENUM ('scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show');
CREATE TYPE gender AS ENUM ('male', 'female', 'other', 'prefer_not_to_say');

-- 3. Criar tabelas
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    logo_url TEXT,
    settings JSONB DEFAULT '{}',
    subscription_status subscription_status DEFAULT 'trialing',
    subscription_plan subscription_plan DEFAULT 'starter'
);

CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    email VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    avatar_url TEXT,
    organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
    role profile_role DEFAULT 'user',
    status profile_status DEFAULT 'pending'
);

CREATE TABLE patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    full_name VARCHAR(255) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender gender NOT NULL,
    phone VARCHAR(20),
    address JSONB DEFAULT '{}',
    emergency_contact JSONB DEFAULT '{}',
    medical_history JSONB DEFAULT '{}',
    current_medications JSONB DEFAULT '[]',
    allergies JSONB DEFAULT '[]'
);

CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    provider_id UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
    scheduled_at TIMESTAMPTZ NOT NULL,
    duration_minutes INTEGER DEFAULT 60,
    type appointment_type DEFAULT 'consultation',
    status appointment_status DEFAULT 'scheduled',
    notes TEXT,
    diagnosis JSONB DEFAULT '{}',
    treatment_plan JSONB DEFAULT '{}'
);

-- 4. Habilitar RLS
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- 5. Políticas simples
CREATE POLICY "org_policy" ON organizations FOR ALL USING (
    id IN (SELECT organization_id FROM profiles WHERE id = auth.uid() AND status = 'active')
);

CREATE POLICY "profile_policy" ON profiles FOR ALL USING (
    organization_id = (SELECT organization_id FROM profiles WHERE id = auth.uid() AND status = 'active')
    OR id = auth.uid()
);

CREATE POLICY "patient_policy" ON patients FOR ALL USING (
    organization_id = (SELECT organization_id FROM profiles WHERE id = auth.uid() AND status = 'active')
);

CREATE POLICY "appointment_policy" ON appointments FOR ALL USING (
    organization_id = (SELECT organization_id FROM profiles WHERE id = auth.uid() AND status = 'active')
);

-- 6. Dados de teste
INSERT INTO organizations (id, name, slug, subscription_status, subscription_plan) VALUES
    ('550e8400-e29b-41d4-a716-446655440001', 'Clínica Dr. Rafael Braz', 'dr-rafael-braz', 'active', 'pro'),
    ('550e8400-e29b-41d4-a716-446655440002', 'Hospital São Lucas', 'hospital-sao-lucas', 'active', 'enterprise'),
    ('550e8400-e29b-41d4-a716-446655440003', 'Consultório Dra. Maria', 'consultorio-dra-maria', 'trialing', 'starter');

INSERT INTO profiles (id, email, full_name, organization_id, role, status) VALUES
    ('550e8400-e29b-41d4-a716-446655440010', 'admin@drrafaelbraz.com', 'Dr. Rafael Braz', '550e8400-e29b-41d4-a716-446655440001', 'admin', 'active'),
    ('550e8400-e29b-41d4-a716-446655440011', 'secretaria@drrafaelbraz.com', 'Maria Silva', '550e8400-e29b-41d4-a716-446655440001', 'user', 'active'),
    ('550e8400-e29b-41d4-a716-446655440012', 'medico@saolucas.com', 'Dr. João Santos', '550e8400-e29b-41d4-a716-446655440002', 'admin', 'active'),
    ('550e8400-e29b-41d4-a716-446655440013', 'dra.maria@consultorio.com', 'Dra. Maria Costa', '550e8400-e29b-41d4-a716-446655440003', 'admin', 'pending');

INSERT INTO patients (organization_id, full_name, date_of_birth, gender, phone) VALUES
    ('550e8400-e29b-41d4-a716-446655440001', 'João da Silva', '1985-05-15', 'male', '(11) 99999-9999'),
    ('550e8400-e29b-41d4-a716-446655440001', 'Ana Santos', '1990-08-22', 'female', '(11) 88888-8888'),
    ('550e8400-e29b-41d4-a716-446655440002', 'Carlos Oliveira', '1975-12-10', 'male', '(11) 77777-7777');

INSERT INTO appointments (organization_id, patient_id, provider_id, scheduled_at, type, status, notes) VALUES
    ('550e8400-e29b-41d4-a716-446655440001', 
     (SELECT id FROM patients WHERE full_name = 'João da Silva' LIMIT 1),
     '550e8400-e29b-41d4-a716-446655440010',
     NOW() + INTERVAL '1 day', 'consultation', 'scheduled', 'Consulta inicial'),
    ('550e8400-e29b-41d4-a716-446655440001',
     (SELECT id FROM patients WHERE full_name = 'Ana Santos' LIMIT 1), 
     '550e8400-e29b-41d4-a716-446655440010',
     NOW() + INTERVAL '2 days', 'followup', 'confirmed', 'Retorno');

-- Resultado
SELECT 'PRONTO!' as status, 
       count(*) as organizations FROM organizations
UNION ALL SELECT 'Profiles', count(*) FROM profiles
UNION ALL SELECT 'Patients', count(*) FROM patients  
UNION ALL SELECT 'Appointments', count(*) FROM appointments;
