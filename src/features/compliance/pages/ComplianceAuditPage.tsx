import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Shield, CheckCircle2, AlertTriangle, XCircle, Clock, FileText, Download, Eye, ExternalLink, Calendar } from 'lucide-react';

const auditItems = [
  { id: 1, standard: 'GB/T 35273 个人信息安全规范', category: '数据安全', score: '92/100', lastAudit: '2026-05-01', nextAudit: '2026-08-01', status: 'pass' as const, findings: 2, severity: 'low' as const },
  { id: 2, standard: '《个人信息保护法》合规检查', category: '法律法规', score: '85/100', lastAudit: '2026-04-15', nextAudit: '2026-07-15', status: 'pass' as const, findings: 5, severity: 'medium' as const },
  { id: 3, standard: 'GDPR 数据处理合规', category: '国际法规', score: '78/100', lastAudit: '2026-03-20', nextAudit: '2026-06-20', status: 'fail' as const, findings: 8, severity: 'high' as const },
  { id: 4, standard: '广告法合规检查', category: '广告法规', score: '95/100', lastAudit: '2026-05-10', nextAudit: '2026-08-10', status: 'pass' as const, findings: 1, severity: 'low' as const },
  { id: 5, standard: '数据跨境传输评估', category: '数据跨境', score: '70/100', lastAudit: '2026-02-01', nextAudit: '2026-05-01', status: 'overdue' as const, findings: 6, severity: 'high' as const },
  { id: 6, standard: '未成年人数据保护', category: '特殊保护', score: '88/100', lastAudit: '2026-05-15', nextAudit: '2026-08-15', status: 'pass' as const, findings: 3, severity: 'medium' as const },
];

const statusConfig = {
  pass: { color: 'text-success bg-success/10', icon: CheckCircle2, label: '通过' },
  fail: { color: 'text-destructive bg-destructive/10', icon: XCircle, label: '未通过' },
  overdue: { color: 'text-destructive bg-destructive/10', icon: AlertTriangle, label: '逾期未检' },
};

const severityConfig = {
  low: 'text-success',
  medium: 'text-warning',
  high: 'text-destructive',
};

const categoryConfig: Record<string, string> = {
  '数据安全': 'bg-blue-50 text-blue-600',
  '法律法规': 'bg-purple-50 text-purple-600',
  '国际法规': 'bg-orange-50 text-orange-600',
  '广告法规': 'bg-green-50 text-green-600',
  '数据跨境': 'bg-red-50 text-red-600',
  '特殊保护': 'bg-cyan-50 text-cyan-600',
};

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
          { label: '合规评分', value: '85%', sub: '平均分数' },
          { label: '通过项', value: '4', sub: '共 6 项' },
          { label: '未通过/逾期', value: '2', sub: '需立即处理', color: 'text-destructive' },
          { label: '待整改发现', value: '14', sub: '高: 2 / 中: 4 / 低: 8' },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className={cn('text-2xl font-bold mt-1', s.color)}>{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-4 font-medium">审计标准</th>
              <th className="text-left p-4 font-medium">类别</th>
              <th className="text-center p-4 font-medium">评分</th>
              <th className="text-left p-4 font-medium">最近审计</th>
              <th className="text-left p-4 font-medium">下次审计</th>
              <th className="text-center p-4 font-medium">发现数</th>
              <th className="text-center p-4 font-medium">严重度</th>
              <th className="text-center p-4 font-medium">状态</th>
              <th className="text-center p-4 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {auditItems.map((item) => {
              const st = statusConfig[item.status];
              const StatusIcon = st.icon;
              return (
                <tr key={item.id} className={cn('border-b border-border/50 hover:bg-muted/20', (item.status === 'fail' || item.status === 'overdue') && 'bg-destructive/5')}>
                  <td className="p-4 font-medium">{item.standard}</td>
                  <td className="p-4"><span className={cn('text-xs px-2 py-0.5 rounded-full', categoryConfig[item.category])}>{item.category}</span></td>
                  <td className="p-4 text-center font-mono font-medium">{item.score}</td>
                  <td className="p-4 text-xs text-muted-foreground">{item.lastAudit}</td>
                  <td className="p-4 text-xs text-muted-foreground">{item.nextAudit}</td>
                  <td className="p-4 text-center font-medium">{item.findings}</td>
                  <td className="p-4 text-center">
                    <span className={cn('text-xs font-medium', severityConfig[item.severity])}>
                      {item.severity === 'high' ? '高' : item.severity === 'medium' ? '中' : '低'}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <span className={cn('inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full', st.color)}>
                      <StatusIcon className="size-3" />{st.label}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <button className="text-xs text-primary hover:underline">详情</button>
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
