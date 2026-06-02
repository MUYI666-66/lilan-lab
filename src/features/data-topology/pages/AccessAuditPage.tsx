import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Shield, Search, Filter, Eye, Download, User, AlertTriangle, CheckCircle2, XCircle, Clock, PieChart } from 'lucide-react';
import { PieChart as RPieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { mockDataTopology } from '@/mocks/data';

const statusConfig: Record<string, { color: string; icon: typeof CheckCircle2; label: string }> = {
  allowed: { color: 'text-success bg-success/10', icon: CheckCircle2, label: '允许' },
  denied: { color: 'text-warning bg-warning/10', icon: XCircle, label: '拒绝' },
  blocked: { color: 'text-destructive bg-destructive/10', icon: AlertTriangle, label: '拦截' },
};

const actionConfig: Record<string, string> = {
  '查询': 'bg-blue-50 text-blue-600',
  '导出': 'bg-purple-50 text-purple-600',
  '删除': 'bg-red-50 text-red-600',
  '修改': 'bg-orange-50 text-orange-600',
  '登录': 'bg-gray-100 text-gray-600',
};

export function AccessAuditPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const logs = mockDataTopology.accessLogs.filter(log => {
    if (statusFilter !== 'all' && log.status !== statusFilter) return false;
    if (searchTerm && !log.user.includes(searchTerm) && !log.resource.includes(searchTerm)) return false;
    return true;
  });

  const pieData = [
    { name: '允许', value: logs.filter(l => l.status === 'allowed').length, color: '#22c55e' },
    { name: '拒绝', value: logs.filter(l => l.status === 'denied').length, color: '#f59e0b' },
    { name: '拦截', value: 0, color: '#ef4444' },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">权限审计</h1>
          <p className="text-sm text-muted-foreground mt-1">数据访问审计日志，权限使用追踪，异常访问告警</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <Download className="size-4" /> 导出日志
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '今日访问', value: '1,247', sub: '较昨日 +12%' },
          { label: '拒绝次数', value: '23', sub: '权限不足' },
          { label: '拦截次数', value: '5', sub: '安全策略触发' },
          { label: '活跃用户', value: '38', sub: '涵盖 6 个角色' },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="text-2xl font-bold mt-1">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-lg bg-card"
                placeholder="搜索用户、资源..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-0.5">
              {['all', 'allowed', 'denied'].map((f) => (
                <button
                  key={f}
                  className={cn('px-3 py-1.5 text-xs rounded-md', statusFilter === f ? 'bg-card shadow-sm font-medium' : 'text-muted-foreground hover:text-foreground')}
                  onClick={() => setStatusFilter(f)}
                >
                  {f === 'all' ? '全部' : f === 'allowed' ? '允许' : '拒绝'}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left p-4 font-medium">用户</th>
                  <th className="text-left p-4 font-medium">资源</th>
                  <th className="text-left p-4 font-medium">操作</th>
                  <th className="text-left p-4 font-medium">时间</th>
                  <th className="text-center p-4 font-medium">结果</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => {
                  const st = statusConfig[log.status];
                  const StatusIcon = st.icon;
                  return (
                    <tr key={log.id} className={cn('border-b border-border/50 hover:bg-muted/20', log.status !== 'allowed' && 'bg-destructive/5')}>
                      <td className="p-4 font-medium">{log.user}</td>
                      <td className="p-4 text-xs">{log.resource}</td>
                      <td className="p-4">
                        <span className={cn('text-xs px-2 py-0.5 rounded-full', actionConfig[log.action] || 'bg-muted')}>{log.action}</span>
                      </td>
                      <td className="p-4 text-xs text-muted-foreground">{log.time}</td>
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
          <h3 className="text-sm font-semibold mb-3">访问分布</h3>
          <ResponsiveContainer width="100%" height={180}>
            <RPieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={60} innerRadius={35}>
                {pieData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend formatter={(v: string) => v} />
            </RPieChart>
          </ResponsiveContainer>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between"><span className="text-muted-foreground">敏感操作告警</span><span className="text-warning font-medium">2 条</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">异常IP访问</span><span className="text-destructive font-medium">1 条</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">权限变更记录</span><span className="font-medium">3 条</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
