import { useState } from 'react';
import { mockAttributionPaths } from '@/mocks/data';
import { cn } from '@/lib/utils';
import {
  Link2, Filter, Download, AlertCircle, ChevronRight, Info,
  ArrowRight, Settings2,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';

// ========== 归因模型配置 ==========
const MODELS = [
  { id: 'data_driven', name: '数据驱动 (GA4)', available: true, description: '基于账户数据的统计模型，当前推荐' },
  { id: 'last_click', name: '末次点击', available: true, description: '100% 归因给最后一个触点' },
  { id: 'position_based', name: '位置基础', available: false, description: 'GA4 已不再提供' },
  { id: 'linear', name: '线性', available: false, description: 'GA4 已不再提供' },
  { id: 'time_decay', name: '时间衰减', available: false, description: 'GA4 已不再提供' },
  { id: 'first_click', name: '首次点击', available: false, description: 'GA4 已不再提供' },
];

// ========== 简易桑基路径图 (使用CSS) ==========
function AttributionPathViz({ path }: { path: typeof mockAttributionPaths[0] }) {
  const channelColors: Record<string, string> = {
    'Paid Search': '#2563EB',
    'Meta Feed': '#7C3AED',
    'Video': '#D97706',
    'Direct': '#059669',
    'Display': '#DC2626',
    'Social': '#7C3AED',
    'Email': '#2563EB',
    'Search': '#059669',
  };

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <h3 className="text-sm font-semibold mb-1">归因路径可视化</h3>
      <p className="text-xs text-muted-foreground mb-4">
        模型: {path.sourceModel === 'ga4_data_driven' ? 'GA4 数据驱动' : path.sourceModel} · 回看窗口 {path.lookbackWindowDays} 天
      </p>

      {/* Path flow */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto py-2">
        {path.touchpoints.sort((a, b) => a.step - b.step).map((tp, idx) => (
          <div key={idx} className="flex items-center gap-2 shrink-0">
            <div className="flex flex-col items-center">
              <div
                className="w-24 h-20 rounded-xl flex flex-col items-center justify-center text-white font-medium text-sm shadow-sm"
                style={{ backgroundColor: channelColors[tp.channel] || '#6B7280' }}
              >
                <span className="text-xs opacity-80">触点 {tp.step}</span>
                <span>{tp.channel}</span>
              </div>
              <div className="mt-2 text-xs font-semibold" style={{ color: channelColors[tp.channel] || '#6B7280' }}>
                {(tp.credit * 100).toFixed(0)}% 贡献
              </div>
            </div>
            {idx < path.touchpoints.length - 1 && (
              <ArrowRight className="size-5 text-muted-foreground shrink-0" />
            )}
          </div>
        ))}
        <div className="flex flex-col items-center shrink-0 ml-2">
          <div className="w-20 h-20 rounded-xl bg-success/20 border-2 border-dashed border-success flex flex-col items-center justify-center">
            <span className="text-success font-bold text-lg">{path.conversionType === 'purchase' ? '¥' : ''}{path.conversionValue || '✓'}</span>
            <span className="text-xs text-success font-medium">转化</span>
          </div>
        </div>
      </div>

      {/* Credit distribution bar chart */}
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={path.touchpoints} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} domain={[0, 1]} />
            <YAxis type="category" dataKey="channel" tick={{ fontSize: 11 }} width={70} />
            <Tooltip formatter={(value: number) => `${(value * 100).toFixed(1)}%`} />
            <Bar dataKey="credit" radius={[0, 4, 4, 0]} barSize={20}>
              {path.touchpoints.map((tp) => (
                <Cell key={tp.channel} fill={channelColors[tp.channel] || '#6B7280'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ========== 主页面 ==========
export function AttributionPage() {
  const [selectedModel, setSelectedModel] = useState('data_driven');
  const [lookbackDays, setLookbackDays] = useState(30);
  const currentPath = mockAttributionPaths[0];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">归因分析</h1>
          <p className="text-sm text-muted-foreground mt-1">多触点归因路径可视化、模型切换、贡献度分析</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <Download className="size-4" /> 导出
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Model selector */}
        <div className="bg-card border border-border rounded-xl p-4 lg:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <Settings2 className="size-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold">归因模型选择</h3>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
            {MODELS.map((model) => (
              <button
                key={model.id}
                disabled={!model.available}
                onClick={() => setSelectedModel(model.id)}
                className={cn(
                  'p-2.5 rounded-lg border text-left transition-all',
                  model.available
                    ? selectedModel === model.id
                      ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
                      : 'border-border hover:bg-muted cursor-pointer'
                    : 'border-border/50 bg-muted/30 opacity-50 cursor-not-allowed',
                )}
              >
                <p className="text-sm font-medium">{model.name}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {model.available ? model.description : '已退役'}
                </p>
              </button>
            ))}
          </div>
          {!MODELS.find((m) => m.id === selectedModel)?.available && (
            <div className="mt-3 p-2 rounded bg-warning/10 border border-warning/20 text-xs text-warning flex items-center gap-2">
              <AlertCircle className="size-3" /> 该模型已不再提供，UI 不会暴露此选项
            </div>
          )}
        </div>

        {/* Lookback & summary */}
        <div className="bg-card border border-border rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-3">回看窗口</h3>
          <div className="space-y-1 mb-4">
            {[7, 14, 30, 60, 90].map((days) => (
              <button
                key={days}
                onClick={() => setLookbackDays(days)}
                className={cn(
                  'w-full text-left px-3 py-2 rounded-md text-sm transition-colors',
                  lookbackDays === days ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-muted text-muted-foreground',
                )}
              >
                {days} 天
              </button>
            ))}
          </div>

          <div className="p-3 rounded-lg bg-success/5 border border-success/20">
            <p className="text-xs text-muted-foreground">当前路径转化价值</p>
            <p className="text-lg font-bold text-success">
              {currentPath.conversionType === 'purchase' ? `¥${currentPath.conversionValue.toLocaleString()}` : currentPath.conversionValue || '注册'}
            </p>
          </div>
        </div>
      </div>

      {/* Path visualization */}
      <AttributionPathViz path={currentPath} />

      {/* Data freshness warning */}
      {currentPath.partialData && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-warning/5 border border-warning/20 text-sm">
          <AlertCircle className="size-4 text-warning" />
          <span>部分数据不可用 — 已展示可用部分 (partialData=true)</span>
        </div>
      )}
    </div>
  );
}
