import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Shield, Search, Filter, Eye, Download, User, Key, AlertTriangle, CheckCircle2, XCircle, Clock } from 'lucide-react';

const accessLogs = [
  { id: 1, user: '张明', role: '数据分析师', action: '查询', resource: '广告投放报表', dataScope: '华东区域', ip: '192.168.1.45', time: '2026-05-21 14:30:25', status: 'allowed', reason: '' },
  { id: 2, user: '李强', role: '媒介采购', action: '导出', resource: '媒体费用明细', dataScope: '全量', ip: '192.168.1.32', time: '2026-05-21 14:28:10', status: 'allowed', reason: '' },
  { id: 3, user: '王芳', role: '数据分析师', action: '删除', resource: '自定义报表', dataScope: '个人', ip: '192.168.1.67', time: '2026-05-21 14:15:00', status: 'denied', reason: '无删除权限' },
  { id: 4, user: 'admin', role: '管理员', action: '修改', resource: '用户权限配置', dataScope: '全局', ip: '10.0.0.1', time: '2026-05-21 14:00:00', status: 'allowed', reason: '' },
  { id: 5, user: '赵雪', role: '品牌公关', action: '查询', resource: '舆情数据', dataScope: '全部品牌', ip: '192.168.1.88', time: '2026-05-21 13:45:30', status: 'allowed', reason: '' },
  { id: 6, user: '孙伟', role: '法务', action: '查询', resource: '合同数据', dataScope: '法务专用', ip: '192.168.1.12', time: '2026-05-21 13:30:00', status: 'allowed', reason: '' },
  { id: 7, user: '未知用户', role: '—', action: '登录', resource: '系统登录', dataScope: '—', ip: '45.33.32.156', time: '2026-05-21 12:20:00', status: 'blocked', reason: 'IP 不在白名单' },
  { id: 8, user: '刘洋', role: '广告主', action: '查看', resource: '投放报表', dataScope: '自有品牌', ip: '192.168.1.23', time: '2026-05-21 11:50:00', status: 'allowed', reason: '' },
];

const statusConfig = {
  allowed: { color: 'text-success bg-success/10', icon: CheckCircle2, label: '允许' },
  denied: { color: 'text-warning bg-warning/10', icon: XCircle, label: '拒绝' },
  blocked: { color: 'text-destructive bg-destructive/10', icon: AlertTriangle, label: '拦截' },
};

const actionConfig = {
  '查询': 'bg-blue-50 text-blue-600',
  '导出': 'bg-purple-50 text-purple-600',
  '删除': 'bg-red-50 text-red-600',
  '修改': 'bg-orange-50 text-orange-600',
  '登录': 'bg-gray-100 text-gray-600',
  '查看': 'bg-blue-50 text-blue-600',
};

export function AccessAuditPage() {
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

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-lg bg-card" placeholder="搜索用户、资源..." />
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
          <Filter className="size-4" /> 筛选
        </button>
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

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-4 font-medium">用户</th>
              <th className="text-left p-4 font-medium">角色</th>
              <th className="text-left p-4 font-medium">操作</th>
              <th className="text-left p-4 font-medium">资源</th>
              <th className="text-left p-4 font-medium">数据范围</th>
              <th className="text-left p-4 font-medium">IP 地址</th>
              <th className="text-left p-4 font-medium">时间</th>
              <th className="text-center p-4 font-medium">结果</th>
            </tr>
          </thead>
          <tbody>
            {accessLogs.map((log) => {
              const st = statusConfig[log.status];
              const StatusIcon = st.icon;
              return (
                <tr key={log.id} className={cn('border-b border-border/50 hover:bg-muted/20', log.status !== 'allowed' && 'bg-destructive/5')}>
                  <td className="p-4 font-medium">{log.user}</td>
                  <td className="p-4 text-xs text-muted-foreground">{log.role}</td>
                  <td className="p-4">
                    <span className={cn('text-xs px-2 py-0.5 rounded-full', actionConfig[log.action] || 'bg-muted')}>{log.action}</span>
                  </td>
                  <td className="p-4 text-xs">{log.resource}</td>
                  <td className="p-4 text-xs text-muted-foreground">{log.dataScope}</td>
                  <td className="p-4 font-mono text-xs">{log.ip}</td>
                  <td className="p-4 text-xs text-muted-foreground">{log.time}</td>
                  <td className="p-4 text-center">
                    <span className={cn('inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full', st.color)}>
                      <StatusIcon className="size-3" />{st.label}
                    </span>
                    {log.reason && <p className="text-xs text-muted-foreground mt-0.5">{log.reason}</p>}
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
