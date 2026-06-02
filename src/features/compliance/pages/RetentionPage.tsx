import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Calendar, Clock, Database, AlertCircle, CheckCircle2, Trash2, Shield, Download, TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { mockComplianceData } from '@/mocks/data';

const statusConfig: Record<string, { color: string; icon: typeof CheckCircle2; label: string }> = {
  active: { color: 'text-success bg-success/10', icon: CheckCircle2, label: '合规' },
  review: { color: 'text-destructive bg-destructive/10', icon: AlertCircle, label: '待审核' },
};

const totalSize = mockComplianceData.retentionPolicies.reduce((s, p) => {
  const num = parseFloat(p.dataVolume);
  return s + num;
}, 0);

const pieData = mockComplianceData.retentionPolicies.map(p => ({
  name: p.dataType.length > 12 ? p.dataType.slice(0, 12) + '...' : p.dataType,
  value: parseFloat(p.dataVolume),
  color: ['#6366f1', '#22c55e', '#f59e0b', '#ef4444'][mockComplianceData.retentionPolicies.indexOf(p) % 4],
}));

export function RetentionPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">数据保留</h1>
          <p className="text-sm text-muted-foreground mt-1">数据生命周期管理，自动清理策略，保留合规检查</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <Download className="size-4" /> 导出策略
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '存储总量', value: `${totalSize.toFixed(1)}GB`, sub: `共 ${mockComplianceData.retentionPolicies.length} 条策略` },
          { label: '合规策略', value: mockComplianceData.retentionPolicies.filter(p => p.status === 'active').length, sub: '条符合规定' },
          { label: '待审核', value: mockComplianceData.retentionPolicies.filter(p => p.status === 'review').length, sub: '条需关注' },
          { label: '最长保留', value: '730天', sub: 'PII数据', icon: Clock },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="text-2xl font-bold mt-1">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left p-4 font-medium">数据类型</th>
                <th className="text-right p-4 font-medium">保留期限</th>
                <th className="text-right p-4 font-medium">数据量</th>
                <th className="text-left p-4 font-medium">依据</th>
                <th className="text-center p-4 font-medium">状态</th>
              </tr>
            </thead>
            <tbody>
              {mockComplianceData.retentionPolicies.map((p) => {
                const st = statusConfig[p.status] || statusConfig.active;
                const StatusIcon = st.icon;
                return (
                  <tr key={p.id} className={cn('border-b border-border/50 hover:bg-muted/20', p.status === 'review' && 'bg-destructive/5')}>
                    <td className="p-4 font-medium">{p.dataType}</td>
                    <td className="p-4 text-right font-mono text-xs">{p.retentionDays} 天</td>
                    <td className="p-4 text-right font-mono text-xs">{p.dataVolume}</td>
                    <td className="p-4 text-xs text-muted-foreground">{p.justification}</td>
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

        <div className="bg-card border border-border rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-3">数据量分布</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={45}>
                {pieData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => `${v}GB`} />
              <Legend formatter={(v: string) => v} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
