import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';


export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          email: string
          full_name: string | null
          avatar_url: string | null
          phone: string | null
          date_of_birth: string | null
          gender: 'male' | 'female' | 'other' | 'prefer_not_to_say' | null
          organization_id: string | null
          role: 'admin' | 'user' | 'viewer'
          status: 'active' | 'inactive' | 'pending'
          specialties: string[] | null
          license_number: string | null
          professional_info: Json
          preferences: Json
        }
        Insert: {
          id: string
          created_at?: string
          updated_at?: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          phone?: string | null
          date_of_birth?: string | null
          gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say' | null
          organization_id?: string | null
          role?: 'admin' | 'user' | 'viewer'
          status?: 'active' | 'inactive' | 'pending'
          specialties?: string[] | null
          license_number?: string | null
          professional_info?: Json
          preferences?: Json
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          phone?: string | null
          date_of_birth?: string | null
          gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say' | null
          organization_id?: string | null
          role?: 'admin' | 'user' | 'viewer'
          status?: 'active' | 'inactive' | 'pending'
          specialties?: string[] | null
          license_number?: string | null
          professional_info?: Json
          preferences?: Json
        }
      }
      organizations: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          name: string
          slug: string
          logo_url: string | null
          settings: Json
          subscription_status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'unpaid'
          subscription_plan: 'starter' | 'pro' | 'enterprise'
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          name: string
          slug: string
          logo_url?: string | null
          settings?: Json
          subscription_status?: 'active' | 'trialing' | 'past_due' | 'canceled' | 'unpaid'
          subscription_plan?: 'starter' | 'pro' | 'enterprise'
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          name?: string
          slug?: string
          logo_url?: string | null
          settings?: Json
          subscription_status?: 'active' | 'trialing' | 'past_due' | 'canceled' | 'unpaid'
          subscription_plan?: 'starter' | 'pro' | 'enterprise'
        }
      }
      patients: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          organization_id: string
          user_id: string | null
          full_name: string
          date_of_birth: string
          gender: 'male' | 'female' | 'other' | 'prefer_not_to_say'
          phone: string | null
          address: Json
          emergency_contact: Json
          medical_history: Json
          current_medications: Json
          allergies: Json
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          organization_id: string
          user_id?: string | null
          full_name: string
          date_of_birth: string
          gender: 'male' | 'female' | 'other' | 'prefer_not_to_say'
          phone?: string | null
          address?: Json
          emergency_contact?: Json
          medical_history?: Json
          current_medications?: Json
          allergies?: Json
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          organization_id?: string
          user_id?: string | null
          full_name?: string
          date_of_birth?: string
          gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say'
          phone?: string | null
          address?: Json
          emergency_contact?: Json
          medical_history?: Json
          current_medications?: Json
          allergies?: Json
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

// Tipos utilitários para melhor tipagem
export type UserProfile = Database['public']['Tables']['profiles']['Row'] & {
  organizations?: Database['public']['Tables']['organizations']['Row'] | null
}

export type OrganizationWithProfiles = Database['public']['Tables']['organizations']['Row'] & {
  profiles?: Database['public']['Tables']['profiles']['Row'][]
}

@Injectable()
export class SupabaseService implements OnModuleInit {
  private readonly logger = new Logger(SupabaseService.name);
  private supabase: SupabaseClient<Database>;
  private adminClient: SupabaseClient<Database>;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    const supabaseUrl = this.configService.get<string>('supabase.url');
    const supabaseAnonKey = this.configService.get<string>('supabase.anonKey');
    const supabaseServiceKey = this.configService.get<string>('supabase.serviceRoleKey');

    if (!supabaseUrl || !supabaseAnonKey) {
      this.logger.error('Supabase configuration is missing. Please check your environment variables.');
      throw new Error('Supabase configuration is missing');
    }

    // Cliente público (para autenticação)
    this.supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

    // Cliente admin (para operações administrativas)
    if (supabaseServiceKey) {
      this.adminClient = createClient<Database>(supabaseUrl, supabaseServiceKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      });
    }

    this.logger.log('Supabase client initialized successfully');
  }

  /**
   * Cliente público do Supabase (com autenticação de usuário)
   */
  getClient(): SupabaseClient<Database> {
    return this.supabase;
  }

  /**
   * Cliente administrativo do Supabase (sem autenticação, usa service role key)
   */
  getAdminClient(): SupabaseClient<Database> {
    if (!this.adminClient) {
      throw new Error('Admin client not configured. Service role key is missing.');
    }
    return this.adminClient;
  }

  /**
   * Cria um cliente Supabase com token JWT específico
   */
  getClientWithAuth(accessToken: string): SupabaseClient<Database> {
    const supabaseUrl = this.configService.get<string>('supabase.url');
    const supabaseAnonKey = this.configService.get<string>('supabase.anonKey');

    return createClient<Database>(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    });
  }

  /**
   * Verifica se o usuário está autenticado
   */
  async verifyUser(accessToken: string) {
    const client = this.getClientWithAuth(accessToken);
    const { data: { user }, error } = await client.auth.getUser();
    
    if (error) {
      this.logger.error('Error verifying user:', error.message);
      return null;
    }

    return user;
  }

  /**
   * Busca perfil completo do usuário
   */
  async getUserProfile(userId: string) {
    const { data, error } = await this.adminClient
      .from('profiles')
      .select(`
        *,
        organizations (
          id,
          name,
          slug,
          subscription_status,
          subscription_plan
        )
      `)
      .eq('id', userId)
      .single();

    if (error) {
      this.logger.error('Error fetching user profile:', error.message);
      return null;
    }

    return data;
  }

  /**
   * Cria perfil de usuário
   */
  async createUserProfile(userData: any) {
    const { data, error } = await this.adminClient
      .from('profiles')
      .insert(userData)
      .select(`
        *,
        organizations (
          id,
          name,
          slug,
          subscription_status,
          subscription_plan
        )
      `)
      .single();

    if (error) {
      this.logger.error('Error creating user profile:', error.message);
      throw error;
    }

    return data;
  }

  /**
   * Atualiza perfil de usuário
   */
  async updateUserProfile(userId: string, updates: any) {
    const { data, error } = await (this.adminClient as any)
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select(`
        *,
        organizations (
          id,
          name,
          slug,
          subscription_status,
          subscription_plan
        )
      `)
      .single();

    if (error) {
      this.logger.error('Error updating user profile:', error.message);
      throw error;
    }

    return data;
  }

  /**
   * Verifica health check do Supabase
   */
  async healthCheck() {
    try {
      const { data, error } = await this.supabase
        .from('profiles')
        .select('count')
        .limit(1);

      return {
        status: error ? 'error' : 'ok',
        error: error?.message,
      };
    } catch (error) {
      return {
        status: 'error',
        error: error.message,
      };
    }
  }
}
