import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Bug, Search, Download, AlertTriangle, AlertCircle, Info, XCircle, Clock, RefreshCw, BarChart3 } from 'lucide-react';
import { mockOpsData } from '@/mocks/data';

const levelConfig: Record<string, { color: string; icon: typeof AlertTriangle; label: string }> = {
  error: { color: 'text-destructive bg-destructive/10', icon: AlertTriangle, label: 'ERROR' },
  warn: { color: 'text-warning bg-warning/10', icon: AlertCircle, label: 'WARN' },
  info: { color: 'text-blue-500 bg-blue-50', icon: Info, label: 'INFO' },
  debug: { color: 'text-muted-foreground bg-muted/30', icon: Bug, label: 'DEBUG' },
};

export function FrontendLogsPage() {
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const filteredLogs = mockOpsData.frontendLogs.filter(l => {
    if (selectedLevel && l.level !== selectedLevel) return false;
    if (search && !l.message.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">前端日志</h1>
          <p className="text-sm text-muted-foreground mt-1">客户端错误与性能日志聚合，实时监控</p>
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

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '日志总数', value: mockOpsData.frontendLogs.length, sub: '最近24小时' },
          { label: 'ERROR', value: mockOpsData.frontendLogs.filter(l => l.level === 'error').length, sub: '', color: 'text-destructive' },
          { label: 'WARN', value: mockOpsData.frontendLogs.filter(l => l.level === 'warn').length, sub: '', color: 'text-warning' },
          { label: 'INFO/DEBUG', value: mockOpsData.frontendLogs.filter(l => l.level === 'info' || l.level === 'debug').length, sub: '' },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className={cn('text-2xl font-bold mt-1', s.color)}>{s.value}</p>
            {s.sub && <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button onClick={() => setSelectedLevel(null)} className={cn('text-xs px-3 py-1.5 rounded-full border', !selectedLevel ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:bg-muted')}>全部</button>
        {Object.entries(levelConfig).map(([key, cfg]) => {
          const Icon = cfg.icon;
          return (
            <button key={key} onClick={() => setSelectedLevel(selectedLevel === key ? null : key)}
              className={cn('flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-all',
                selectedLevel === key ? cfg.color : 'border-border text-muted-foreground hover:bg-muted',
              )}>
              <Icon className="size-3" />{cfg.label}
            </button>
          );
        })}
        <div className="relative flex-1 max-w-xs ml-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-lg bg-card" placeholder="搜索日志..."
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-4 font-medium w-16">级别</th>
              <th className="text-left p-4 font-medium">消息</th>
              <th className="text-left p-4 font-medium">时间</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.map((log) => {
              const cfg = levelConfig[log.level];
              const LevelIcon = cfg.icon;
              return (
                <tr key={log.id} className={cn('border-b border-border/50 hover:bg-muted/20', log.level === 'error' && 'bg-destructive/5')}>
                  <td className="p-4">
                    <span className={cn('inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded', cfg.color)}>
                      <LevelIcon className="size-3" />{cfg.label}
                    </span>
                  </td>
                  <td className="p-4 font-mono text-xs max-w-lg truncate">{log.message}</td>
                  <td className="p-4 text-xs text-muted-foreground">{log.time}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
