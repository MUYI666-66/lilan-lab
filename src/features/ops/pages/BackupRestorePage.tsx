import { useState } from 'react';
import { cn } from '@/lib/utils';
import { HardDrive, Clock, RotateCcw, CheckCircle2, AlertCircle, XCircle, Download, Calendar, Database, Shield } from 'lucide-react';

const backupJobs = [
  { id: 1, name: '全量数据库备份', type: 'full', size: '2.3 TB', startTime: '2026-06-02 02:00', endTime: '2026-06-02 02:45', duration: '45min', status: 'success', retention: '30 天', location: 'OSS · 华东' },
  { id: 2, name: 'ClickHouse 增量备份', type: 'incremental', size: '340 GB', startTime: '2026-06-02 01:00', endTime: '2026-06-02 01:12', duration: '12min', status: 'success', retention: '7 天', location: 'OSS · 华东' },
  { id: 3, name: '配置文件备份', type: 'config', size: '12 MB', startTime: '2026-06-02 00:00', endTime: '2026-06-02 00:01', duration: '1min', status: 'success', retention: '90 天', location: 'Git + OSS' },
  { id: 4, name: 'Redis 快照备份', type: 'full', size: '8.5 GB', startTime: '2026-06-01 23:00', endTime: '2026-06-01 23:05', duration: '5min', status: 'success', retention: '7 天', location: 'OSS · 华北' },
  { id: 5, name: 'MinIO 对象存储同步', type: 'sync', size: '1.8 TB', startTime: '2026-06-01 20:00', endTime: '2026-06-01 22:30', duration: '150min', status: 'success', retention: '30 天', location: 'OSS · 华北' },
  { id: 6, name: 'PostgreSQL WAL 归档', type: 'incremental', size: '56 GB', startTime: '2026-06-02 04:00', endTime: '—', duration: '进行中', status: 'running', retention: '7 天', location: 'OSS · 华东' },
];

const statusConfig: Record<string, { color: string; icon: typeof CheckCircle2; label: string }> = {
  success: { color: 'text-success bg-success/10', icon: CheckCircle2, label: '成功' },
  running: { color: 'text-blue-500 bg-blue-50', icon: Clock, label: '进行中' },
  failed: { color: 'text-destructive bg-destructive/10', icon: XCircle, label: '失败' },
};

const typeConfig: Record<string, string> = {
  full: 'bg-blue-50 text-blue-600', incremental: 'bg-green-50 text-green-600', config: 'bg-purple-50 text-purple-600', sync: 'bg-orange-50 text-orange-600',
};

export function BackupRestorePage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">备份恢复</h1>
          <p className="text-sm text-muted-foreground mt-1">数据备份调度、执行状态、恢复演练与备份策略管理</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <RotateCcw className="size-4" /> 恢复演练
          </button>
          <button className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90">
            <HardDrive className="size-4" /> 手动备份
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '备份总大小', value: '4.5 TB', sub: `${backupJobs.length} 个备份任务`, icon: Database },
          { label: '最近备份', value: '2 小时前', sub: '全量数据库', icon: Clock },
          { label: '恢复演练', value: '7 天前', sub: '下次: 2026-06-09', icon: Shield },
          { label: '备份成功率', value: '100%', sub: '近 30 天', icon: CheckCircle2 },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="text-2xl font-bold mt-1">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-4 font-medium">备份名称</th>
              <th className="text-left p-4 font-medium">类型</th>
              <th className="text-right p-4 font-medium">大小</th>
              <th className="text-left p-4 font-medium">开始时间</th>
              <th className="text-center p-4 font-medium">耗时</th>
              <th className="text-left p-4 font-medium">保留策略</th>
              <th className="text-left p-4 font-medium">存储位置</th>
              <th className="text-center p-4 font-medium">状态</th>
              <th className="text-center p-4 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {backupJobs.map((j) => {
              const st = statusConfig[j.status];
              const StatusIcon = st.icon;
              return (
                <tr key={j.id} className="border-b border-border/50 hover:bg-muted/20">
                  <td className="p-4 font-medium">{j.name}</td>
                  <td className="p-4"><span className={cn('text-xs px-2 py-0.5 rounded-full', typeConfig[j.type])}>{j.type}</span></td>
                  <td className="p-4 text-right font-mono text-xs">{j.size}</td>
                  <td className="p-4 text-xs text-muted-foreground">{j.startTime}</td>
                  <td className="p-4 text-center text-xs">{j.duration}</td>
                  <td className="p-4 text-xs text-muted-foreground">{j.retention}</td>
                  <td className="p-4 text-xs text-muted-foreground">{j.location}</td>
                  <td className="p-4 text-center">
                    <span className={cn('inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full', st.color)}>
                      <StatusIcon className="size-3" />{st.label}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <button className="text-xs text-primary hover:underline"><Download className="size-3 inline mr-0.5" />下载</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
