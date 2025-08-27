import { useAuth } from '@/contexts/auth-context';
import { useBackendData } from './useBackendQuery';

type TableName = string; // Simplified for backend API usage

export function useTenant() {
  const { organization, profile } = useAuth();

  const isAdmin = profile?.role === 'admin';
  const isUser = profile?.role === 'user';
  const isViewer = profile?.role === 'viewer';
  
  const tenantId = organization?.id;
  const tenantName = organization?.name;
  const tenantSlug = organization?.slug;

  // Helper to create tenant-scoped queries using backend API
  const scopeQuery = (table: TableName) => {
    if (!tenantId) {
      throw new Error('No tenant ID available');
    }
    
    // Use backend API through useBackendData hook
    return useBackendData(table, {
      filters: { organization_id: tenantId }
    });
  };

  // Helper to check permissions
  const canAccess = (requiredRole: 'admin' | 'user' | 'viewer') => {
    if (!profile) return false;
    
    const roleHierarchy: Record<string, number> = {
      'admin': 3,
      'user': 2, 
      'viewer': 1
    };
    
    const userLevel = roleHierarchy[profile.role] || 0;
    const requiredLevel = roleHierarchy[requiredRole] || 0;
    
    return userLevel >= requiredLevel;
  };

  const canEdit = canAccess('user');
  const canDelete = isAdmin;

  return {
    organization,
    profile,
    tenantId,
    tenantName,
    tenantSlug,
    isAdmin,
    isUser,
    isViewer,
    canAccess,
    canEdit,
    canDelete,
    scopeQuery,
  };
}
