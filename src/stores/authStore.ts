import { create } from 'zustand';
import type { Role } from '@/types/domain';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  roles: Role[];
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

// 模拟用户数据
const MOCK_USERS: Record<string, User> = {
  'erik@gmail.com': {
    id: 'u_advertiser_01',
    name: 'Erik (广告主)',
    email: 'erik@gmail.com',
    roles: ['advertiser'],
  },
  'buyer@test.com': {
    id: 'u_buyer_01',
    name: '李明 (媒介采购)',
    email: 'buyer@test.com',
    roles: ['buyer'],
  },
  'analyst@test.com': {
    id: 'u_analyst_01',
    name: '王芳 (数据分析师)',
    email: 'analyst@test.com',
    roles: ['analyst'],
  },
  'pr@test.com': {
    id: 'u_pr_01',
    name: '陈颖 (品牌公关)',
    email: 'pr@test.com',
    roles: ['pr'],
  },
  'legal@test.com': {
    id: 'u_legal_01',
    name: '赵正 (法务)',
    email: 'legal@test.com',
    roles: ['legal'],
  },
  'admin@test.com': {
    id: 'u_admin_01',
    name: 'Admin (平台管理员)',
    email: 'admin@test.com',
    roles: ['admin'],
  },
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,

  login: async (email: string, password: string) => {
    set({ isLoading: true });
    await new Promise((r) => setTimeout(r, 600));
    const user = MOCK_USERS[email];
    if (user && password === '1234') {
      set({ user, isAuthenticated: true, isLoading: false });
      return true;
    }
    set({ isLoading: false });
    return false;
  },

  logout: () => {
    set({ user: null, isAuthenticated: false });
  },
}));
