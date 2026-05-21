import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Bug, Search, Filter, Download, AlertTriangle, AlertCircle, Info, XCircle, Clock, Code, RefreshCw } from 'lucide-react';

const logEntries = [
  { id: 1, level: 'error', message: 'Uncaught TypeError: Cannot read properties of undefined (reading "id")', source: 'AttributionPage.tsx:156', user: 'user_8a3f', timestamp: '2026-05-21 14:30:25', count: 23, browser: 'Chrome 120' },
  { id: 2, level: 'warn', message: 'API response time exceeded 3000ms for /api/analytics', source: 'apiClient.ts:45', user: '—', timestamp: '2026-05-21 14:28:10', count: 45, browser: '—' },
  { id: 3, level: 'error', message: 'ChunkLoadError: Loading chunk vendors failed', source: 'main.tsx', user: 'user_f7b8', timestamp: '2026-05-21 14:15:00', count: 5, browser: 'Edge 119' },
  { id: 4, level: 'info', message: 'User session expired, redirecting to login', source: 'authStore.ts:32', user: 'user_c2d1', timestamp: '2026-05-21 14:10:00', count: 128, browser: '—' },
  { id: 5, level: 'error', message: 'NetworkError: Failed to fetch /api/reports', source: 'apiClient.ts:78', user: 'user_a4e2', timestamp: '2026-05-21 13:50:00', count: 12, browser: 'Safari 17' },
  { id: 6, level: 'warn', message: 'Large bundle size warning: 833KB gzipped', source: 'vite.config.ts', user: '—', timestamp: '2026-05-21 13:30:00', count: 1, browser: '—' },
  { id: 7, level: 'fatal', message: 'React Error Boundary caught: Maximum update depth exceeded', source: 'BudgetSimulatorPage.tsx:234', user: 'user_9k1m', timestamp: '2026-05-21 12:20:00', count: 3, browser: 'Chrome 121' },
];

const levelConfig = {
  fatal: { color: 'text-red-800 bg-red-100', icon: XCircle, label: 'FATAL' },
  error: { color: 'text-destructive bg-destructive/10', icon: AlertTriangle, label: 'ERROR' },
  warn: { color: 'text-warning bg-warning/10', icon: AlertCircle, label: 'WARN' },
  info: { color: 'text-blue-500 bg-blue-50', icon: Info, label: 'INFO' },
};

export function FrontendLogsPage() {
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">前端日志</h1>
          <p className="text-sm text-muted-foreground mt-1">客户端错误与性能日志聚合，Sentry 风格实时监控</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <RefreshCw className="size-4" /> 刷新
          </button>
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <Download className="size-4" /> 导出
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {Object.entries(levelConfig).map(([key, cfg]) => {
          const Icon = cfg.icon;
          return (
            <button
              key={key}
              onClick={() => setSelectedLevel(selectedLevel === key ? null : key)}
              className={cn('flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-all',
                selectedLevel === key ? cfg.color : 'border-border text-muted-foreground hover:bg-muted',
              )}
            >
              <Icon className="size-3" />{cfg.label}
            </button>
          );
        })}
        <div className="relative flex-1 max-w-xs ml-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-lg bg-card" placeholder="搜索日志..." />
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-4 font-medium w-16">级别</th>
              <th className="text-left p-4 font-medium">消息</th>
              <th className="text-left p-4 font-medium">来源</th>
              <th className="text-left p-4 font-medium">用户</th>
              <th className="text-left p-4 font-medium">时间</th>
              <th className="text-right p-4 font-medium">次数</th>
              <th className="text-left p-4 font-medium">浏览器</th>
            </tr>
          </thead>
          <tbody>
            {logEntries.filter((l) => !selectedLevel || l.level === selectedLevel).map((log) => {
              const cfg = levelConfig[log.level];
              const LevelIcon = cfg.icon;
              return (
                <tr key={log.id} className={cn('border-b border-border/50 hover:bg-muted/20', log.level === 'fatal' && 'bg-red-50/30')}>
                  <td className="p-4">
                    <span className={cn('inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded', cfg.color)}>
                      <LevelIcon className="size-3" />{cfg.label}
                    </span>
                  </td>
                  <td className="p-4 font-mono text-xs max-w-md truncate">{log.message}</td>
                  <td className="p-4 font-mono text-xs text-muted-foreground">{log.source}</td>
                  <td className="p-4 font-mono text-xs">{log.user}</td>
                  <td className="p-4 text-xs text-muted-foreground">{log.timestamp}</td>
                  <td className="p-4 text-right font-mono text-xs">
                    <span className={cn(log.count > 10 ? 'text-destructive font-medium' : '')}>{log.count}</span>
                  </td>
                  <td className="p-4 text-xs text-muted-foreground">{log.browser}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
