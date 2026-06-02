import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Bell, BellOff, Search, Filter, CheckCircle2, AlertTriangle, Clock, Settings2, Plus, Users, Mail, MessageCircle, Activity } from 'lucide-react';
import { mockOpsData } from '@/mocks/data';

const alertRules = [
  { id: 1, name: 'API 可用率低于 99.9%', target: '运维组', channels: ['邮件', '钉钉'], severity: 'critical', enabled: true, lastTriggered: '2026-06-02 08:00', triggerCount: 12 },
  { id: 2, name: '数据采集延迟 > 10s', target: '数据工程组', channels: ['钉钉', '短信'], severity: 'high', enabled: true, lastTriggered: '2026-06-02 08:30', triggerCount: 8 },
  { id: 3, name: '舆情负面占比 > 30%', target: '品牌公关组', channels: ['邮件', '电话'], severity: 'critical', enabled: true, lastTriggered: '2026-06-02 09:00', triggerCount: 3 },
  { id: 4, name: '数据同步失败率 > 5%', target: '数据工程组', channels: ['钉钉'], severity: 'high', enabled: true, lastTriggered: '2026-06-01 15:00', triggerCount: 5 },
  { id: 5, name: '报表生成超时 > 60s', target: '运维组', channels: ['邮件'], severity: 'medium', enabled: false, lastTriggered: '—', triggerCount: 0 },
  { id: 6, name: '存储使用率 > 85%', target: '运维组', channels: ['邮件', '钉钉'], severity: 'medium', enabled: true, lastTriggered: '—', triggerCount: 0 },
  { id: 7, name: '用户登录异常 (异地/IP)', target: '安全组', channels: ['短信', '电话'], severity: 'critical', enabled: true, lastTriggered: '2026-05-31 03:00', triggerCount: 2 },
];

const severityConfig: Record<string, { color: string; icon: typeof AlertTriangle; label: string }> = {
  critical: { color: 'text-destructive bg-destructive/10', icon: AlertTriangle, label: '严重' },
  high: { color: 'text-orange-500 bg-orange-50', icon: AlertTriangle, label: '高危' },
  medium: { color: 'text-warning bg-warning/10', icon: Bell, label: '中危' },
};

const channelIcon: Record<string, React.ReactNode> = {
  '邮件': <Mail className="size-3" />,
  '钉钉': <MessageCircle className="size-3" />,
  '短信': <MessageCircle className="size-3" />,
  '电话': <Bell className="size-3" />,
};

export function AlertsPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">告警订阅</h1>
          <p className="text-sm text-muted-foreground mt-1">配置告警规则、通知渠道与订阅关系，确保关键事件不遗漏</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90">
          <Plus className="size-4" /> 新建规则
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '告警规则', value: alertRules.length, sub: `${alertRules.filter(r => r.enabled).length} 启用`, icon: Bell },
          { label: '今日触发', value: alertRules.filter(r => r.triggerCount > 0).length, sub: '条规则', icon: Activity },
          { label: '活跃告警', value: mockOpsData.backendAlerts.length, sub: `${mockOpsData.backendAlerts.filter(a => a.severity === 'critical').length} critical`, icon: AlertTriangle },
          { label: '已确认', value: mockOpsData.backendAlerts.filter(a => a.acknowledged).length, sub: `/${mockOpsData.backendAlerts.length}`, icon: CheckCircle2 },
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
              <th className="text-left p-4 font-medium">规则名称</th>
              <th className="text-left p-4 font-medium">通知对象</th>
              <th className="text-left p-4 font-medium">通知渠道</th>
              <th className="text-left p-4 font-medium">严重程度</th>
              <th className="text-left p-4 font-medium">上次触发</th>
              <th className="text-center p-4 font-medium">触发次数</th>
              <th className="text-center p-4 font-medium">启用</th>
              <th className="text-center p-4 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {alertRules.map((rule) => {
              const sev = severityConfig[rule.severity];
              const SevIcon = sev.icon;
              return (
                <tr key={rule.id} className="border-b border-border/50 hover:bg-muted/20">
                  <td className="p-4 font-medium">{rule.name}</td>
                  <td className="p-4">
                    <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-muted/50">
                      <Users className="size-3" />{rule.target}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1">
                      {rule.channels.map((c) => (
                        <span key={c} className="text-xs px-1.5 py-0.5 rounded bg-muted/30 flex items-center gap-0.5">
                          {channelIcon[c]}{c}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={cn('inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full', sev.color)}>
                      <SevIcon className="size-3" />{sev.label}
                    </span>
                  </td>
                  <td className="p-4 text-xs text-muted-foreground">{rule.lastTriggered}</td>
                  <td className="p-4 text-center font-mono text-xs">{rule.triggerCount}</td>
                  <td className="p-4 text-center">
                    {rule.enabled ? (
                      <Bell className="size-4 text-success mx-auto" />
                    ) : (
                      <BellOff className="size-4 text-muted-foreground mx-auto" />
                    )}
                  </td>
                  <td className="p-4 text-center">
                    <button className="p-1 rounded hover:bg-muted"><Settings2 className="size-4 text-muted-foreground" /></button>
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
