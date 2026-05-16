import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase } from '@/lib/supabase';

interface AppState {
  user: any | null;
  organization: any | null;
  usage: {
    minutesUsed: number;
    minutesLimit: number;
    activeAgents: number;
    agentsLimit: number;
  };
  analytics: any | null;
  calls: any[];
  agents: any[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchInitialData: () => Promise<void>;
  mockLogin: () => void;
  setUser: (user: any) => void;
  fetchAnalytics: () => Promise<void>;
  fetchCalls: () => Promise<void>;
  fetchAgents: () => Promise<void>;
  signOut: () => Promise<void>;
}


export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: null,
      organization: null,
      usage: {
        minutesUsed: 0,
        minutesLimit: 1000,
        activeAgents: 0,
        agentsLimit: 1,
      },
      analytics: null,
      calls: [],
      agents: [],
      isLoading: false,
      error: null,

      fetchInitialData: async () => {
        set({ isLoading: true });
        try {
          const { data } = await supabase.auth.getUser();
          const user = data?.user;
          if (user) {
            const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
            
            // 1. Fetch organization/profile data
            const { data: profile } = await supabase
              .from('users')
              .select('*, organizations(*)')
              .eq('id', user.id)
              .single();
            
            // 2. Fetch Usage Metrics from Backend
            const billingRes = await fetch(`${apiUrl}/api/billing/usage?user_id=${user.id}`);
            const billingData = await billingRes.json();
            
            // 3. Fetch Analytics for agent count
            const { data: agents } = await supabase
              .from('agents')
              .select('id')
              .eq('user_id', user.id);

            set({ 
              user, 
              organization: profile?.organizations,
              usage: {
                minutesUsed: billingData.total_minutes || 0,
                minutesLimit: billingData.limit_minutes || 1000,
                activeAgents: agents?.length || 0,
                agentsLimit: billingData.current_plan === 'pro' ? 5 : (billingData.current_plan === 'business' ? 100 : 1),
              }
            });
          }
        } catch (error) {
          console.error("Error fetching initial data:", error);
        } finally {
          set({ isLoading: false });
        }
      },

      fetchAnalytics: async () => {
        try {
          const { data } = await supabase.auth.getUser();
          const user = data?.user;
          if (!user) return;
          const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
          const res = await fetch(`${apiUrl}/api/analytics/summary?user_id=${user.id}`);
          const analyticsData = await res.json();
          set({ analytics: analyticsData });
        } catch (error) {
          console.error("Error fetching analytics:", error);
        }
      },

      fetchCalls: async () => {
        try {
          const { data } = await supabase
            .from('calls')
            .select('*, agents(agent_name)')
            .order('created_at', { ascending: false });
          set({ calls: data || [] });
        } catch (error) {
          console.error("Error fetching calls:", error);
        }
      },

      fetchAgents: async () => {
        try {
          const { data } = await supabase
            .from('agents')
            .select('*')
            .order('created_at', { ascending: false });
          set({ agents: data || [] });
        } catch (error) {
          console.error("Error fetching agents:", error);
        }
      },

      mockLogin: () => {
        // Keeping this for quick dev bypass but marking as deprecated
        set({
          user: {
            id: 'mock-user-id',
            email: 'admin@smiledental.in',
            user_metadata: { full_name: 'Temp Admin (Dev)' }
          }
        });
      },

      updateUsage: (data) => set((state) => ({ 
        usage: { ...state.usage, ...data } 
      })),

      setUser: (user) => set({ user }),

      signOut: async () => {
        await supabase.auth.signOut();
        set({ user: null, organization: null });
      }
    }),
    {
      name: 'callisha-storage',
      partialize: (state) => ({ user: state.user }), // Only persist user for session
    }
  )
);
