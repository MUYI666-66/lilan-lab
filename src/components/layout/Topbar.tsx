import { useAuth } from '@/hooks/useAuth';
import { useAppStore } from '@/stores/appStore';
import { useDataStore } from '@/stores/dataStore';
import {
  Search, Bell, Sun, Moon, ChevronDown,
  LogOut, User, Settings, Filter,
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

export function Topbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme, sidebarCollapsed, setGlobalFilters, globalFilters } = useAppStore();
  const campaigns = useDataStore((s) => s.campaigns);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <header className="h-16 border-b border-border bg-card/80 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-30">
      {/* Left */}
      <div className="flex items-center gap-4">
        {/* Global campaign selector */}
        <div className="flex items-center gap-2">
          <Filter className="size-3.5 text-muted-foreground" />
          <select
            value={globalFilters.campaignId || ''}
            onChange={(e) => setGlobalFilters({ campaignId: e.target.value || null })}
            className="h-9 px-3 rounded-lg border border-border bg-background text-sm min-w-[180px] focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-ring"
          >
            <option value="">全部活动</option>
            {campaigns.map((c) => (
              <option key={c.campaignId} value={c.campaignId}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="搜索活动、任务、报表..."
            className="w-80 h-9 pl-10 pr-4 rounded-lg border border-border bg-background text-sm
                       placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-ring transition-all"
          />
        </div>
        <kbd className="hidden lg:inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-muted-foreground bg-muted border border-border">
          <span>⌘</span>K
        </kbd>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {/* Active campaign badge */}
        {globalFilters.campaignId && (
          <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">
            {campaigns.find((c) => c.campaignId === globalFilters.campaignId)?.name || '未知活动'}
          </span>
        )}

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="size-9 flex items-center justify-center rounded-lg hover:bg-muted transition-colors"
        >
          {theme === 'light' ? <Moon className="size-4" /> : <Sun className="size-4" />}
        </button>

        {/* Notifications */}
        <button className="relative size-9 flex items-center justify-center rounded-lg hover:bg-muted transition-colors">
          <Bell className="size-4" />
          <span className="absolute top-2 right-2 size-2 rounded-full bg-destructive" />
        </button>

        {/* User menu */}
        <div ref={menuRef} className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-muted transition-colors"
          >
            <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <span className="text-sm font-medium hidden sm:block">{user?.name || '用户'}</span>
            <ChevronDown className="size-3 text-muted-foreground hidden sm:block" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-card border border-border rounded-lg shadow-lg py-1 animate-in">
              <div className="px-3 py-2 border-b border-border">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
              <button className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors">
                <User className="size-4" /> 个人信息
              </button>
              <button className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors">
                <Settings className="size-4" /> 设置
              </button>
              <button
                onClick={logout}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted text-destructive transition-colors"
              >
                <LogOut className="size-4" /> 退出登录
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
