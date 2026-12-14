import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { API_BASE } from '../config/api';

const ROLE_ME_ENDPOINT = {
  customer: `${API_BASE}/customers/me`,
  worker: `${API_BASE}/workers/me`,
  official: `${API_BASE}/officials/me`,
};

export const useAuthStore = create(
  persist(
    (set, get) => ({
      isModalOpen: false,
      authMode: 'login', // 'login' | 'register'
      selectedRole: null, // 'customer' | 'worker' | 'official' | null
      user: null, // { name, role, ... } or null if not logged in
      token: null,
      isHydrated: false,
      isSessionChecked: false,
      intendedRoute: null,

      setHydrated: (state) => set({ isHydrated: state }),
      setIntendedRoute: (route) => set({ intendedRoute: route }),

      openModal: (mode = 'login') => set({ isModalOpen: true, authMode: mode, selectedRole: null }),
      closeModal: () => set({ isModalOpen: false }),
      setAuthMode: (mode) => set({ authMode: mode }),
      setSelectedRole: (role) => set({ selectedRole: role }),

      login: (userData, token = null) =>
        set({ user: userData, token, isModalOpen: false, isSessionChecked: true }),
      logout: () =>
        set({
          user: null,
          token: null,
          intendedRoute: null,
          selectedRole: null,
          isSessionChecked: true,
        }),

      verifySession: async () => {
        const currentUser = get().user;
        const endpoint = currentUser?.role ? ROLE_ME_ENDPOINT[currentUser.role] : null;
        if (!endpoint) {
          set({ user: null, token: null, isSessionChecked: true });
          return;
        }
        try {
          const res = await fetch(endpoint, { credentials: 'include' });
          if (!res.ok) {
            set({ user: null, token: null, isSessionChecked: true });
            return;
          }
          const data = await res.json();
          set({
            user: {
              name: data.user || data.officialId || 'User',
              role: data.role,
              id: data.id ?? data.officialId,
              mobile: data.mobile ?? null,
            },
            isSessionChecked: true,
          });
        } catch {
          // If the backend is unreachable, do not trust stale localStorage for protected routes
          set({ user: null, token: null, isSessionChecked: true });
        }
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        selectedRole: state.selectedRole,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);
