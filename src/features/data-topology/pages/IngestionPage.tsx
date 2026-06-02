import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Database, RefreshCw, CheckCircle2, XCircle, Clock, AlertCircle, Play, Pause, BarChart3, Activity, ArrowUpDown } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { mockDataTopology } from '@/mocks/data';

const statusConfig: Record<string, { color: string; icon: typeof Play; label: string }> = {
  running: { color: 'text-success bg-success/10', icon: Play, label: '运行中' },
  paused: { color: 'text-warning bg-warning/10', icon: Pause, label: '已暂停' },
  failed: { color: 'text-destructive bg-destructive/10', icon: XCircle, label: '失败' },
  degraded: { color: 'text-warning bg-warning/10', icon: AlertCircle, label: '降级' },
};

export function IngestionPage() {
  const [selectedPipeline, setSelectedPipeline] = useState<string | null>(null);

  const kpis = [
    { label: '活跃管道', value: mockDataTopology.pipelines.filter(p => p.status === 'running').length, sub: `共 ${mockDataTopology.pipelines.length} 条`, icon: Activity },
    { label: '今日采集量', value: '165M', sub: '记录', icon: Database },
    { label: '平均吞吐', value: '11.8K/s', sub: '较昨日 +5.2%', icon: BarChart3 },
    { label: '总成功率', value: '99.2%', sub: '较上周 +0.5%', icon: CheckCircle2 },
  ];

  const chartData = mockDataTopology.ingestion;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">采集状态</h1>
          <p className="text-sm text-muted-foreground mt-1">数据采集任务调度、执行状态与采集质量监控</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <RefreshCw className="size-4" /> 全部触发
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {kpis.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="bg-card border border-border rounded-xl p-4 hover:shadow-sm transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <Icon className="size-4 text-muted-foreground" />
              </div>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-4">24小时采集量趋势</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => `${(v / 10000).toFixed(0)}万`} />
            <Tooltip formatter={(value: number, name: string) => [value.toLocaleString(), name === 'success' ? '成功' : name === 'failed' ? '失败' : '延迟']} />
            <Legend formatter={(v: string) => v === 'success' ? '成功' : v === 'failed' ? '失败' : '延迟'} />
            <Bar dataKey="success" fill="#22c55e" radius={[2, 2, 0, 0]} />
            <Bar dataKey="failed" fill="#ef4444" radius={[2, 2, 0, 0]} />
            <Bar dataKey="delayed" fill="#f59e0b" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-4 font-medium">管道名称</th>
              <th className="text-left p-4 font-medium">数据源</th>
              <th className="text-left p-4 font-medium">状态</th>
              <th className="text-right p-4 font-medium">吞吐量</th>
              <th className="text-right p-4 font-medium">延迟</th>
              <th className="text-right p-4 font-medium">近1小时采集</th>
            </tr>
          </thead>
          <tbody>
            {mockDataTopology.pipelines.map((p) => {
              const st = statusConfig[p.status] || statusConfig.running;
              const StatusIcon = st.icon;
              return (
                <tr
                  key={p.id}
                  className={cn('border-b border-border/50 hover:bg-muted/20 cursor-pointer', selectedPipeline === p.id && 'bg-primary/5')}
                  onClick={() => setSelectedPipeline(p.id === selectedPipeline ? null : p.id)}
                >
                  <td className="p-4 font-medium">{p.name}</td>
                  <td className="p-4 text-xs text-muted-foreground max-w-[200px] truncate">{p.source}</td>
                  <td className="p-4">
                    <span className={cn('inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full', st.color)}>
                      <StatusIcon className="size-3" />{st.label}
                    </span>
                  </td>
                  <td className="p-4 text-right font-mono text-xs">{p.throughput}</td>
                  <td className="p-4 text-right font-mono text-xs">{p.latency}</td>
                  <td className="p-4 text-right font-mono text-xs">{p.lastHourRecords.toLocaleString()}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
