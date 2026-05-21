import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Gauge, TrendingUp, TrendingDown, CheckCircle2, XCircle, AlertCircle, Clock, Eye } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

const slaMetrics = [
  { id: 1, name: 'API 可用率', target: '99.9%', actual: '99.95%', status: 'ok', trend: '+0.02%' },
  { id: 2, name: '页面加载 (P95)', target: '< 3s', actual: '2.1s', status: 'ok', trend: '-0.3s' },
  { id: 3, name: '数据采集延迟', target: '< 10s', actual: '8.5s', status: 'ok', trend: '+0.5s' },
  { id: 4, name: '报表生成时间', target: '< 30s', actual: '32s', status: 'breach', trend: '+5s' },
  { id: 5, name: '数据同步成功率', target: '> 99%', actual: '97.8%', status: 'breach', trend: '-1.2%' },
  { id: 6, name: '告警响应时间', target: '< 5min', actual: '3.2min', status: 'ok', trend: '-0.5min' },
];

const uptimeTrend = Array.from({ length: 30 }, (_, i) => ({
  day: `05/${i + 1}`,
  uptime: 99.9 + Math.sin(i / 10) * 0.08 + (i > 25 ? -0.05 : 0) + Math.random() * 0.05,
  target: 99.9,
}));

export function SlaPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">SLA 面板</h1>
          <p className="text-sm text-muted-foreground mt-1">服务水平协议指标监控，及时发现并预警 SLA 违反</p>
        </div>
        <select className="text-sm border border-border rounded-lg px-3 py-2 bg-card">
          <option>最近 30 天</option>
          <option>最近 7 天</option>
          <option>本季度</option>
        </select>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'SLA 达标率', value: '83%', sub: '5/6 项达标', color: 'text-warning' },
          { label: '当前违规项', value: '2', sub: '报表生成 / 数据同步', color: 'text-destructive' },
          { label: 'MTTR', value: '45 分钟', sub: '平均恢复时间' },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className={cn('text-2xl font-bold mt-1', s.color)}>{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-4">系统可用性 (30 天趋势)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={uptimeTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} domain={[99.7, 100]} tickFormatter={(v) => `${v.toFixed(2)}%`} />
              <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
              <ReferenceLine y={99.9} stroke="#DC2626" strokeDasharray="5 5" label={{ value: 'SLA 目标 99.9%', position: 'top', fontSize: 10, fill: '#DC2626' }} />
              <Line type="monotone" dataKey="uptime" stroke="#2563EB" strokeWidth={2} dot={false} name="可用率" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {slaMetrics.map((m) => (
          <div key={m.id} className={cn('bg-card border rounded-xl p-4', m.status === 'breach' ? 'border-destructive/30 bg-destructive/5' : 'border-border')}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-sm">{m.name}</h3>
              {m.status === 'ok' ? (
                <CheckCircle2 className="size-5 text-success" />
              ) : (
                <AlertCircle className="size-5 text-destructive" />
              )}
            </div>
            <div className="flex items-baseline gap-3">
              <span className={cn('text-2xl font-bold', m.status === 'breach' ? 'text-destructive' : '')}>{m.actual}</span>
              <span className="text-sm text-muted-foreground">/ {m.target}</span>
              <span className={cn('text-xs font-medium', m.trend.startsWith('+') && m.status === 'breach' ? 'text-destructive' : m.trend.startsWith('+') ? 'text-success' : 'text-success')}>
                {m.trend}
              </span>
            </div>
            <div className="mt-3 w-full bg-muted/50 rounded-full h-2">
              <div className={cn('h-full rounded-full', m.status === 'breach' ? 'bg-destructive' : 'bg-success')} style={{ width: m.status === 'ok' ? '85%' : '92%' }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
