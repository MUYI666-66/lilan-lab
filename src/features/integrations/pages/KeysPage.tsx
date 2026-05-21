import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Key, Copy, RotateCw, Ban, Plus, AlertTriangle, Eye, EyeOff, Download } from 'lucide-react';

const mockKeys = [
  { id: 'key-001', name: 'Google Ads Production', prefix: 'GADS_****', created: '2026-01-15', lastRotated: '2026-04-15', status: 'active' as const },
  { id: 'key-002', name: 'Meta Ads System User', prefix: 'META_****', created: '2026-02-20', lastRotated: '2026-05-01', status: 'expiring_soon' as const },
  { id: 'key-003', name: 'GA4 Measurement', prefix: 'GA4_****', created: '2026-03-10', lastRotated: '2026-03-10', status: 'active' as const },
  { id: 'key-004', name: 'HubSpot (Legacy)', prefix: 'HUB_****', created: '2025-11-01', lastRotated: '2025-11-01', status: 'disabled' as const },
];

export function KeysPage() {
  const [showKey, setShowKey] = useState<string | null>(null);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">密钥管理</h1>
          <p className="text-sm text-muted-foreground mt-1">API 密钥新增、轮换、禁用，敏感字段脱敏显示</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg">
          <Plus className="size-4" /> 创建密钥
        </button>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-4 font-medium">名称</th>
              <th className="text-left p-4 font-medium">密钥前缀</th>
              <th className="text-left p-4 font-medium">创建时间</th>
              <th className="text-left p-4 font-medium">最近轮换</th>
              <th className="text-left p-4 font-medium">状态</th>
              <th className="text-right p-4 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {mockKeys.map((key) => (
              <tr key={key.id} className="border-b border-border/50 hover:bg-muted/20">
                <td className="p-4 font-medium">{key.name}</td>
                <td className="p-4 font-mono text-xs">{key.prefix}</td>
                <td className="p-4 text-xs text-muted-foreground">{key.created}</td>
                <td className="p-4 text-xs text-muted-foreground">{key.lastRotated}</td>
                <td className="p-4">
                  <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium',
                    key.status === 'active' ? 'bg-success/10 text-success' :
                    key.status === 'expiring_soon' ? 'bg-warning/10 text-warning' : 'bg-muted text-muted-foreground'
                  )}>
                    {key.status === 'active' ? '活跃' : key.status === 'expiring_soon' ? '即将过期' : '已禁用'}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex items-center justify-end gap-1">
                    <button className="p-1.5 rounded hover:bg-muted" title="复制"><Copy className="size-3.5" /></button>
                    <button className="p-1.5 rounded hover:bg-muted" title="轮换"><RotateCw className="size-3.5" /></button>
                    <button className="p-1.5 rounded hover:bg-muted text-destructive" title="禁用"><Ban className="size-3.5" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-warning/5 border border-warning/20 text-sm">
        <AlertTriangle className="size-4 text-warning shrink-0" />
        <span><strong>1 个密钥</strong>即将过期，建议尽快轮换 (Meta Ads System User)</span>
      </div>
    </div>
  );
}
