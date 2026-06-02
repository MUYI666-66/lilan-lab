import { useState, useMemo } from 'react';
import { useDataStore } from '@/stores/dataStore';
import { useAppStore } from '@/stores/appStore';
import { cn } from '@/lib/utils';
import { FileSearch, Search, Filter, Download, User2, Clock, ArrowRightLeft, FileText, Settings, Eye, X } from 'lucide-react';

const actionLabels: Record<string, { label: string; color: string }> = {
  update_status: { label: '更新状态', color: 'bg-blue-50 text-blue-600' },
  run_query: { label: '执行查询', color: 'bg-purple-50 text-purple-600' },
  rotate_key: { label: '轮换密钥', color: 'bg-orange-50 text-orange-600' },
  approve_retention: { label: '审核数据保留', color: 'bg-green-50 text-green-600' },
  create: { label: '创建', color: 'bg-emerald-50 text-emerald-600' },
  update_budget: { label: '更新预算', color: 'bg-cyan-50 text-cyan-600' },
};

function AuditDrawer({ log, onClose }: { log: ReturnType<typeof useDataStore.getState>['auditLogs'][0] | null; onClose: () => void }) {
  if (!log) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end" onClick={onClose}>
      <div className="absolute inset-0 bg-black/20" />
      <div className="relative w-full max-w-lg bg-card border-l border-border shadow-2xl overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">审计详情</h3>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="size-5" /></button>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">日志 ID</span><span className="font-mono">{log.logId}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">操作人</span><span>{log.actorName}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">操作类型</span><span>{(actionLabels[log.action] || {}).label || log.action}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">对象类型</span><span>{log.objectType}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">对象 ID</span><span className="font-mono text-xs">{log.objectId}</span></div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">时间</span><span>{log.createdAt}</span></div>
            {log.diffJson && (
              <div>
                <span className="text-sm text-muted-foreground block mb-1">变更内容</span>
                <pre className="p-3 rounded-lg bg-muted text-xs font-mono overflow-x-auto">{log.diffJson}</pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AuditPage() {
  const auditLogs = useDataStore((s) => s.auditLogs);
  const addToast = useAppStore((s) => s.addToast);

  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedLog, setSelectedLog] = useState<typeof auditLogs[0] | null>(null);

  const filteredLogs = useMemo(() => {
    let result = auditLogs;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((l) =>
        l.actorName.toLowerCase().includes(q) ||
        l.objectId.toLowerCase().includes(q) ||
        l.objectType.toLowerCase().includes(q) ||
        l.logId.toLowerCase().includes(q)
      );
    }
    if (actionFilter) {
      result = result.filter((l) => l.action === actionFilter);
    }
    if (dateFrom) {
      result = result.filter((l) => l.createdAt >= dateFrom);
    }
    if (dateTo) {
      result = result.filter((l) => l.createdAt <= dateTo + 'T23:59:59');
    }
    return result;
  }, [auditLogs, search, actionFilter, dateFrom, dateTo]);

  function handleExport() {
    const data = filteredLogs.map((l) => ({
      logId: l.logId,
      actorName: l.actorName,
      action: l.action,
      objectType: l.objectType,
      objectId: l.objectId,
      createdAt: l.createdAt,
      diff: l.diffJson || '',
    }));
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast({ type: 'success', title: '日志已导出', message: `${data.length} 条记录` });
  }

  const clearFilters = () => {
    setSearch('');
    setActionFilter('');
    setDateFrom('');
    setDateTo('');
    setShowDateFilter(false);
  };

  const hasFilters = search || actionFilter || dateFrom || dateTo;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">审计日志</h1>
          <p className="text-sm text-muted-foreground mt-1">追踪所有操作记录：谁在什么时候做了什么变更</p>
        </div>
        <button onClick={handleExport} className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
          <Download className="size-4" /> 导出日志
        </button>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input type="search" placeholder="搜索操作人、对象..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-lg border border-border bg-card text-sm" />
        </div>
        <select value={actionFilter} onChange={(e) => setActionFilter(e.target.value)}
          className="text-sm border border-border rounded-lg px-3 py-2 bg-card h-10">
          <option value="">全部操作类型</option>
          {Object.entries(actionLabels).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <button onClick={() => setShowDateFilter(!showDateFilter)}
          className={cn('flex items-center gap-2 px-3 py-2 text-sm border rounded-lg h-10', showDateFilter ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:bg-muted')}>
          <Filter className="size-4" /> 时间筛选
        </button>
        {hasFilters && (
          <button onClick={clearFilters} className="text-xs text-muted-foreground hover:text-foreground">
            清除筛选 ({filteredLogs.length}/{auditLogs.length})
          </button>
        )}
      </div>

      {showDateFilter && (
        <div className="flex items-center gap-3 bg-muted/30 rounded-lg p-3 max-w-md">
          <div>
            <label className="text-xs text-muted-foreground block mb-1">从</label>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
              className="h-9 px-3 rounded-lg border border-border text-sm bg-card" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground block mb-1">到</label>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
              className="h-9 px-3 rounded-lg border border-border text-sm bg-card" />
          </div>
        </div>
      )}

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-4 font-medium">日志 ID</th>
              <th className="text-left p-4 font-medium">操作人</th>
              <th className="text-left p-4 font-medium">操作</th>
              <th className="text-left p-4 font-medium">对象</th>
              <th className="text-left p-4 font-medium">时间</th>
              <th className="text-center p-4 font-medium">详情</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.map((log) => {
              const actionLabel = actionLabels[log.action] || { label: log.action, color: 'bg-gray-50 text-gray-600' };
              return (
                <tr key={log.logId} className="border-b border-border/50 hover:bg-muted/20">
                  <td className="p-4 font-mono text-xs">{log.logId}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className="size-7 rounded-full bg-muted flex items-center justify-center text-xs font-medium">{log.actorName.charAt(0)}</div>
                      {log.actorName}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', actionLabel.color)}>{actionLabel.label}</span>
                  </td>
                  <td className="p-4 text-xs">
                    <span className="text-muted-foreground">{log.objectType}</span>
                    <span className="font-mono ml-1">{log.objectId}</span>
                  </td>
                  <td className="p-4 text-xs text-muted-foreground">{log.createdAt}</td>
                  <td className="p-4 text-center">
                    <button onClick={() => setSelectedLog(log)} className="text-primary hover:underline text-xs">查看</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filteredLogs.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">未找到匹配的审计日志</div>
        )}
      </div>

      <AuditDrawer log={selectedLog} onClose={() => setSelectedLog(null)} />
    </div>
  );
}
