import { useState } from 'react';
import { cn } from '@/lib/utils';
import { FileCheck, Search, Filter, CheckCircle2, XCircle, Clock, UserCheck, Users } from 'lucide-react';

const consentRecords = [
  { id: 1, userId: 'user_8a3f', type: 'Cookie 追踪', channel: '官网', version: 'v3.2', grantedAt: '2026-05-21 14:00', expiresAt: '2027-05-21', status: 'active' as const, purpose: '广告效果分析' },
  { id: 2, userId: 'user_c2d1', type: '个性化推荐', channel: '小程序', version: 'v2.1', grantedAt: '2026-05-20 18:30', expiresAt: '2027-05-20', status: 'active' as const, purpose: '广告精准投放' },
  { id: 3, userId: 'user_f7b8', type: '数据共享', channel: 'APP', version: 'v3.2', grantedAt: '2026-05-19 10:00', expiresAt: '2026-11-19', status: 'expiring' as const, purpose: '第三方 DMP' },
  { id: 4, userId: 'user_a4e2', type: 'Cookie 追踪', channel: '官网', version: 'v3.2', grantedAt: '2026-05-18 16:00', expiresAt: '2026-05-21', status: 'revoked' as const, purpose: '用户主动撤回' },
  { id: 5, userId: 'user_9k1m', type: '设备指纹', channel: 'H5 活动页', version: 'v3.1', grantedAt: '2026-05-17 09:00', expiresAt: '2027-05-17', status: 'active' as const, purpose: '反欺诈' },
  { id: 6, userId: 'user_5p3q', type: '地理位置', channel: 'APP', version: 'v2.0', grantedAt: '2026-05-16 20:00', expiresAt: '2026-08-16', status: 'expiring' as const, purpose: '区域定向投放' },
];

const statusConfig = {
  active: { color: 'text-success bg-success/10', icon: CheckCircle2, label: '有效' },
  expiring: { color: 'text-warning bg-warning/10', icon: Clock, label: '即将过期' },
  revoked: { color: 'text-destructive bg-destructive/10', icon: XCircle, label: '已撤回' },
};

export function ConsentsPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">同意管理</h1>
          <p className="text-sm text-muted-foreground mt-1">用户隐私同意全生命周期管理，涵盖 Cookie、个性化推荐、数据共享等</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <FileCheck className="size-4" /> 同意模板
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '总同意数', value: '1.2M', sub: '有效授权' },
          { label: '撤回数', value: '3,240', sub: '本月累计', color: 'text-destructive' },
          { label: '即将过期', value: '12,580', sub: '30 天内', color: 'text-warning' },
          { label: '模板版本', value: 'v3.2', sub: '最新版本' },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className={cn('text-2xl font-bold mt-1', s.color)}>{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-lg bg-card" placeholder="搜索用户 ID..." />
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
          <Filter className="size-4" /> 筛选
        </button>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-4 font-medium">用户 ID</th>
              <th className="text-left p-4 font-medium">同意类型</th>
              <th className="text-left p-4 font-medium">渠道</th>
              <th className="text-left p-4 font-medium">版本</th>
              <th className="text-left p-4 font-medium">授权时间</th>
              <th className="text-left p-4 font-medium">过期时间</th>
              <th className="text-left p-4 font-medium">用途</th>
              <th className="text-center p-4 font-medium">状态</th>
            </tr>
          </thead>
          <tbody>
            {consentRecords.map((r) => {
              const st = statusConfig[r.status];
              const StatusIcon = st.icon;
              return (
                <tr key={r.id} className={cn('border-b border-border/50 hover:bg-muted/20', r.status === 'revoked' && 'bg-destructive/5')}>
                  <td className="p-4 font-mono text-xs">{r.userId}</td>
                  <td className="p-4 font-medium">{r.type}</td>
                  <td className="p-4 text-xs text-muted-foreground">{r.channel}</td>
                  <td className="p-4 font-mono text-xs">{r.version}</td>
                  <td className="p-4 text-xs text-muted-foreground">{r.grantedAt}</td>
                  <td className="p-4 text-xs text-muted-foreground">{r.expiresAt}</td>
                  <td className="p-4 text-xs">{r.purpose}</td>
                  <td className="p-4 text-center">
                    <span className={cn('inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full', st.color)}>
                      <StatusIcon className="size-3" />{st.label}
                    </span>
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
