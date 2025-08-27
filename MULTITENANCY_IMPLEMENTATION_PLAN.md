# Plano de Implementação: Autenticação Multitenancy com Supabase

## Análise da Situação Atual ✅

**POSITIVO - Estrutura já implementada:**
- ✅ Schema Supabase multitenancy completo (organizations, profiles com organization_id, patients, appointments)
- ✅ Clientes Supabase configurados (browser, server, middleware)
- ✅ Middleware Next.js para gerenciar sessões
- ✅ Tipos TypeScript completos para o banco
- ✅ AuthWrapper funcional com gerenciamento de rotas

**PROBLEMA IDENTIFICADO:**
- ❌ Contexto de autenticação atual usa localStorage mock
- ❌ Não está conectado ao Supabase Auth real
- ❌ Falta implementação de RLS (Row Level Security)
- ❌ Sem gerenciamento de organizações/tenants

## Fase 1: Configuração do Supabase Database & RLS

### 1.1 Setup do Banco de Dados
```sql
-- Habilitar RLS em todas as tabelas
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- Política para Organizations (admins podem ver sua própria org)
CREATE POLICY "Organizations - Users can view their own org" ON public.organizations
FOR SELECT TO authenticated
USING (
  id IN (
    SELECT organization_id 
    FROM profiles 
    WHERE id = auth.uid() AND organization_id IS NOT NULL
  )
);

-- Política para Profiles (usuários podem ver perfis da mesma org)
CREATE POLICY "Profiles - View same organization" ON public.profiles
FOR SELECT TO authenticated
USING (
  organization_id = (
    SELECT organization_id 
    FROM profiles 
    WHERE id = auth.uid()
  )
);

-- Política para inserir profiles (apenas admins ou sistemas)
CREATE POLICY "Profiles - Admins can insert profiles" ON public.profiles
FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role = 'admin' 
    AND organization_id = NEW.organization_id
  )
);

-- Política para Patients (mesmo tenant)
CREATE POLICY "Patients - Same organization access" ON public.patients
FOR ALL TO authenticated
USING (
  organization_id = (
    SELECT organization_id 
    FROM profiles 
    WHERE id = auth.uid()
  )
);

-- Política para Appointments (mesmo tenant)
CREATE POLICY "Appointments - Same organization access" ON public.appointments
FOR ALL TO authenticated
USING (
  organization_id = (
    SELECT organization_id 
    FROM profiles 
    WHERE id = auth.uid()
  )
);
```

