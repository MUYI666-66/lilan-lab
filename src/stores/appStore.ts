import { create } from 'zustand';
import type { GlobalFilters } from '@/types/domain';

interface AppState {
  // 主题
  theme: 'light' | 'dark';
  toggleTheme: () => void;

  // 侧边栏
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;

  // 全局筛选器
  globalFilters: GlobalFilters;
  setGlobalFilters: (filters: Partial<GlobalFilters>) => void;

  // 当前角色（用于快速切换演示）
  activeRole: string | null;
  setActiveRole: (role: string | null) => void;

  // Toast 通知
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
}

export const useAppStore = create<AppState>((set) => ({
  theme: 'light',
  toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),

  sidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  globalFilters: {
    campaignId: null,
    dateRange: null,
    channels: [],
    regions: [],
    audienceSegments: [],
  },
  setGlobalFilters: (filters) =>
    set((s) => ({ globalFilters: { ...s.globalFilters, ...filters } })),

  activeRole: null,
  setActiveRole: (role) => set({ activeRole: role }),

  toasts: [],
  addToast: (toast) =>
    set((s) => ({
      toasts: [...s.toasts, { ...toast, id: `toast-${Date.now()}-${Math.random().toString(36).slice(2, 9)}` }],
    })),
  removeToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
