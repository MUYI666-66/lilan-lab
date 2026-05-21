import { useState } from 'react';
import { cn } from '@/lib/utils';
import { FlaskConical, AlertCircle, TrendingUp, Info, Settings2, Download } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Legend } from 'recharts';

const causalData = Array.from({ length: 24 }, (_, i) => ({
  week: `W${i + 1}`,
  actual: 1000 + i * 50 + (i > 12 ? 200 + Math.random() * 100 : Math.random() * 80),
  counterfactual: 1000 + i * 50 + Math.random() * 60,
  intervention: i === 12 ? 1 : 0,
}));

export function CausalPage() {
  const [method, setMethod] = useState('did');

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">因果分析</h1>
          <p className="text-sm text-muted-foreground mt-1">评估广告投放对业务指标的因果效应</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
          <Download className="size-4" /> 导出
        </button>
      </div>

      {/* Method selector */}
      <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-lg w-fit">
        {[
          { id: 'did', label: '双重差分 (DID)' },
          { id: 'synthetic', label: '合成控制' },
          { id: 'rd', label: '断点回归' },
        ].map((m) => (
          <button
            key={m.id}
            onClick={() => setMethod(m.id)}
            className={cn('px-4 py-1.5 rounded-md text-sm font-medium transition-colors',
              method === m.id ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >{m.label}</button>
        ))}
      </div>

      {/* DID chart */}
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold">干预效应可视化 — {method === 'did' ? '双重差分' : method === 'synthetic' ? '合成控制' : '断点回归'}</h3>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-1"><div className="size-2 rounded-full bg-[#2563EB]" />实际值</div>
            <div className="flex items-center gap-1"><div className="size-2 rounded-full bg-[#D97706]" />反事实预测</div>
          </div>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={causalData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="week" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
              <ReferenceLine x="W13" stroke="#DC2626" strokeDasharray="5 5" label={{ value: '干预点', position: 'top', fontSize: 10, fill: '#DC2626' }} />
              <Line type="monotone" dataKey="actual" stroke="#2563EB" strokeWidth={2} dot={false} name="实际值" />
              <Line type="monotone" dataKey="counterfactual" stroke="#D97706" strokeWidth={2} strokeDasharray="5 5" dot={false} name="反事实" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Results panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-3">分析结果</h3>
          <div className="grid grid-cols-3 gap-4 mb-4">
            {[
              { label: '平均处理效应 (ATT)', value: '+12.8%', sub: 'p < 0.01', good: true },
              { label: '95% 置信区间', value: '[+8.2%, +17.4%]', sub: '', good: true },
              { label: 'R² (模型拟合)', value: '0.89', sub: '', good: true },
            ].map((r) => (
              <div key={r.label} className="p-3 rounded-lg bg-muted/30">
                <p className="text-xs text-muted-foreground">{r.label}</p>
                <p className={cn('text-lg font-bold', r.good ? 'text-success' : 'text-destructive')}>{r.value}</p>
                {r.sub && <p className="text-xs text-muted-foreground">{r.sub}</p>}
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            在控制其他变量后，投放干预带来的增量转化约为 12.8%，统计显著 (p &lt; 0.01)。
          </p>
        </div>

        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-3">参数配置</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">观察窗口</span><span>24 周</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">干预前</span><span>12 周</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">干预后</span><span>12 周</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">对照组</span><span>华东未投放区域</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">目标指标</span><span>转化数</span></div>
          </div>
          <div className="mt-4 p-3 rounded-lg bg-primary/5 border border-primary/20 text-xs text-muted-foreground">
            <Info className="size-3 inline mr-1" />
            当因果分析条件不满足时，自动降级为相关性分析并明确标识
          </div>
        </div>
      </div>
    </div>
  );
}
