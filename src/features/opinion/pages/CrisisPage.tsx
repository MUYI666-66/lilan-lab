import { useState } from 'react';
import { cn } from '@/lib/utils';
import { AlertTriangle, Siren, TrendingUp, TrendingDown, Shield, Bell, BellOff, Clock, Eye, CheckCircle2, ArrowUpRight, ExternalLink } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, AreaChart, Area } from 'recharts';
import { mockAlerts } from '@/mocks/data';

const crisisAlerts = [
  { id: 1, title: '产品质量投诉激增', level: 'critical', metric: '负向情感', value: '35%', threshold: '20%', detectedAt: '2026-06-02 14:00', status: 'active', source: '微博 + 小红书', affectedReach: '2.1M' },
  { id: 2, title: '竞品恶意抹黑帖子扩散', level: 'high', metric: '负面帖子', value: '286', threshold: '100', detectedAt: '2026-06-02 10:30', status: 'monitoring', source: '知乎', affectedReach: '580K' },
  { id: 3, title: '品牌官号评论区异常', level: 'medium', metric: '评论增速', value: '4.8x', threshold: '2x', detectedAt: '2026-06-01 20:00', status: 'resolved', source: '抖音', affectedReach: '120K' },
];

const riskScoreTrend = Array.from({ length: 24 }, (_, i) => ({
  hour: `${i}:00`,
  score: 35 + Math.sin(i / 6) * 15 + (i > 18 ? 25 : 0) + (i < 4 ? 10 : 0) + Math.random() * 10,
  threshold: 60,
}));

const levelConfig: Record<string, { color: string; icon: typeof Siren; label: string }> = {
  critical: { color: 'text-destructive bg-destructive/10 border-destructive/20', icon: Siren, label: '严重' },
  high: { color: 'text-orange-500 bg-orange-50 border-orange-200', icon: AlertTriangle, label: '高危' },
  medium: { color: 'text-warning bg-warning/10 border-warning/20', icon: Bell, label: '中危' },
};

const statusConfig: Record<string, { color: string; label: string }> = {
  active: { color: 'bg-destructive/10 text-destructive', label: '处理中' },
  monitoring: { color: 'bg-orange-50 text-orange-600', label: '监控中' },
  resolved: { color: 'bg-success/10 text-success', label: '已解除' },
};

export function CrisisPage() {
  const [expandedAlert, setExpandedAlert] = useState<number | null>(null);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">危机预警</h1>
          <p className="text-sm text-muted-foreground mt-1">实时监测舆情风险，自动分级预警，联动处理流程</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <BellOff className="size-4" /> 静默模式
          </button>
          <button className="flex items-center gap-2 px-3 py-2 text-sm bg-destructive text-destructive-foreground rounded-lg hover:opacity-90">
            <Shield className="size-4" /> 应急预案
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: '当前风险等级', value: '高危', sub: '较昨日 +12 分', color: 'text-destructive' },
          { label: '活跃告警', value: '2', sub: '较上周 +1', color: 'text-orange-500' },
          { label: '受影响触达', value: '2.7M', sub: '持续扩大中', color: 'text-destructive' },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className={cn('text-2xl font-bold mt-1', s.color)}>{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4">风险评分 — 24 小时趋势</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={riskScoreTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} />
                <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                <ReferenceLine y={60} stroke="#DC2626" strokeDasharray="5 5" label={{ value: '告警阈值', position: 'top', fontSize: 10, fill: '#DC2626' }} />
                <ReferenceLine y={80} stroke="#DC2626" strokeWidth={2} label={{ value: '严重阈值', position: 'top', fontSize: 10, fill: '#DC2626' }} />
                <defs>
                  <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="score" stroke="#2563EB" strokeWidth={2} fill="url(#riskGradient)" name="风险评分" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4">预警列表 (全品牌)</h3>
          <div className="space-y-3 max-h-[280px] overflow-auto">
            {mockAlerts.map((a) => (
              <div key={a.alertId} className={cn('p-3 rounded-lg border', a.severity === 'high' ? 'border-destructive/30 bg-destructive/5' : a.severity === 'medium' ? 'border-warning/30 bg-warning/5' : 'border-border')}>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm font-medium">{a.topic}</span>
                    <span className={cn('ml-2 text-xs px-1.5 py-0.5 rounded-full', a.severity === 'high' ? 'bg-destructive/10 text-destructive' : a.severity === 'medium' ? 'bg-warning/10 text-warning' : 'bg-muted text-muted-foreground')}>
                      {a.severity === 'high' ? '高危' : a.severity === 'medium' ? '中危' : '低危'}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">{a.sourceCount.toLocaleString()} 条</span>
                </div>
                <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                  <span>来源: {a.topChannels.join(', ')}</span>
                  <span>·</span>
                  <span>情感: {a.sentimentScore}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {crisisAlerts.map((a) => {
          const lev = levelConfig[a.level];
          const LevIcon = lev.icon;
          const st = statusConfig[a.status];
          return (
            <div key={a.id} className={cn('bg-card border rounded-xl p-5 cursor-pointer', a.level === 'critical' ? 'border-destructive/30 bg-destructive/5' : 'border-border')} onClick={() => setExpandedAlert(expandedAlert === a.id ? null : a.id)}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={cn('size-10 rounded-lg flex items-center justify-center', lev.color)}>
                    <LevIcon className="size-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{a.title}</h3>
                      <span className={cn('text-xs px-1.5 py-0.5 rounded-full border', lev.color)}>{lev.label}</span>
                      <span className={cn('text-xs px-1.5 py-0.5 rounded-full', st.color)}>{st.label}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">检测时间: {a.detectedAt} · 来源: {a.source}</p>
                  </div>
                </div>
                <button className="flex items-center gap-1 text-xs text-primary hover:underline">
                  <Eye className="size-3" /> {expandedAlert === a.id ? '收起' : '详情'}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-2 rounded-lg bg-muted/30">
                  <p className="text-xs text-muted-foreground">异常指标</p>
                  <p className="text-sm font-medium">{a.metric}: <span className="text-destructive">{a.value}</span></p>
                </div>
                <div className="p-2 rounded-lg bg-muted/30">
                  <p className="text-xs text-muted-foreground">告警阈值</p>
                  <p className="text-sm font-medium">{a.threshold}</p>
                </div>
                <div className="p-2 rounded-lg bg-muted/30">
                  <p className="text-xs text-muted-foreground">影响触达</p>
                  <p className="text-sm font-medium text-destructive">{a.affectedReach}</p>
                </div>
              </div>

              {expandedAlert === a.id && (
                <div className="mt-3 pt-3 border-t border-border/50">
                  <h4 className="text-sm font-medium mb-2">建议操作</h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 rounded bg-muted/30">
                      <CheckCircle2 className="size-3 inline-block text-success mr-1" />
                      核验事实并统一口径
                    </div>
                    <div className="p-2 rounded bg-muted/30">
                      <Clock className="size-3 inline-block text-warning mr-1" />
                      30分钟内输出回应草案
                    </div>
                    <div className="p-2 rounded bg-muted/30">
                      <TrendingUp className="size-3 inline-block text-primary mr-1" />
                      监控头部扩散节点
                    </div>
                    <div className="p-2 rounded bg-muted/30">
                      <ExternalLink className="size-3 inline-block text-muted-foreground mr-1" />
                      启动危机沟通预案
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
