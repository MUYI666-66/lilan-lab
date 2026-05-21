import { useState, useMemo } from 'react';
import { mockCompetitors } from '@/mocks/data';
import { cn } from '@/lib/utils';
import { Swords, TrendingUp, TrendingDown, Minus, Download, Filter, Search } from 'lucide-react';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer,
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip, ZAxis, Cell,
} from 'recharts';

// ========== 雷达图 ==========
function RadarComparison() {
  const data = [
    { metric: '声量份额', 本品牌: 32.5, 竞品A: 28.1, 竞品B: 22.0, 竞品C: 17.4 },
    { metric: '互动率', 本品牌: 4.2, 竞品A: 3.8, 竞品B: 5.1, 竞品C: 2.9 },
    { metric: '情感分', 本品牌: 62, 竞品A: 55, 竞品B: 71, 竞品C: 38 },
    { metric: '曝光份额', 本品牌: 32.5, 竞品A: 28.1, 竞品B: 22.0, 竞品C: 17.4 },
  ];

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <h3 className="text-sm font-semibold mb-4">多指标雷达对比</h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data}>
            <PolarGrid stroke="hsl(var(--border))" />
            <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11 }} />
            <PolarRadiusAxis tick={{ fontSize: 10 }} />
            <Radar name="本品牌" dataKey="本品牌" stroke="#2563EB" fill="#2563EB" fillOpacity={0.2} strokeWidth={2} />
            <Radar name="竞品 A" dataKey="竞品A" stroke="#D97706" fill="#D97706" fillOpacity={0.1} strokeWidth={1.5} />
            <Radar name="竞品 B" dataKey="竞品B" stroke="#059669" fill="#059669" fillOpacity={0.1} strokeWidth={1.5} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ========== 象限散点图 ==========
function QuadrantScatter() {
  const data = mockCompetitors.map((c) => ({
    name: c.brand,
    x: c.metrics.impressionShare,
    y: c.metrics.engagementRate,
    trend: c.trend,
  }));

  const trendColor: Record<string, string> = { up: '#059669', down: '#DC2626', stable: '#6B7280' };

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <h3 className="text-sm font-semibold mb-4">曝光份额 vs 互动率 象限分析</h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis type="number" dataKey="x" name="曝光份额" unit="%" tick={{ fontSize: 11 }} label={{ value: '曝光份额 %', position: 'bottom', fontSize: 11 }} />
            <YAxis type="number" dataKey="y" name="互动率" unit="%" tick={{ fontSize: 11 }} label={{ value: '互动率 %', angle: -90, position: 'left', fontSize: 11 }} />
            <ZAxis range={[120, 120]} />
            <ReTooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ fontSize: 12 }} />
            <Scatter data={data}>
              {data.map((entry) => (
                <Cell key={entry.name} fill={trendColor[entry.trend]} />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ========== 矩阵表格 ==========
function CompetitorTable() {
  const trendIcon = { up: <TrendingUp className="size-3 text-success" />, down: <TrendingDown className="size-3 text-destructive" />, stable: <Minus className="size-3 text-muted-foreground" /> };

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-4 font-medium">品牌</th>
              <th className="text-right p-4 font-medium">曝光份额</th>
              <th className="text-right p-4 font-medium">声量份额</th>
              <th className="text-right p-4 font-medium">互动率</th>
              <th className="text-right p-4 font-medium">情感分</th>
              <th className="text-center p-4 font-medium">趋势</th>
            </tr>
          </thead>
          <tbody>
            {mockCompetitors.map((comp) => (
              <tr key={comp.brand} className={cn('border-b border-border/50 hover:bg-muted/30', comp.brand === '本品牌' && 'bg-primary/5')}>
                <td className="p-4 font-medium">{comp.brand}</td>
                <td className="p-4 text-right font-mono">{comp.metrics.impressionShare}%</td>
                <td className="p-4 text-right font-mono">{comp.metrics.voiceShare}%</td>
                <td className="p-4 text-right font-mono">{comp.metrics.engagementRate}%</td>
                <td className="p-4 text-right font-mono">{comp.metrics.sentimentScore.toFixed(2)}</td>
                <td className="p-4 text-center">{trendIcon[comp.trend]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CompetitorsPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">竞品对标</h1>
          <p className="text-sm text-muted-foreground mt-1">多指标对比矩阵、雷达图、象限分析、趋势追踪</p>
        </div>
        <div className="flex items-center gap-2">
          <select className="text-sm border border-border rounded-lg px-3 py-2 bg-card">
            <option>夏季新品上市整合投放</option>
            <option>618电商大促投放</option>
          </select>
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <Download className="size-4" /> 导出
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RadarComparison />
        <QuadrantScatter />
      </div>

      <CompetitorTable />
    </div>
  );
}
