import { useState } from 'react';
import { cn } from '@/lib/utils';
import { AlertTriangle, AlertCircle, Info, TrendingUp, TrendingDown, Filter, Download, Eye, CheckCircle2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter, ZAxis, Cell } from 'recharts';

const anomalyData = Array.from({ length: 60 }, (_, i) => ({
  day: i + 1,
  value: 1000 + Math.sin(i / 5) * 200 + Math.random() * 100 + (i > 30 && i < 35 ? 600 : 0) + (i > 50 ? 450 : 0),
  upper: 1000 + Math.sin(i / 5) * 200 + 250,
  lower: 1000 + Math.sin(i / 5) * 200 - 250,
  isAnomaly: (i > 30 && i < 35) || i > 50,
}));

const anomalies = [
  { id: 'AN-001', metric: '转化率', severity: 'critical' as const, value: '-42%', detectedAt: '2026-05-18 14:30', rootCause: '落地页加载超时 >5s', status: 'acknowledged' },
  { id: 'AN-002', metric: 'CTR', severity: 'high' as const, value: '+78%', detectedAt: '2026-05-17 09:15', rootCause: '疑似点击欺诈，IP 集中', status: 'investigating' },
  { id: 'AN-003', metric: 'CPM', severity: 'medium' as const, value: '+35%', detectedAt: '2026-05-16 20:00', rootCause: '竞品集中出价抬高成本', status: 'resolved' },
  { id: 'AN-004', metric: '曝光量', severity: 'low' as const, value: '-15%', detectedAt: '2026-05-15 06:00', rootCause: '周末正常波动', status: 'resolved' },
];

const severityConfig = {
  critical: { color: 'text-destructive bg-destructive/10 border-destructive/20', icon: AlertTriangle },
  high: { color: 'text-orange-500 bg-orange-50 border-orange-200', icon: AlertTriangle },
  medium: { color: 'text-warning bg-warning/10 border-warning/20', icon: AlertCircle },
  low: { color: 'text-blue-500 bg-blue-50 border-blue-200', icon: Info },
};

export function AnomaliesPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">异常检测</h1>
          <p className="text-sm text-muted-foreground mt-1">自动识别投放数据异常，归因分析，告警确认</p>
        </div>
        <div className="flex items-center gap-2">
          <select className="text-sm border border-border rounded-lg px-3 py-2 bg-card">
            <option>最近 60 天</option>
            <option>最近 30 天</option>
            <option>最近 7 天</option>
          </select>
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <Download className="size-4" /> 导出
          </button>
        </div>
      </div>

      {/* Anomaly chart */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-4">时序异常检测 (转化数)</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={anomalyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
              <Line type="monotone" dataKey="upper" stroke="#D4D4D4" strokeWidth={1} dot={false} name="上界" strokeDasharray="3 3" />
              <Line type="monotone" dataKey="lower" stroke="#D4D4D4" strokeWidth={1} dot={false} name="下界" strokeDasharray="3 3" />
              <Line type="monotone" dataKey="value" stroke="#2563EB" strokeWidth={2} dot={(props: { payload: { isAnomaly: boolean } }) => props.payload.isAnomaly}
                name="实际值" />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-1"><div className="size-2 rounded-full bg-destructive" />异常点</div>
          <div className="flex items-center gap-1"><div className="size-2 rounded-full bg-[#D4D4D4]" />置信区间</div>
        </div>
      </div>

      {/* Anomaly list */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-4 font-medium">ID</th>
              <th className="text-left p-4 font-medium">指标</th>
              <th className="text-left p-4 font-medium">严重程度</th>
              <th className="text-right p-4 font-medium">偏离值</th>
              <th className="text-left p-4 font-medium">检测时间</th>
              <th className="text-left p-4 font-medium">根因分析</th>
              <th className="text-center p-4 font-medium">状态</th>
            </tr>
          </thead>
          <tbody>
            {anomalies.map((a) => {
              const sev = severityConfig[a.severity];
              const SevIcon = sev.icon;
              return (
                <tr key={a.id} className={cn('border-b border-border/50 hover:bg-muted/20', a.severity === 'critical' && 'bg-destructive/5')}>
                  <td className="p-4 font-mono text-xs">{a.id}</td>
                  <td className="p-4 font-medium">{a.metric}</td>
                  <td className="p-4">
                    <span className={cn('inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border', sev.color)}>
                      <SevIcon className="size-3" />
                      {a.severity === 'critical' ? '严重' : a.severity === 'high' ? '高危' : a.severity === 'medium' ? '中危' : '低危'}
                    </span>
                  </td>
                  <td className={cn('p-4 text-right font-mono font-medium', a.value.startsWith('+') ? 'text-destructive' : 'text-success')}>
                    {a.value}
                  </td>
                  <td className="p-4 text-xs text-muted-foreground">{a.detectedAt}</td>
                  <td className="p-4 text-xs">{a.rootCause}</td>
                  <td className="p-4 text-center">
                    <span className={cn('text-xs px-2 py-0.5 rounded-full',
                      a.status === 'acknowledged' ? 'bg-blue-50 text-blue-600' :
                      a.status === 'investigating' ? 'bg-orange-50 text-orange-600' : 'bg-success/10 text-success',
                    )}>
                      {a.status === 'acknowledged' ? '已确认' : a.status === 'investigating' ? '调查中' : '已解决'}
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
