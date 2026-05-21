import { useState } from 'react';
import { mockExportJobs } from '@/mocks/data';
import { cn } from '@/lib/utils';
import {
  FileText, Download, Clock, CheckCircle2, AlertCircle, Loader2,
  Plus, Search, Filter, Copy, Eye, BarChart3, PieChart, TrendingUp,
  FileSpreadsheet, FileImage, Grid3X3,
} from 'lucide-react';

const TEMPLATES = [
  { id: 'tpl-1', name: '投放效果周报', type: 'weekly', icon: BarChart3, lastUsed: '2026-05-20' },
  { id: 'tpl-2', name: '归因路径分析报告', type: 'attribution', icon: TrendingUp, lastUsed: '2026-05-19' },
  { id: 'tpl-3', name: '竞品对标季度报告', type: 'competitive', icon: PieChart, lastUsed: '2026-05-18' },
  { id: 'tpl-4', name: '点位投放效果对比', type: 'placement', icon: Grid3X3, lastUsed: '2026-05-17' },
  { id: 'tpl-5', name: '月度预算执行报告', type: 'budget', icon: FileText, lastUsed: '2026-05-15' },
  { id: 'tpl-6', name: '品牌健康度追踪', type: 'brand', icon: TrendingUp, lastUsed: '2026-05-14' },
];

const exportStatusConfig: Record<string, { icon: React.ElementType; color: string }> = {
  completed: { icon: CheckCircle2, color: 'text-success' },
  processing: { icon: Loader2, color: 'text-primary animate-spin' },
  queued: { icon: Clock, color: 'text-muted-foreground' },
  failed: { icon: AlertCircle, color: 'text-destructive' },
};

export function ReportsPage() {
  const [search, setSearch] = useState('');

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">报表中心</h1>
          <p className="text-sm text-muted-foreground mt-1">标准报表、自定义报表编辑器、仪表盘组件库、导出管理</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">
            <Plus className="size-4" /> 创建报表
          </button>
        </div>
      </div>

      {/* Sub-nav: tabs */}
      <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-lg w-fit">
        {['模板库', '自定义报表', '仪表盘组件', '分析管线'].map((tab, i) => (
          <button
            key={tab}
            className={cn(
              'px-4 py-1.5 rounded-md text-sm font-medium transition-colors',
              i === 0 ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            type="search" placeholder="搜索报表模板..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-lg border border-border bg-card text-sm"
          />
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
          <Filter className="size-4" /> 筛选
        </button>
      </div>

      {/* Template Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TEMPLATES.map((tpl) => {
          const Icon = tpl.icon;
          return (
            <div key={tpl.id} className="bg-card border border-border rounded-xl p-5 hover:shadow-sm hover:border-primary/30 transition-all cursor-pointer group">
              <div className="flex items-start justify-between mb-3">
                <div className="size-10 rounded-lg bg-primary/5 flex items-center justify-center">
                  <Icon className="size-5 text-primary" />
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="p-1 rounded hover:bg-muted"><Eye className="size-4 text-muted-foreground" /></button>
                  <button className="p-1 rounded hover:bg-muted"><Copy className="size-4 text-muted-foreground" /></button>
                </div>
              </div>
              <h3 className="text-sm font-semibold mb-1">{tpl.name}</h3>
              <p className="text-xs text-muted-foreground">上次使用: {tpl.lastUsed}</p>
              <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border">
                <button className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 text-xs bg-primary text-primary-foreground rounded-md">
                  <Download className="size-3" /> 生成
                </button>
                <button className="px-3 py-1.5 text-xs border border-border rounded-md hover:bg-muted">编辑</button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Export Jobs */}
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold">导出任务</h3>
          <button className="text-xs text-primary hover:underline">查看全部</button>
        </div>
        <div className="space-y-2">
          {mockExportJobs.map((job) => {
            const config = exportStatusConfig[job.status] || exportStatusConfig.queued;
            const StatusIcon = config.icon;
            return (
              <div key={job.jobId} className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/30">
                <div className="flex items-center gap-3">
                  <StatusIcon className={cn('size-4', config.color, job.status === 'processing' && 'animate-spin')} />
                  <div>
                    <p className="text-sm font-medium">
                      {job.format.toUpperCase()} 导出 · {job.jobId}
                    </p>
                    <p className="text-xs text-muted-foreground">{job.createdAt}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {job.status === 'processing' && (
                    <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${job.progress}%` }} />
                    </div>
                  )}
                  {job.status === 'completed' && job.downloadUrl && (
                    <button className="flex items-center gap-1 px-3 py-1.5 text-xs bg-success/10 text-success rounded-md hover:bg-success/20">
                      <Download className="size-3" /> 下载
                    </button>
                  )}
                  {job.status === 'failed' && (
                    <button className="text-xs text-destructive hover:underline">重试</button>
                  )}
                  <span className="text-xs text-muted-foreground">
                    {job.status === 'completed' ? '完成' : job.status === 'processing' ? `${job.progress}%` : job.status === 'queued' ? '排队中' : '失败'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
