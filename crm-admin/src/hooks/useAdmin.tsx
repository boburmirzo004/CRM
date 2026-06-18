import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

interface Toast {
  id: number;
  title: string;
  desc: string;
  type: 'success' | 'error' | 'info';
}

interface Tenant {
  id: string;
  name: string;
  subdomain: string;
  type: 'Clinic' | 'Education';
  status: 'Active' | 'Pending' | 'Suspended' | 'Blocked';
  plan: 'Basic' | 'Pro' | 'Enterprise';
  users: number;
  region: string;
  createdAt: string;
}

interface AdminContextType {
  toasts: Toast[];
  addToast: (title: string, desc: string, type?: 'success' | 'error' | 'info') => void;
  tenants: Tenant[];
  setTenants: React.Dispatch<React.SetStateAction<Tenant[]>>;
  fetchTenants: () => Promise<void>;
  createTenant: (tenant: Omit<Tenant, 'id' | 'createdAt' | 'status'>) => Promise<void>;
  updateTenantStatus: (id: string, status: Tenant['status']) => Promise<void>;
  deleteTenant: (id: string) => Promise<void>;
  systemHealth: {
    cpu: string;
    memory: string;
    cache: string;
    activeTasks: number;
    uptime: string;
    requestsPerSecond: number;
    dbConnections: number;
    status?: string;
    version?: string;
    recentTasks?: any[];
  };
  loading: boolean;
  dashboardStats: {
    totalTenants: number;
    activeTenants: number;
    totalUsers: number;
    mrr_usd: number;
    arr_usd: number;
    arpu_usd: number;
    regionalDistribution: { region: string; count: number; pct: number; color: string }[];
  } | null;
  fetchDashboardStats: () => Promise<void>;
  fetchSystemHealth: () => Promise<void>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(false);
  const [dashboardStats, setDashboardStats] = useState<AdminContextType['dashboardStats']>(null);

  // System health — initially mocked, then updated from API
  const [systemHealth, setSystemHealth] = useState({
    cpu: '0%',
    memory: '0GB / 0GB',
    cache: 'Redis',
    activeTasks: 0,
    uptime: '0',
    requestsPerSecond: 0,
    dbConnections: 0,
    status: 'checking',
    version: '1.0.0',
    recentTasks: []
  });

  const addToast = (title: string, desc: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, title, desc, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  };

  // ─── Dashboard stats (real data) ───────────────────────────────────────────
  const fetchDashboardStats = async () => {
    try {
      const res = await api.get('/superadmin/stats/');
      const d = res.data?.data;
      if (d) {
        setDashboardStats({
          totalTenants: d.tenants?.total ?? 0,
          activeTenants: d.tenants?.active ?? 0,
          totalUsers: d.users?.total ?? 0,
          mrr_usd: d.financial?.mrr_usd ?? 0,
          arr_usd: d.financial?.arr_usd ?? 0,
          arpu_usd: d.financial?.arpu_usd ?? 0,
          regionalDistribution: d.regional_distribution ?? [],
        });
      }
    } catch (err) {
      console.warn('SuperAdmin stats endpoint error:', err);
    }
  };

  // ─── System Health ────────────────────────────────────────────────────────
  const fetchSystemHealth = async () => {
    try {
      const res = await api.get('/superadmin/health/');
      const d = res.data?.data;
      if (d) {
        setSystemHealth(prev => ({
          ...prev,
          cpu: d.cpu?.display ?? '0%',
          memory: d.memory?.display ?? '0GB',
          uptime: d.uptime ?? '0',
          activeTasks: d.tasks?.running ?? 0,
          dbConnections: d.db?.connections ?? 0,
          status: d.db?.status === 'connected' ? 'healthy' : 'degraded',
          recentTasks: d.tasks?.recent ?? []
        }));
      }
    } catch (err) {
      console.warn('SuperAdmin health endpoint error:', err);
    }
  };

