import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Shield, CheckCircle2, AlertTriangle, XCircle, Download, ExternalLink, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { mockComplianceData } from '@/mocks/data';

const statusConfig: Record<string, { color: string; icon: typeof CheckCircle2; label: string }> = {
  pass: { color: 'text-success bg-success/10', icon: CheckCircle2, label: '通过' },
  fail: { color: 'text-destructive bg-destructive/10', icon: XCircle, label: '未通过' },
  warning: { color: 'text-warning bg-warning/10', icon: AlertTriangle, label: '警告' },
};

const severityConfig: Record<string, string> = {
  low: 'text-success',
  medium: 'text-warning',
  high: 'text-destructive',
  critical: 'text-destructive font-bold',
};

const chartData = mockComplianceData.auditItems.map(a => ({
  name: a.checkpoint.length > 10 ? a.checkpoint.slice(0, 10) + '...' : a.checkpoint,
  status: a.status,
  color: a.status === 'pass' ? '#22c55e' : a.status === 'warning' ? '#f59e0b' : '#ef4444',
}));

export function ComplianceAuditPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">合规审计</h1>
          <p className="text-sm text-muted-foreground mt-1">多法规框架下的合规检查、审计发现追踪与整改管理</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <Download className="size-4" /> 导出报告
          </button>
          <button className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90">
            <Shield className="size-4" /> 发起审计
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '审计项总数', value: mockComplianceData.auditItems.length, sub: '' },
          { label: '通过项', value: mockComplianceData.auditItems.filter(a => a.status === 'pass').length, sub: '' },
          { label: '警告/未通过', value: mockComplianceData.auditItems.filter(a => a.status !== 'pass').length, sub: '需立即处理', color: 'text-destructive' },
          { label: '严重发现', value: mockComplianceData.auditItems.filter(a => a.severity === 'critical').length, sub: 'critical级别' },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className={cn('text-2xl font-bold mt-1', s.color)}>{s.value}</p>
            {s.sub && <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left p-4 font-medium">检查点</th>
                <th className="text-center p-4 font-medium">严重度</th>
                <th className="text-center p-4 font-medium">状态</th>
                <th className="text-left p-4 font-medium">说明</th>
                <th className="text-center p-4 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {mockComplianceData.auditItems.map((item) => {
                const st = statusConfig[item.status] || statusConfig.pass;
                const StatusIcon = st.icon;
                return (
                  <tr key={item.id} className={cn('border-b border-border/50 hover:bg-muted/20', item.status !== 'pass' && 'bg-destructive/5')}>
                    <td className="p-4 font-medium text-xs">{item.checkpoint}</td>
                    <td className="p-4 text-center">
                      <span className={cn('text-xs font-medium', severityConfig[item.severity])}>
                        {item.severity === 'critical' ? '严重' : item.severity === 'high' ? '高' : item.severity === 'medium' ? '中' : '低'}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span className={cn('inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full', st.color)}>
                        <StatusIcon className="size-3" />{st.label}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-muted-foreground max-w-[300px]">{item.note}</td>
                    <td className="p-4 text-center">
                      <button className="text-xs text-primary hover:underline flex items-center gap-1 justify-center mx-auto">
                        <ExternalLink className="size-3" /> 详情
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="bg-card border border-border rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-3">审计结果概览</h3>
          <div className="space-y-3">
            {chartData.map((d, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="size-2 rounded-full" style={{ backgroundColor: d.color }} />
                <span className="text-xs flex-1 truncate">{d.name}</span>
                <span className={cn('text-xs font-medium', d.status === 'pass' ? 'text-success' : d.status === 'warning' ? 'text-warning' : 'text-destructive')}>
                  {d.status === 'pass' ? '✓' : d.status === 'warning' ? '!' : '✗'}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-border/50 space-y-2 text-xs">
            <div className="flex justify-between"><span className="text-muted-foreground">合规合格率</span><span className="text-success font-medium">50%</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">高风险发现</span><span className="text-destructive font-medium">2 项</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">下次全面审计</span><span>2026-07-01</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
