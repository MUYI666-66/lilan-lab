import { useState } from 'react';
import { mockAuditLogs } from '@/mocks/data';
import { cn } from '@/lib/utils';
import { FileSearch, Search, Filter, Download, User2, Clock, ArrowRightLeft, FileText, Settings, Eye } from 'lucide-react';

const actionLabels: Record<string, { label: string; color: string }> = {
  update_status: { label: '更新状态', color: 'bg-blue-50 text-blue-600' },
  run_query: { label: '执行查询', color: 'bg-purple-50 text-purple-600' },
  rotate_key: { label: '轮换密钥', color: 'bg-orange-50 text-orange-600' },
  approve_retention: { label: '审核数据保留', color: 'bg-green-50 text-green-600' },
};

function AuditDrawer({ log, onClose }: { log: typeof mockAuditLogs[0] | null; onClose: () => void }) {
  if (!log) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end" onClick={onClose}>
      <div className="absolute inset-0 bg-black/20" />
      <div className="relative w-full max-w-lg bg-card border-l border-border shadow-2xl overflow-y-auto animate-slide-in" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">审计详情</h3>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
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
  const [search, setSearch] = useState('');
  const [selectedLog, setSelectedLog] = useState<typeof mockAuditLogs[0] | null>(null);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">审计日志</h1>
          <p className="text-sm text-muted-foreground mt-1">追踪所有操作记录：谁在什么时候做了什么变更</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
          <Download className="size-4" /> 导出日志
        </button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input type="search" placeholder="搜索操作人、对象..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-lg border border-border bg-card text-sm" />
        </div>
        <select className="text-sm border border-border rounded-lg px-3 py-2 bg-card">
          <option>全部操作类型</option>
          <option>更新状态</option>
          <option>执行查询</option>
          <option>轮换密钥</option>
          <option>审核</option>
        </select>
        <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
          <Filter className="size-4" /> 更多筛选
        </button>
      </div>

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
            {mockAuditLogs.map((log) => {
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
      </div>

      <AuditDrawer log={selectedLog} onClose={() => setSelectedLog(null)} />
    </div>
  );
}
