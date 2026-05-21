import { useState, useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useAppStore } from '@/stores/appStore';
import { mockKpiCards, mockAlerts, mockCampaigns, mockTimeSeriesData } from '@/mocks/data';
import { cn } from '@/lib/utils';
import {
  TrendingUp, TrendingDown, AlertTriangle, AlertCircle,
  Info, Eye, ChevronRight, Download, Calendar, Filter,
  ArrowUpRight, ArrowDownRight, MoreHorizontal, RefreshCw,
  BarChart3, PieChart, Target, Activity,
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, AreaChart, Area, PieChart as RePieChart,
  Pie, Cell, Legend,
} from 'recharts';

// ========== 工具函数 ==========
function formatValue(value: number, format: string): string {
  switch (format) {
    case 'currency': return `¥${value.toLocaleString()}`;
    case 'percentage': return `${(value * 100).toFixed(1)}%`;
    case 'ratio': return value.toFixed(2);
    default:
      if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
      if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
      return value.toLocaleString();
  }
}

// ========== KPI 卡片 ==========
function KpiCard({ card }: { card: typeof mockKpiCards[0] }) {
  const isPositive = card.changeType === 'increase';
  const ChangeIcon = isPositive ? TrendingUp : TrendingDown;

  return (
    <div className="bg-card border border-border rounded-xl p-5 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <span className="text-sm text-muted-foreground font-medium">{card.label}</span>
        <ChangeIcon className={cn(
          'size-4',
          card.changeType === 'increase' ? 'text-success' : card.changeType === 'decrease' ? 'text-destructive' : 'text-muted-foreground'
        )} />
      </div>
      <div className="flex items-baseline gap-2 mb-1">
        <span className="text-2xl font-bold tracking-tight">{formatValue(card.value, card.format)}</span>
        <span className={cn(
          'text-xs font-medium flex items-center gap-0.5',
          card.changeType === 'increase' ? 'text-success' : 'text-destructive'
        )}>
          {card.changeType === 'increase' ? '+' : ''}{card.change}%
        </span>
      </div>
      {/* Mini sparkline */}
      <div className="h-8 mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={card.trend.map((v, i) => ({ v }))}>
            <defs>
              <linearGradient id={`grad-${card.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isPositive ? '#059669' : '#DC2626'} stopOpacity={0.15} />
                <stop offset="100%" stopColor={isPositive ? '#059669' : '#DC2626'} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="v" stroke={isPositive ? '#059669' : '#DC2626'} fill={`url(#grad-${card.id})`} strokeWidth={2} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ========== 时序折线图 ==========
function ExposureChart() {
  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold">投放效率趋势</h3>
        <div className="flex items-center gap-2">
          {['7天', '14天', '30天'].map((d) => (
            <button key={d} className={cn('px-3 py-1 text-xs rounded-md border border-border hover:bg-muted transition-colors', d === '30天' && 'bg-primary text-primary-foreground border-primary')}>{d}</button>
          ))}
        </div>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={mockTimeSeriesData.exposure}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => v.slice(5)} stroke="hsl(var(--muted-foreground))" />
            <YAxis yAxisId="left" tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1_000_000).toFixed(0)}M`} stroke="hsl(var(--muted-foreground))" />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1_000).toFixed(0)}K`} stroke="hsl(var(--muted-foreground))" />
            <Tooltip
              contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', fontSize: '12px' }}
              formatter={(value: number, name: string) => [
                name === 'impressions' ? `${(value / 1_000_000).toFixed(1)}M` : `${(value / 1_000).toFixed(1)}K`,
                name === 'impressions' ? '曝光' : '转化'
              ]}
            />
            <Line yAxisId="left" type="monotone" dataKey="impressions" stroke="#2563EB" strokeWidth={2} dot={false} />
            <Line yAxisId="right" type="monotone" dataKey="conversions" stroke="#059669" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ========== 渠道柱状图 ==========
function ChannelChart() {
  const COLORS = ['#2563EB', '#7C3AED', '#059669', '#D97706', '#DC2626'];
  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <h3 className="text-sm font-semibold mb-4">渠道投放分布</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={mockTimeSeriesData.channel} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1_000_000).toFixed(0)}M`} />
            <YAxis type="category" dataKey="channel" tick={{ fontSize: 11 }} width={80} />
            <Tooltip
              contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', fontSize: '12px' }}
              formatter={(value: number) => `${(value / 1_000_000).toFixed(1)}M`}
            />
            <Bar dataKey="impressions" radius={[0, 4, 4, 0]}>
              {mockTimeSeriesData.channel.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ========== 地域饼图 ==========
function RegionChart() {
  const COLORS = ['#2563EB', '#7C3AED', '#059669', '#D97706', '#DC2626'];
  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <h3 className="text-sm font-semibold mb-4">地域分布</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <RePieChart>
            <Pie
              data={mockTimeSeriesData.region}
              cx="50%" cy="50%"
              innerRadius={50} outerRadius={90}
              dataKey="impressions"
              nameKey="region"
              paddingAngle={2}
            >
              {mockTimeSeriesData.region.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value: number) => `${(value / 1_000_000).toFixed(1)}M`} />
            <Legend />
          </RePieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ========== 预警面板 ==========
function AlertPanel() {
  const severityConfig = {
    critical: { color: 'text-destructive', bg: 'bg-destructive/10', icon: AlertTriangle },
    high: { color: 'text-orange-500', bg: 'bg-orange-50', icon: AlertTriangle },
    medium: { color: 'text-warning', bg: 'bg-warning/10', icon: AlertCircle },
    low: { color: 'text-blue-500', bg: 'bg-blue-50', icon: Info },
  };

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <AlertTriangle className="size-4 text-destructive" />
          实时预警
        </h3>
        <button className="text-xs text-primary hover:underline">查看全部</button>
      </div>
      <div className="space-y-3">
        {mockAlerts.map((alert) => {
          const config = severityConfig[alert.severity];
          const Icon = config.icon;
          return (
            <div key={alert.alertId} className={cn('p-3 rounded-lg border', alert.severity === 'high' ? 'border-destructive/20 bg-destructive/5' : 'border-border bg-muted/30')}>
              <div className="flex items-start justify-between mb-1">
                <div className="flex items-center gap-2">
                  <Icon className={cn('size-4', config.color)} />
                  <span className="text-sm font-medium">{alert.topic}</span>
                </div>
                <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', config.bg, config.color)}>
                  {alert.severity === 'high' ? '高危' : alert.severity === 'medium' ? '中危' : '低危'}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mb-2">
                来源 {alert.sourceCount} 条 · {alert.topChannels.slice(0, 2).join(' / ')}
              </p>
              <div className="flex flex-wrap gap-1">
                {alert.recommendedActions.slice(0, 2).map((action, i) => (
                  <span key={i} className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground">{action}</span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ========== 活动列表 ==========
function CampaignList() {
  const statusMap: Record<string, string> = {
    monitoring: '监测中', active: '进行中', planned: '计划中', completed: '已完成', paused: '已暂停', draft: '草稿',
  };
  const statusColor: Record<string, string> = {
    monitoring: 'bg-blue-50 text-blue-600', active: 'bg-green-50 text-green-600',
    planned: 'bg-gray-100 text-gray-600', completed: 'bg-gray-100 text-gray-500', paused: 'bg-yellow-50 text-yellow-600',
  };

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold">活跃活动</h3>
        <button className="text-xs text-primary hover:underline">全部活动</button>
      </div>
      <div className="space-y-2">
        {mockCampaigns.map((campaign) => (
          <div key={campaign.campaignId} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors border border-border/60">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{campaign.name}</p>
              <p className="text-xs text-muted-foreground">
                {campaign.startDate} ~ {campaign.endDate} · {campaign.objective === 'awareness' ? '品牌认知' : campaign.objective === 'conversion' ? '转化' : '考虑'}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-semibold">¥{(campaign.budget.spent / 10_000).toFixed(0)}万</p>
                <p className="text-xs text-muted-foreground">/ ¥{(campaign.budget.planned / 10_000).toFixed(0)}万</p>
              </div>
              <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${(campaign.budget.spent / campaign.budget.planned) * 100}%` }}
                />
              </div>
              <span className={cn('text-xs px-2 py-0.5 rounded-full', statusColor[campaign.status] || 'bg-gray-100 text-gray-600')}>
                {statusMap[campaign.status] || campaign.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ========== 主页面 ==========
export function OverviewPage() {
  const { user } = useAuth();

  return (
    <div className="p-6 space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">总览</h1>
          <p className="text-sm text-muted-foreground mt-1">
            欢迎回来，{user?.name} · 数据更新于 {new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted transition-colors">
            <Calendar className="size-4" />
            2026-05-01 ~ 2026-05-21
          </button>
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted transition-colors">
            <Filter className="size-4" />
            筛选
          </button>
          <button className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
            <Download className="size-4" />
            导出报表
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {mockKpiCards.map((card) => (
          <KpiCard key={card.id} card={card} />
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <ExposureChart />
        </div>
        <div>
          <RegionChart />
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div>
          <ChannelChart />
        </div>
        <div>
          <AlertPanel />
        </div>
        <div>
          <CampaignList />
        </div>
      </div>
    </div>
  );
}
