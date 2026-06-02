import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockKpiCards } from '@/mocks/data';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Filter, Download, Calendar } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const correlatedData = Array.from({ length: 20 }, (_, i) => ({
  day: `D${i + 1}`,
  spend: 80000 + Math.random() * 60000,
  impressions: 3_000_000 + Math.random() * 2_000_000,
  conversions: 800 + Math.random() * 600,
  ctr: 1.5 + Math.random() * 2.5,
}));

export function KpiPage() {
  const navigate = useNavigate();
  const [selectedKpi, setSelectedKpi] = useState('conversions');

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">KPI 关联分析</h1>
          <p className="text-sm text-muted-foreground mt-1">业务指标与广告投放指标的关联关系可视化</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/monitor/schedule')} className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <Calendar className="size-4" /> 查看投放排期
          </button>
          <select className="text-sm border border-border rounded-lg px-3 py-2 bg-card">
            <option>夏季新品上市整合投放</option>
            <option>618电商大促投放</option>
          </select>
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <Download className="size-4" /> 导出
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {mockKpiCards.slice(0, 4).map((card) => (
          <button
            key={card.id}
            onClick={() => setSelectedKpi(card.id)}
            className={cn('bg-card border rounded-xl p-4 text-left hover:shadow-sm transition-all',
              selectedKpi === card.id ? 'border-primary ring-2 ring-primary/20' : 'border-border',
            )}
          >
            <p className="text-xs text-muted-foreground">{card.label}</p>
            <p className="text-xl font-bold mt-1">
              {card.format === 'currency' ? '¥' : ''}{card.format === 'percentage' ? `${(card.value * 100).toFixed(1)}%` : card.value.toLocaleString()}
            </p>
            <span className={cn('text-xs font-medium', card.changeType === 'increase' ? 'text-success' : 'text-destructive')}>
              {card.changeType === 'increase' ? '+' : ''}{card.change}%
            </span>
          </button>
        ))}
      </div>

      {/* Correlation chart */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-4">投放花费 vs {selectedKpi === 'conversions' ? '转化数' : selectedKpi}</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={correlatedData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="left" tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="spend" stroke="#2563EB" strokeWidth={2} name="投放花费" dot={false} />
              <Line yAxisId="right" type="monotone" dataKey={selectedKpi} stroke="#059669" strokeWidth={2} name={selectedKpi} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Correlation matrix */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-4">指标相关性矩阵</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="p-3 text-left text-xs font-medium text-muted-foreground">指标</th>
                {['花费', '曝光', '点击', '转化'].map((h) => (
                  <th key={h} className="p-3 text-center text-xs font-medium text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { name: '花费', values: [1.00, 0.82, 0.71, 0.68] },
                { name: '曝光', values: [0.82, 1.00, 0.65, 0.55] },
                { name: '点击', values: [0.71, 0.65, 1.00, 0.89] },
                { name: '转化', values: [0.68, 0.55, 0.89, 1.00] },
              ].map((row) => (
                <tr key={row.name} className="border-t border-border/50">
                  <td className="p-3 font-medium">{row.name}</td>
                  {row.values.map((v, i) => (
                    <td key={i} className="p-3 text-center">
                      <span className={cn('px-2 py-1 rounded text-xs font-mono',
                        v >= 0.8 ? 'bg-success/10 text-success' : v >= 0.6 ? 'bg-warning/10 text-warning' : 'bg-muted text-muted-foreground',
                      )}>{v.toFixed(2)}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
