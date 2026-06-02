import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Key, Copy, RotateCw, Ban, Plus, AlertTriangle, Eye, EyeOff, Download, Shield, CheckCircle2, Clock } from 'lucide-react';
import { mockIntegrations } from '@/mocks/data';

const mockKeys = [
  { id: 'key-001', name: 'Google Ads Production', prefix: 'GADS_****', providerId: 'google_ads', created: '2026-01-15', lastRotated: '2026-04-15', expiresAt: '2026-07-15', status: 'active' as const },
  { id: 'key-002', name: 'Meta Ads System User', prefix: 'META_****', providerId: 'meta_ads', created: '2026-02-20', lastRotated: '2026-05-01', expiresAt: '2026-06-15', status: 'expiring_soon' as const },
  { id: 'key-003', name: 'GA4 Measurement', prefix: 'GA4_****', providerId: 'ga4', created: '2026-03-10', lastRotated: '2026-03-10', expiresAt: '2026-06-10', status: 'active' as const },
  { id: 'key-004', name: 'TikTok Ads Production', prefix: 'TTK_****', providerId: 'tiktok_ads', created: '2026-04-01', lastRotated: '2026-05-15', expiresAt: '2026-08-15', status: 'active' as const },
  { id: 'key-005', name: 'HubSpot (Legacy)', prefix: 'HUB_****', providerId: 'crm_hubspot', created: '2025-11-01', lastRotated: '2025-11-01', expiresAt: '2026-05-01', status: 'disabled' as const },
];

const statusConfig: Record<string, string> = {
  active: 'bg-success/10 text-success',
  expiring_soon: 'bg-warning/10 text-warning',
  disabled: 'bg-muted text-muted-foreground',
};

export function KeysPage() {
  const [showKey, setShowKey] = useState<string | null>(null);

  const integratedProviders = mockIntegrations.filter(i => i.credentialStatus !== 'disconnected');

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

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '活跃密钥', value: mockKeys.filter(k => k.status === 'active').length, sub: `共 ${mockKeys.length} 个`, icon: Key },
          { label: '接入平台', value: integratedProviders.length, sub: '已授权', icon: Shield },
          { label: '即将过期', value: mockKeys.filter(k => k.status === 'expiring_soon').length, sub: '30天内', icon: Clock },
          { label: '上次轮换', value: '5天前', sub: '自动轮换: 启用', icon: RotateCw },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <Icon className="size-4 text-muted-foreground" />
              </div>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-4 font-medium">名称</th>
              <th className="text-left p-4 font-medium">密钥前缀</th>
              <th className="text-left p-4 font-medium">创建时间</th>
              <th className="text-left p-4 font-medium">最近轮换</th>
              <th className="text-left p-4 font-medium">过期时间</th>
              <th className="text-left p-4 font-medium">状态</th>
              <th className="text-right p-4 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {mockKeys.map((key) => (
              <tr key={key.id} className={cn('border-b border-border/50 hover:bg-muted/20', key.status === 'disabled' && 'opacity-50')}>
                <td className="p-4 font-medium">{key.name}</td>
                <td className="p-4 font-mono text-xs">{key.prefix}</td>
                <td className="p-4 text-xs text-muted-foreground">{key.created}</td>
                <td className="p-4 text-xs text-muted-foreground">{key.lastRotated}</td>
                <td className="p-4 text-xs text-muted-foreground">{key.expiresAt}</td>
                <td className="p-4">
                  <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', statusConfig[key.status])}>
                    {key.status === 'active' ? '活跃' : key.status === 'expiring_soon' ? '即将过期' : '已禁用'}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex items-center justify-end gap-1">
                    <button className="p-1.5 rounded hover:bg-muted" title="复制"><Copy className="size-3.5" /></button>
                    <button className="p-1.5 rounded hover:bg-muted" title="轮换"><RotateCw className="size-3.5" /></button>
                    {key.status !== 'disabled' && (
                      <button className="p-1.5 rounded hover:bg-muted text-destructive" title="禁用"><Ban className="size-3.5" /></button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {mockKeys.some(k => k.status === 'expiring_soon') && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-warning/5 border border-warning/20 text-sm">
          <AlertTriangle className="size-4 text-warning shrink-0" />
          <span><strong>{mockKeys.filter(k => k.status === 'expiring_soon').length} 个密钥</strong>即将过期，建议尽快轮换 ({mockKeys.filter(k => k.status === 'expiring_soon').map(k => k.name).join(', ')})</span>
        </div>
      )}
    </div>
  );
}
