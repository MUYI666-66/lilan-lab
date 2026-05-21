import { useState } from 'react';
import { cn } from '@/lib/utils';
import { FileText, Search, Eye, Download, Clock, CheckCircle2, XCircle, AlertCircle, User, Mail } from 'lucide-react';

const requests = [
  { id: 'REQ-001', userId: 'user_8a3f', type: '数据访问', channel: '邮件', submittedAt: '2026-05-21 10:00', deadline: '2026-06-18', status: 'pending' as const, assignee: '张明', priority: 'normal' },
  { id: 'REQ-002', userId: 'user_f7b8', type: '数据删除', channel: 'APP', submittedAt: '2026-05-20 14:00', deadline: '2026-06-17', status: 'in_progress' as const, assignee: '李强', priority: 'urgent' },
  { id: 'REQ-003', userId: 'user_c2d1', type: '数据导出', channel: '官网', submittedAt: '2026-05-19 09:00', deadline: '2026-06-16', status: 'completed' as const, assignee: '王芳', priority: 'normal' },
  { id: 'REQ-004', userId: 'user_5p3q', type: '同意撤回', channel: '小程序', submittedAt: '2026-05-18 16:00', deadline: '2026-06-15', status: 'completed' as const, assignee: '张明', priority: 'normal' },
  { id: 'REQ-005', userId: 'user_9k1m', type: '数据更正', channel: '邮件', submittedAt: '2026-05-17 11:00', deadline: '2026-06-14', status: 'overdue' as const, assignee: '赵雪', priority: 'urgent' },
  { id: 'REQ-006', userId: 'user_a4e2', type: '限制处理', channel: '电话', submittedAt: '2026-05-16 08:00', deadline: '2026-06-13', status: 'in_progress' as const, assignee: '孙伟', priority: 'normal' },
];

const statusConfig = {
  pending: { color: 'text-blue-500 bg-blue-50', icon: Clock, label: '待处理' },
  in_progress: { color: 'text-warning bg-warning/10', icon: AlertCircle, label: '处理中' },
  completed: { color: 'text-success bg-success/10', icon: CheckCircle2, label: '已完成' },
  overdue: { color: 'text-destructive bg-destructive/10', icon: XCircle, label: '已逾期' },
};

const typeConfig: Record<string, string> = {
  '数据访问': 'bg-blue-50 text-blue-600',
  '数据删除': 'bg-red-50 text-red-600',
  '数据导出': 'bg-purple-50 text-purple-600',
  '同意撤回': 'bg-orange-50 text-orange-600',
  '数据更正': 'bg-green-50 text-green-600',
  '限制处理': 'bg-gray-100 text-gray-600',
};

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
          { label: '待处理', value: '1', sub: '今日收到 1 条' },
          { label: '处理中', value: '2', sub: '' },
          { label: '平均响应', value: '3.2 天', sub: 'SLA: 30 天' },
          { label: '已逾期', value: '1', sub: '需立即处理', color: 'text-destructive' },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className={cn('text-2xl font-bold mt-1', s.color)}>{s.value}</p>
            {s.sub && <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>}
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-4 font-medium">请求 ID</th>
              <th className="text-left p-4 font-medium">用户 ID</th>
              <th className="text-left p-4 font-medium">请求类型</th>
              <th className="text-left p-4 font-medium">渠道</th>
              <th className="text-left p-4 font-medium">提交时间</th>
              <th className="text-left p-4 font-medium">截止日期</th>
              <th className="text-left p-4 font-medium">负责人</th>
              <th className="text-center p-4 font-medium">优先级</th>
              <th className="text-center p-4 font-medium">状态</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => {
              const st = statusConfig[r.status];
              const StatusIcon = st.icon;
              return (
                <tr key={r.id} className={cn('border-b border-border/50 hover:bg-muted/20', r.status === 'overdue' && 'bg-destructive/5')}>
                  <td className="p-4 font-mono text-xs">{r.id}</td>
                  <td className="p-4 font-mono text-xs">{r.userId}</td>
                  <td className="p-4">
                    <span className={cn('text-xs px-2 py-0.5 rounded-full', typeConfig[r.type])}>{r.type}</span>
                  </td>
                  <td className="p-4 text-xs text-muted-foreground">{r.channel}</td>
                  <td className="p-4 text-xs text-muted-foreground">{r.submittedAt}</td>
                  <td className="p-4 text-xs text-muted-foreground">{r.deadline}</td>
                  <td className="p-4 text-xs">{r.assignee}</td>
                  <td className="p-4 text-center">
                    <span className={cn('text-xs', r.priority === 'urgent' ? 'text-destructive font-medium' : 'text-muted-foreground')}>
                      {r.priority === 'urgent' ? '紧急' : '普通'}
                    </span>
                  </td>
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