### 1.2 Função Helper para Tenant Context
```sql
-- Função para verificar se usuário pertence ao tenant
CREATE OR REPLACE FUNCTION get_current_tenant_id()
RETURNS UUID AS $$
BEGIN
  RETURN (
    SELECT organization_id 
    FROM profiles 
    WHERE id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## Fase 2: Implementação da Autenticação Real

### 2.1 Atualizar AuthContext para Supabase
**Arquivo: contexts/auth-context.tsx**

```typescript
"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { createClient } from '@/lib/supabase/client';
import { User } from '@supabase/supabase-js';
import { Profile, Organization } from '@/types/supabase';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  organization: Organization | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, organizationId: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user ?? null);
        if (session?.user) {
          await loadUserProfile(session.user.id);
        } else {
          setProfile(null);
          setOrganization(null);
          setLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (userId: string) => {
    try {
      // Load profile with organization
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select(`
          *,
          organizations (*)
        `)
        .eq('id', userId)
        .single();

      if (profileError) throw profileError;

      setProfile(profileData);
      setOrganization(profileData.organizations);
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, organizationId: string) => {
    try {
      setLoading(true);
      
      // First create the user
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (signUpError) throw signUpError;
      if (!data.user) throw new Error('User creation failed');

      // Then create their profile
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: data.user.id,
          email,
          organization_id: organizationId,
          role: 'user',
          status: 'pending'
        });

      if (profileError) throw profileError;

      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user) return;

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id);

    if (error) throw error;

    setProfile(prev => prev ? { ...prev, ...updates } : null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      organization,
      loading,
      signIn,
      signUp,
      signOut,
      updateProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
```

### 2.2 Atualizar AuthWrapper
**Arquivo: components/auth-wrapper.tsx**

```typescript
"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Link } from "@heroui/link";

import { useAuth } from "@/contexts/auth-context";
import Component from "@/components/sidebar";
import BasicNavbar from "@/components/basic-navbar";

const publicRoutes = ["/login", "/signup", "/"];

export default function AuthWrapper({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Redirect logic
    if (!loading) {
      const isPublicRoute = publicRoutes.includes(pathname);
      
      if (!user && !isPublicRoute) {
        router.push('/login');
      } else if (user && profile?.status === 'pending') {
        router.push('/pending-approval');
      } else if (user && pathname === '/login') {
        router.push('/dashboard');
      }
    }
  }, [user, profile, loading, pathname, router]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // User authenticated and approved
  if (user && profile?.status === 'active') {
    return (
      <div className="flex h-screen">
        <Component>
          {children}
          <footer className="mt-auto w-full flex items-center justify-center py-3">
            <Link
              className="flex items-center gap-1 text-current"
              href="https://heroui.com?utm_source=next-app-template"
              isExternal
              title="heroui.com homepage"
            >
              <span className="text-default-600">Powered by</span>
              <p className="text-primary">HeroUI</p>
            </Link>
          </footer>
        </Component>
      </div>
    );
  }

  // Public routes or unauthenticated users
  return (
    <div className="min-h-screen">
      <BasicNavbar />
      <main className="pt-[60px] min-h-[calc(100vh-60px)] flex flex-col items-center justify-center">
        {children}
      </main>
    </div>
  );
}
```

### 2.3 Atualizar Login Component
**Arquivo: components/login.tsx**

```typescript
"use client";

import { useState } from "react";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { EyeSlashIcon, EyeIcon } from "./icons";
import { useAuth } from "@/contexts/auth-context";

export default function LoginComponent() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const toggleVisibility = () => setIsVisible(!isVisible);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error: signInError } = await signIn(email, password);
    
    if (signInError) {
      setError(signInError);
    }
    
    setLoading(false);
  };

  return (
    <div className="flex h-full w-full max-w-sm mx-auto items-center justify-center">
      <Card className="w-full">
        <CardHeader className="flex flex-col gap-2 items-center pb-4">
          <h1 className="text-2xl font-bold">Fazer Login</h1>
          <p className="text-small text-default-500">
            Entre com suas credenciais para acessar sua conta
          </p>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              type="email"
              label="Email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              isRequired
              w-full
            />
            <Input
              label="Senha"
              placeholder="Digite sua senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              endContent={
                <button
                  className="focus:outline-none"
                  type="button"
                  onClick={toggleVisibility}
                >
                  {isVisible ? (
                    <EyeSlashIcon className="text-2xl text-default-400 pointer-events-none" />
                  ) : (
                    <EyeIcon className="text-2xl text-default-400 pointer-events-none" />
                  )}
                </button>
              }
              type={isVisible ? "text" : "password"}
              isRequired
              w-full
            />
            
            {error && (
              <div className="text-danger text-small">
                {error}
              </div>
            )}
            
            <Button
              type="submit"
              color="primary"
              className="w-full"
              isLoading={loading}
            >
              {loading ? "Entrando..." : "Entrar"}
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
```

## Fase 3: Hooks Utilitários

### 3.1 Hook para Tenant Context
**Arquivo: hooks/useTenant.ts**

```typescript
import { useAuth } from '@/contexts/auth-context';
import { createClient } from '@/lib/supabase/client';
import { Tables } from '@/types/supabase';

export function useTenant() {
  const { organization, profile } = useAuth();
  const supabase = createClient();

  const isAdmin = profile?.role === 'admin';
  const isUser = profile?.role === 'user';
  const isViewer = profile?.role === 'viewer';
  
  const tenantId = organization?.id;
  const tenantName = organization?.name;

  // Helper to create tenant-scoped queries
  const scopeQuery = <T extends keyof Tables>(table: T) => {
    return supabase
      .from(table)
      .select('*')
      .eq('organization_id', tenantId);
  };

  return {
    organization,
    profile,
    tenantId,
    tenantName,
    isAdmin,
    isUser,
    isViewer,
    scopeQuery,
  };
}
```

### 3.2 Hook para Dados Multitenancy
**Arquivo: hooks/useSupabaseQuery.ts**

```typescript
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useTenant } from './useTenant';
import { Tables } from '@/types/supabase';

