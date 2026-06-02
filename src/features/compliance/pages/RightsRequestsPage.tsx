import { useState } from 'react';
import { cn } from '@/lib/utils';
import { FileText, Search, Clock, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { mockComplianceData } from '@/mocks/data';

const statusConfig: Record<string, { color: string; icon: typeof CheckCircle2; label: string }> = {
  pending: { color: 'text-blue-500 bg-blue-50', icon: Clock, label: '待处理' },
  processing: { color: 'text-warning bg-warning/10', icon: AlertCircle, label: '处理中' },
  completed: { color: 'text-success bg-success/10', icon: CheckCircle2, label: '已完成' },
};

const typeConfig: Record<string, string> = {
  '数据删除': 'bg-red-50 text-red-600',
  '数据导出': 'bg-purple-50 text-purple-600',
  '数据更正': 'bg-green-50 text-green-600',
  '限制处理': 'bg-gray-100 text-gray-600',
};

const typeChartData = ['数据删除', '数据导出', '数据更正', '限制处理'].map(t => ({
  type: t,
  count: mockComplianceData.rightsRequests.filter(r => r.type === t).length,
  color: { '数据删除': '#ef4444', '数据导出': '#8b5cf6', '数据更正': '#22c55e', '限制处理': '#9ca3af' }[t] || '#6366f1',
}));

export function RightsRequestsPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">权利请求</h1>
          <p className="text-sm text-muted-foreground mt-1">处理用户数据主体权利请求 (DSAR)，确保在规定期限内完成</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90">
          <FileText className="size-4" /> 新建请求
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '待处理', value: mockComplianceData.rightsRequests.filter(r => r.status === 'pending').length, sub: '需立即处理' },
          { label: '处理中', value: mockComplianceData.rightsRequests.filter(r => r.status === 'processing').length, sub: '' },
          { label: '已完成', value: mockComplianceData.rightsRequests.filter(r => r.status === 'completed').length, sub: '' },
          { label: '平均SLA剩余', value: '28天', sub: 'SLA: 30天' },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="text-2xl font-bold mt-1">{s.value}</p>
            {s.sub && <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left p-4 font-medium">请求 ID</th>
                <th className="text-left p-4 font-medium">用户</th>
                <th className="text-left p-4 font-medium">类型</th>
                <th className="text-left p-4 font-medium">提交时间</th>
                <th className="text-left p-4 font-medium">SLA截止</th>
                <th className="text-center p-4 font-medium">状态</th>
              </tr>
            </thead>
            <tbody>
              {mockComplianceData.rightsRequests.map((r) => {
                const st = statusConfig[r.status] || statusConfig.pending;
                const StatusIcon = st.icon;
                return (
                  <tr key={r.id} className="border-b border-border/50 hover:bg-muted/20">
                    <td className="p-4 font-mono text-xs">{r.id}</td>
                    <td className="p-4 font-mono text-xs">{r.userId}</td>
                    <td className="p-4">
                      <span className={cn('text-xs px-2 py-0.5 rounded-full', typeConfig[r.type] || 'bg-muted')}>{r.type}</span>
                    </td>
                    <td className="p-4 text-xs text-muted-foreground">{r.submittedAt}</td>
                    <td className="p-4 text-xs text-muted-foreground">{r.sla}</td>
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
          <h3 className="text-sm font-semibold mb-3">请求类型分布</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={typeChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="type" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                {typeChartData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between"><span className="text-muted-foreground">本月新增</span><span>2 条</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">平均响应</span><span>3.2 天</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">SLA达标率</span><span className="text-success">100%</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
