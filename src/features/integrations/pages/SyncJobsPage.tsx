import { useState } from 'react';
import { cn } from '@/lib/utils';
import { RefreshCw, Filter, RotateCw, AlertCircle, CheckCircle2, Clock, Loader2, BarChart3, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const mockSyncJobs = [
  { id: 'SYNC-202606-500', provider: 'Google Ads', type: '增量同步', status: 'completed', records: 145200, startedAt: '2026-06-02 02:00', duration: '4m 32s' },
  { id: 'SYNC-202606-501', provider: 'Meta Ads', type: '全量同步', status: 'partial', records: 89200, startedAt: '2026-06-02 02:05', duration: '12m 18s', error: '部分广告组权限不足' },
  { id: 'SYNC-202606-502', provider: 'GA4', type: '增量同步', status: 'completed', records: 2_100_000, startedAt: '2026-06-02 03:00', duration: '3m 05s' },
  { id: 'SYNC-202606-503', provider: 'TikTok Ads', type: '增量同步', status: 'completed', records: 980000, startedAt: '2026-06-02 03:30', duration: '6m 12s' },
  { id: 'SYNC-202606-504', provider: 'HubSpot', type: '全量同步', status: 'failed', records: 0, startedAt: '2026-06-01 18:00', duration: '45s', error: 'AUTH_EXPIRED' },
  { id: 'SYNC-202606-505', provider: 'Google Ads', type: '增量同步', status: 'running', records: 56000, startedAt: '2026-06-02 10:30', duration: '进行中...' },
];

const statusIcon: Record<string, React.ElementType> = {
  completed: CheckCircle2, partial: AlertCircle, failed: AlertCircle, running: Loader2,
};
const statusColor: Record<string, string> = {
  completed: 'text-success', partial: 'text-warning', failed: 'text-destructive', running: 'text-primary',
};

const chartData = [
  { day: '周一', success: 24, partial: 3, failed: 1 },
  { day: '周二', success: 22, partial: 2, failed: 2 },
  { day: '周三', success: 26, partial: 1, failed: 0 },
  { day: '周四', success: 23, partial: 4, failed: 1 },
  { day: '周五', success: 25, partial: 2, failed: 0 },
  { day: '周六', success: 20, partial: 1, failed: 1 },
  { day: '周日', success: 18, partial: 3, failed: 2 },
];

export function SyncJobsPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">同步任务</h1>
          <p className="text-sm text-muted-foreground mt-1">管理第三方平台数据同步，支持重试与批量操作</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <Filter className="size-4" /> 筛选
          </button>
          <button className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg">
            <RefreshCw className="size-4" /> 触发同步
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '今日同步', value: mockSyncJobs.length, sub: `${mockSyncJobs.filter(j => j.status === 'completed').length} 成功 / ${mockSyncJobs.filter(j => j.status === 'failed').length} 失败`, icon: Activity },
          { label: '同步记录数', value: '3.4M', sub: '累计处理', icon: BarChart3 },
          { label: '平均耗时', value: '5m 10s', sub: '最近 7 天', icon: Clock },
          { label: '成功率', value: '83%', sub: '本周', icon: CheckCircle2 },
        ].map((stat) => (
          <div key={stat.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{stat.label}</p>
            <p className="text-xl font-bold mt-1">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.sub}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <h3 className="text-sm font-semibold mb-3">本周同步概览</h3>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="day" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="success" fill="#22c55e" stackId="a" radius={[0, 0, 0, 0]} name="成功" />
            <Bar dataKey="partial" fill="#f59e0b" stackId="a" radius={[0, 0, 0, 0]} name="部分" />
            <Bar dataKey="failed" fill="#ef4444" stackId="a" radius={[2, 2, 0, 0]} name="失败" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-4 font-medium">任务 ID</th>
              <th className="text-left p-4 font-medium">平台</th>
              <th className="text-left p-4 font-medium">类型</th>
              <th className="text-left p-4 font-medium">状态</th>
              <th className="text-right p-4 font-medium">记录数</th>
              <th className="text-left p-4 font-medium">开始时间</th>
              <th className="text-left p-4 font-medium">耗时</th>
              <th className="text-center p-4 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {mockSyncJobs.map((job) => {
              const Icon = statusIcon[job.status] || Clock;
              return (
                <tr key={job.id} className={cn('border-b border-border/50 hover:bg-muted/20', job.status === 'failed' && 'bg-destructive/5')}>
                  <td className="p-4 font-mono text-xs">{job.id}</td>
                  <td className="p-4 font-medium">{job.provider}</td>
                  <td className="p-4 text-xs">{job.type}</td>
                  <td className="p-4">
                    <span className={cn('flex items-center gap-1.5 text-xs', statusColor[job.status])}>
                      <Icon className={cn('size-3', job.status === 'running' && 'animate-spin')} />
                      {job.status === 'completed' ? '成功' : job.status === 'partial' ? '部分成功' : job.status === 'failed' ? '失败' : '同步中'}
                    </span>
                    {job.error && <p className="text-xs text-muted-foreground mt-0.5">{job.error}</p>}
                  </td>
                  <td className="p-4 text-right text-xs">{job.records.toLocaleString()}</td>
                  <td className="p-4 text-xs text-muted-foreground">{job.startedAt}</td>
                  <td className="p-4 text-xs text-muted-foreground">{job.duration}</td>
                  <td className="p-4 text-center">
                    {(job.status === 'failed' || job.status === 'partial') && (
                      <button className="text-xs text-primary hover:underline flex items-center gap-1 justify-center mx-auto">
                        <RotateCw className="size-3" /> 重试
                      </button>
                    )}
                    {job.status === 'completed' && <span className="text-xs text-muted-foreground">—</span>}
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