type QueryOptions = {
  enabled?: boolean;
  refetchOnMount?: boolean;
};

export function useSupabaseQuery<T extends keyof Tables>(
  table: T,
  options: QueryOptions = {}
) {
  const { tenantId } = useTenant();
  const [data, setData] = useState<Tables[T][] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const supabase = createClient();
  const { enabled = true, refetchOnMount = true } = options;

  const fetchData = async () => {
    if (!enabled || !tenantId) return;

    try {
      setLoading(true);
      setError(null);

      const { data: result, error: fetchError } = await supabase
        .from(table)
        .select('*')
        .eq('organization_id', tenantId);

      if (fetchError) throw fetchError;
      setData(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [tenantId, enabled]);

  const refetch = () => fetchData();

  return { data, loading, error, refetch };
}
```

## Fase 4: Páginas e Componentes

### 4.1 Dashboard com Context Multitenancy
**Arquivo: app/dashboard/page.tsx**

```typescript
"use client";

import { Card, CardBody, CardHeader } from "@heroui/card";
import { useAuth } from "@/contexts/auth-context";
import { useTenant } from "@/hooks/useTenant";
import { useSupabaseQuery } from "@/hooks/useSupabaseQuery";

export default function DashboardPage() {
  const { user, profile } = useAuth();
  const { organization, tenantName, isAdmin } = useTenant();
  
  const { data: patients, loading: patientsLoading } = useSupabaseQuery('patients');
  const { data: appointments, loading: appointmentsLoading } = useSupabaseQuery('appointments');

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-default-500">
          Bem-vindo, {profile?.full_name} - {tenantName}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Pacientes</h3>
          </CardHeader>
          <CardBody>
            {patientsLoading ? (
              <div>Carregando...</div>
            ) : (
              <div className="text-2xl font-bold text-primary">
                {patients?.length || 0}
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold">Consultas</h3>
          </CardHeader>
          <CardBody>
            {appointmentsLoading ? (
              <div>Carregando...</div>
            ) : (
              <div className="text-2xl font-bold text-success">
                {appointments?.length || 0}
              </div>
            )}
          </CardBody>
        </Card>

        {isAdmin && (
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold">Administração</h3>
            </CardHeader>
            <CardBody>
              <p className="text-small text-default-500">
                Configurações da organização
              </p>
            </CardBody>
          </Card>
        )}
      </div>
    </div>
  );
}
```

## Fase 5: Variáveis de Ambiente

### 5.1 Configurar .env.local
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=sua_url_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_publica_supabase

# Para desenvolvimento - opcional
SUPABASE_SERVICE_ROLE_KEY=sua_chave_service_role
```

## ⚠️ Considerações de Segurança

1. **RLS é Obrigatório**: Todas as tabelas multitenancy DEVEM ter RLS habilitado
2. **Validação Dupla**: Server-side + RLS para máxima segurança
3. **Índices**: Adicionar índices em organization_id para performance
4. **Auditoria**: Log de todas as operações sensíveis
5. **Rate Limiting**: Implementar para prevenir abuso

## 📋 Checklist Final

- [ ] Configurar banco Supabase com RLS
- [ ] Substituir contexto mock por Supabase Auth
- [ ] Implementar hooks multitenancy
- [ ] Atualizar componentes de autenticação
- [ ] Testar isolamento entre tenants
- [ ] Implementar páginas de erro apropriadas
- [ ] Configurar variáveis de ambiente
- [ ] Documentar fluxos de usuário

## 🚀 Próximos Passos

1. Implementar sistema de convites
2. Dashboard de administração de usuários
3. Configurações de organização
4. Integração com NestJS backend
5. Testes automatizados de multitenancy
