import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Grid3X3, BarChart3, PieChart, TrendingUp, Eye, Copy, Download, Star } from 'lucide-react';

const components = [
  { id: 'c-1', name: 'KPI 概览卡片组', type: 'kpi', icon: TrendingUp, usage: 18, rating: 4.8 },
  { id: 'c-2', name: '时序折线图', type: 'line', icon: TrendingUp, usage: 24, rating: 4.9 },
  { id: 'c-3', name: '渠道堆叠柱图', type: 'bar', icon: BarChart3, usage: 12, rating: 4.6 },
  { id: 'c-4', name: '地域环形图', type: 'pie', icon: PieChart, usage: 9, rating: 4.5 },
  { id: 'c-5', name: '竞品雷达图', type: 'radar', icon: Grid3X3, usage: 7, rating: 4.7 },
  { id: 'c-6', name: '数据筛选器组', type: 'filter', icon: Grid3X3, usage: 22, rating: 4.8 },
  { id: 'c-7', name: '预警通知卡片', type: 'alert', icon: TrendingUp, usage: 6, rating: 4.3 },
  { id: 'c-8', name: '导出任务进度条', type: 'export', icon: Download, usage: 5, rating: 4.4 },
];

export function DashboardLibraryPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">仪表盘组件库</h1>
          <p className="text-sm text-muted-foreground mt-1">统一规格的可复用仪表盘组件，支持拖拽组装</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
          <Download className="size-4" /> 导出配置
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {components.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.id} className="bg-card border border-border rounded-xl p-5 hover:shadow-sm hover:border-primary/30 transition-all group">
              <div className="flex items-start justify-between mb-3">
                <div className="size-10 rounded-lg bg-primary/5 flex items-center justify-center">
                  <Icon className="size-5 text-primary" />
                </div>
                <button className="p-1.5 rounded hover:bg-muted opacity-0 group-hover:opacity-100 transition-opacity">
                  <Star className="size-4 text-warning" />
                </button>
              </div>
              <h3 className="text-sm font-semibold mb-1">{c.name}</h3>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                <span className="px-1.5 py-0.5 rounded bg-muted">{c.type}</span>
                <span>已使用 {c.usage} 次</span>
              </div>
              <div className="flex items-center gap-2 pt-3 border-t border-border">
                <button className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs border border-border rounded-md hover:bg-muted">
                  <Copy className="size-3" /> 复制
                </button>
                <button className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs bg-primary text-primary-foreground rounded-md">
                  <Eye className="size-3" /> 预览
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
