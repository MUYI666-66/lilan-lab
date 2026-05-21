import { useState } from 'react';
import { mockTimeSeriesData } from '@/mocks/data';
import { cn } from '@/lib/utils';
import { Eye, Download, Filter, Calendar, BarChart3, TrendingUp, PieChart as PieChartIcon } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, Legend, ComposedChart,
} from 'recharts';

export function ExposurePage() {
  const [dimension, setDimension] = useState<'time' | 'channel' | 'region'>('time');
  const [timeRange, setTimeRange] = useState('30天');

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">曝光分析</h1>
          <p className="text-sm text-muted-foreground mt-1">多维曝光分析：时段/地域/人群/渠道维度切换，图表联动</p>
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

      {/* Dimension tabs */}
      <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-lg w-fit">
        {[
          { key: 'time', label: '时序趋势', icon: TrendingUp },
          { key: 'channel', label: '渠道分布', icon: BarChart3 },
          { key: 'region', label: '地域分布', icon: PieChartIcon },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setDimension(tab.key as typeof dimension)}
              className={cn(
                'flex items-center gap-1.5 px-4 py-1.5 rounded-md text-sm font-medium transition-colors',
                dimension === tab.key ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <Icon className="size-3.5" /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Time range selector for time dimension */}
      {dimension === 'time' && (
        <div className="flex items-center gap-2">
          {['7天', '14天', '30天'].map((d) => (
            <button
              key={d}
              onClick={() => setTimeRange(d)}
              className={cn('px-3 py-1.5 text-xs rounded-md border transition-colors', timeRange === d ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:bg-muted')}
            >{d}</button>
          ))}
        </div>
      )}

      {/* KPI summary cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '总曝光', value: '125.4M', change: '+12.5%', up: true },
          { label: '可视曝光', value: '80.1M', change: '+15.2%', up: true },
          { label: '可视率', value: '63.8%', change: '+2.1%', up: true },
          { label: '平均 CPM', value: '¥28.5', change: '-5.3%', up: false },
        ].map((stat) => (
          <div key={stat.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{stat.label}</p>
            <p className="text-xl font-bold mt-1">{stat.value}</p>
            <span className={cn('text-xs font-medium', stat.up ? 'text-success' : 'text-destructive')}>
              {stat.change}
            </span>
          </div>
        ))}
      </div>

      {/* Main chart */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-4">
          {dimension === 'time' ? '曝光与可视曝光趋势' : dimension === 'channel' ? '渠道曝光分布' : '地域曝光分布'}
        </h3>
        <div className="h-80">
          {dimension === 'time' && (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={mockTimeSeriesData.exposure}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => v.slice(5)} />
                <YAxis yAxisId="left" tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1_000_000).toFixed(0)}M`} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1_000).toFixed(0)}K`} />
                <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                <Legend />
                <Bar yAxisId="left" dataKey="impressions" name="曝光量" fill="#2563EB" fillOpacity={0.6} radius={[4, 4, 0, 0]} />
                <Line yAxisId="left" type="monotone" dataKey="viewableImpressions" name="可视曝光" stroke="#059669" strokeWidth={2} dot={false} />
                <Line yAxisId="right" type="monotone" dataKey="conversions" name="转化" stroke="#D97706" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          )}

          {dimension === 'channel' && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockTimeSeriesData.channel} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1_000_000).toFixed(0)}M`} />
                <YAxis type="category" dataKey="channel" tick={{ fontSize: 11 }} width={80} />
                <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="impressions" name="曝光量" fill="#2563EB" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}

          {dimension === 'region' && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockTimeSeriesData.region}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="region" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1_000_000).toFixed(0)}M`} />
                <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="impressions" name="曝光量" fill="#7C3AED" radius={[4, 4, 0, 0]} />
                <Bar dataKey="conversions" name="转化数" fill="#D97706" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Data freshness */}
      <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-muted/30 border border-border text-xs text-muted-foreground">
        <div className="size-2 rounded-full bg-success" />
        数据更新于 2026-05-21 10:30 · 下次刷新 11:00
      </div>
    </div>
  );
}
