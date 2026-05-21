import { useState } from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp, Download, Calendar, Info } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart, ReferenceLine } from 'recharts';

const brandLiftData = Array.from({ length: 16 }, (_, i) => ({
  week: `W${i + 1}`,
  awareness: 32 + i * 1.2 + (i > 8 ? 5 + Math.random() * 3 : 0),
  consideration: 18 + i * 0.8 + (i > 8 ? 3 + Math.random() * 2 : 0),
  preference: 12 + i * 0.5 + (i > 8 ? 2 + Math.random() * 1.5 : 0),
}));

const metrics = [
  { id: 'awareness', name: '品牌认知度', baseline: 32, current: 48, lift: '+50%', color: '#2563EB' },
  { id: 'consideration', name: '品牌考虑度', baseline: 18, current: 28, lift: '+56%', color: '#7C3AED' },
  { id: 'preference', name: '品牌偏好度', baseline: 12, current: 19, lift: '+58%', color: '#059669' },
  { id: 'recall', name: '广告回忆率', baseline: 22, current: 35, lift: '+59%', color: '#D97706' },
];

export function BrandLiftPage() {
  const [selectedMetric, setSelectedMetric] = useState('awareness');

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">品牌影响</h1>
          <p className="text-sm text-muted-foreground mt-1">长期品牌健康度追踪，干预前后效果对比</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
          <Download className="size-4" /> 导出
        </button>
      </div>

      {/* Brand lift summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <button
            key={m.id}
            onClick={() => setSelectedMetric(m.id)}
            className={cn('bg-card border rounded-xl p-4 text-left hover:shadow-sm transition-all',
              selectedMetric === m.id ? 'border-primary ring-2 ring-primary/20' : 'border-border',
            )}
          >
            <p className="text-xs text-muted-foreground">{m.name}</p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-xl font-bold">{m.current}%</span>
              <span className="text-xs text-muted-foreground">vs {m.baseline}%</span>
            </div>
            <span className="text-xs font-medium text-success">{m.lift}</span>
          </button>
        ))}
      </div>

      {/* Timeline chart */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-4">品牌指标趋势</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={brandLiftData}>
              <defs>
                <linearGradient id="brandGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="week" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} domain={[0, 60]} tickFormatter={(v) => `${v}%`} />
              <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
              <ReferenceLine x="W9" stroke="#DC2626" strokeDasharray="5 5" label={{ value: '投放开始', position: 'top', fontSize: 10 }} />
              <Area type="monotone" dataKey={selectedMetric} stroke="#2563EB" fill="url(#brandGrad)" strokeWidth={2} name={metrics.find((m) => m.id === selectedMetric)?.name} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pre/Post comparison */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-4">投放前后对比</h3>
        <div className="grid grid-cols-4 gap-4">
          {metrics.map((m) => (
            <div key={m.id} className="text-center p-4 rounded-lg bg-muted/20">
              <p className="text-xs text-muted-foreground mb-2">{m.name}</p>
              <div className="flex items-center justify-center gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">投放前</p>
                  <p className="text-lg font-bold">{m.baseline}%</p>
                </div>
                <TrendingUp className="size-4 text-success" />
                <div>
                  <p className="text-xs text-muted-foreground">投放后</p>
                  <p className="text-lg font-bold text-success">{m.current}%</p>
                </div>
              </div>
              <p className="text-xs font-medium text-success mt-2">{m.lift} 提升</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
