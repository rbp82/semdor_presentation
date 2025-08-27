import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useTenant } from './useTenant';
import { Database } from '@/types/supabase';

type TableName = keyof Database['public']['Tables'];

type QueryOptions = {
  enabled?: boolean;
  refetchOnMount?: boolean;
  select?: string;
  filter?: Record<string, any>;
  orderBy?: {
    column: string;
    ascending?: boolean;
  };
  limit?: number;
};

export function useSupabaseQuery(
  table: TableName,
  options: QueryOptions = {}
) {
  const { tenantId } = useTenant();
  const [data, setData] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const supabase = createClient();
  const { 
    enabled = true, 
    refetchOnMount = true, 
    select = '*',
    filter = {},
    orderBy,
    limit
  } = options;

  const fetchData = async () => {
    if (!enabled || !tenantId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from(table)
        .select(select);
      
      // Only apply organization_id filter for profiles table (organizations table doesn't have this field)
      if (table === 'profiles') {
        query = query.eq('organization_id', tenantId);
      }

      // Apply additional filters
      Object.entries(filter).forEach(([key, value]) => {
        query = query.eq(key, value);
      });

      // Apply ordering
      if (orderBy) {
        query = query.order(orderBy.column, { ascending: orderBy.ascending ?? true });
      }

      // Apply limit
      if (limit) {
        query = query.limit(limit);
      }

      const { data: result, error: fetchError } = await query;

      if (fetchError) throw fetchError;
      setData(result);
    } catch (err: any) {
      setError(err.message);
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [tenantId, enabled, JSON.stringify(filter), JSON.stringify(orderBy), limit]);

  const refetch = () => fetchData();

  return { data, loading, error, refetch };
}

// Hook especializado para contadores/estatísticas
export function useSupabaseCount(
  table: TableName,
  filter: Record<string, any> = {}
) {
  const { tenantId } = useTenant();
  const [count, setCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const supabase = createClient();

  useEffect(() => {
    const fetchCount = async () => {
      if (!tenantId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        let query = supabase
          .from(table)
          .select('*', { count: 'exact', head: true });
        
        // Only apply organization_id filter for profiles table
        if (table === 'profiles') {
          query = query.eq('organization_id', tenantId);
        }

        // Apply additional filters
        Object.entries(filter).forEach(([key, value]) => {
          query = query.eq(key, value);
        });

        const { count: result, error: fetchError } = await query;

        if (fetchError) throw fetchError;
        setCount(result);
      } catch (err: any) {
        setError(err.message);
        setCount(null);
      } finally {
        setLoading(false);
      }
    };

    fetchCount();
  }, [tenantId, table, JSON.stringify(filter)]);

  return { count, loading, error };
}