  // ─── Tenants (organizations) ────────────────────────────────────────────────
  const fetchTenants = async () => {
    try {
      setLoading(true);
      const res = await api.get('/organizations/');

      // Backend CustomResponse.success wraps data like:
      // { success: true, data: { results: [...], count: N } }
      const payload = res.data?.data;
      const results: any[] = Array.isArray(payload)
        ? payload
        : (payload?.results ?? []);

      const mappedTenants: Tenant[] = results.map((t: any) => {
        // Subdomain: first domain's prefix or schema_name
        const firstDomain: string = t.domains?.[0]?.domain ?? '';
        const subdomain = firstDomain
          ? firstDomain.replace(/\.localhost$/, '').replace(/\..*$/, '')
          : t.schema_name;

        return {
          id: String(t.id),
          name: t.name,
          subdomain,
          type: t.org_type === 'education' ? 'Education' : 'Clinic',
          status: (t.status as Tenant['status']) || 'Active',
          plan: t.subscription?.plan?.name ?? 'Basic',
          users: t.users_count ?? 0,
          region: t.region || 'Uzbekistan',
          createdAt: t.created_on ?? new Date().toISOString().split('T')[0],
        };
      });

      setTenants(mappedTenants);
    } catch (error: any) {
      addToast('Xato', 'Tashkilotlarni yuklashda xato: ' + (error.response?.data?.detail || error.message), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('admin_access_token');
    if (token) {
      fetchTenants();
      fetchDashboardStats();
      fetchSystemHealth();
    }
  }, []);

  // ─── Create tenant ──────────────────────────────────────────────────────────
  const createTenant = async (newTenant: Omit<Tenant, 'id' | 'createdAt' | 'status'>) => {
    try {
      setLoading(true);
      await api.post('/organizations/create/', {
        name: newTenant.name,
        schema_name: newTenant.subdomain,
        domain: newTenant.subdomain,
        org_type: newTenant.type.toLowerCase(),
        region: newTenant.region,
      });
      addToast('Muvaffaqiyat', `Yangi tenant "${newTenant.name}" yaratildi.`, 'success');
      await fetchTenants();
      await fetchDashboardStats();
    } catch (error: any) {
      const detail =
        error.response?.data?.errors ||
        error.response?.data?.detail ||
        error.message;
      addToast('Xato', 'Tenant yaratishda xato: ' + detail, 'error');
    } finally {
      setLoading(false);
    }
  };

  // ─── Update tenant status ───────────────────────────────────────────────────
  const updateTenantStatus = async (id: string, status: Tenant['status']) => {
    try {
      setLoading(true);
      if (status === 'Active') {
        await api.post(`/organizations/${id}/activate/`);
      } else {
        await api.post(`/organizations/${id}/deactivate/`);
      }
      addToast('Holat yangilandi', `Tenant holati "${status}" ga o'zgartirildi.`, 'info');
      await fetchTenants();
    } catch (error: any) {
      addToast('Xato', 'Holatni yangilashda xato yuz berdi.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ─── Delete tenant ──────────────────────────────────────────────────────────
  const deleteTenant = async (id: string) => {
    try {
      setLoading(true);
      await api.delete(`/organizations/${id}/delete/`);
      addToast("O'chirildi", "Tenant va uning barcha ma'lumotlari o'chirildi.", 'info');
      await fetchTenants();
      await fetchDashboardStats();
    } catch (error: any) {
      const detail =
        error.response?.data?.errors ||
        error.response?.data?.detail ||
        error.message;
      addToast('Xato', "Tenant o'chirishda xato: " + detail, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminContext.Provider
      value={{
        toasts,
        addToast,
        tenants,
        setTenants,
        fetchTenants,
        createTenant,
        updateTenantStatus,
        deleteTenant,
        systemHealth,
        loading,
        dashboardStats,
        fetchDashboardStats,
        fetchSystemHealth,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
}
