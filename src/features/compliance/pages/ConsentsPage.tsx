import { useState } from 'react';
import { cn } from '@/lib/utils';
import { FileCheck, Search, Filter, CheckCircle2, XCircle, Clock, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { mockComplianceData } from '@/mocks/data';

const statusConfig: Record<string, { color: string; icon: typeof CheckCircle2; label: string }> = {
  granted: { color: 'text-success bg-success/10', icon: CheckCircle2, label: '已授权' },
  denied: { color: 'text-destructive bg-destructive/10', icon: XCircle, label: '已拒绝' },
  withdrawn: { color: 'text-warning bg-warning/10', icon: Clock, label: '已撤回' },
  expired: { color: 'text-muted-foreground bg-muted/30', icon: Clock, label: '已过期' },
};

const statusColors: Record<string, string> = {
  granted: '#22c55e', denied: '#ef4444', withdrawn: '#f59e0b', expired: '#9ca3af',
};

const channelChartData = ['App', 'Web', '小程序', 'H5'].map(ch => ({
  channel: ch,
  count: mockComplianceData.consentRecords.filter(r => r.channel === ch).length,
}));

export function ConsentsPage() {
  const [search, setSearch] = useState('');

  const filtered = mockComplianceData.consentRecords.filter(r =>
    !search || r.userId.includes(search) || r.purpose.includes(search)
  );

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
          { label: '总记录数', value: mockComplianceData.consentRecords.length, sub: '全部渠道' },
          { label: '已授权', value: mockComplianceData.consentRecords.filter(r => r.status === 'granted').length, sub: '', color: 'text-success' },
          { label: '已拒绝/撤回', value: mockComplianceData.consentRecords.filter(r => r.status === 'denied' || r.status === 'withdrawn').length, sub: '需关注', color: 'text-destructive' },
          { label: '渠道覆盖', value: '4', sub: 'App/Web/小程序/H5' },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className={cn('text-2xl font-bold mt-1', s.color)}>{s.value}</p>
            {s.sub && <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-3 mb-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-lg bg-card" placeholder="搜索用户 ID 或用途..."
                value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left p-4 font-medium">用户</th>
                  <th className="text-left p-4 font-medium">用途</th>
                  <th className="text-left p-4 font-medium">渠道</th>
                  <th className="text-left p-4 font-medium">授权时间</th>
                  <th className="text-center p-4 font-medium">状态</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const st = statusConfig[r.status] || statusConfig.granted;
                  const StatusIcon = st.icon;
                  return (
                    <tr key={r.id} className={cn('border-b border-border/50 hover:bg-muted/20', (r.status === 'denied' || r.status === 'withdrawn') && 'bg-destructive/5')}>
                      <td className="p-4 font-mono text-xs">{r.userId}</td>
                      <td className="p-4 font-medium text-xs">{r.purpose}</td>
                      <td className="p-4 text-xs text-muted-foreground">{r.channel}</td>
                      <td className="p-4 text-xs text-muted-foreground">{r.consentedAt}</td>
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

        <div className="bg-card border border-border rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-3">渠道分布</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={channelChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="channel" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#6366f1" radius={[3, 3, 0, 0]} name="记录数" />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between"><span className="text-muted-foreground">同意协议版本</span><span>v3.2</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">最近更新</span><span>2026-06-01</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">合规率</span><span className="text-success">100%</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
