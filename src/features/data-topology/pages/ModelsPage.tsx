import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Box, Cpu, BarChart3, RefreshCw, CheckCircle2, AlertTriangle, Clock, Eye, Settings2, TrendingUp, TrendingDown } from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { mockDataTopology } from '@/mocks/data';

const statusConfig: Record<string, { color: string; icon: typeof CheckCircle2; label: string }> = {
  active: { color: 'text-success bg-success/10', icon: CheckCircle2, label: '生产中' },
  training: { color: 'text-warning bg-warning/10', icon: RefreshCw, label: '训练中' },
  retired: { color: 'text-muted-foreground bg-muted/50', icon: Clock, label: '已退役' },
  draft: { color: 'text-muted-foreground bg-muted/30', icon: AlertTriangle, label: '草稿' },
};

const typeConfig: Record<string, string> = {
  '分类': 'bg-purple-50 text-purple-600',
  '回归': 'bg-blue-50 text-blue-600',
  'NLP': 'bg-green-50 text-green-600',
  '聚类': 'bg-orange-50 text-orange-600',
  '生成': 'bg-cyan-50 text-cyan-600',
};

const accuracyTrend = [
  { month: '1月', accuracy: 0.78 },
  { month: '2月', accuracy: 0.80 },
  { month: '3月', accuracy: 0.82 },
  { month: '4月', accuracy: 0.84 },
  { month: '5月', accuracy: 0.87 },
  { month: '6月', accuracy: 0.89 },
];

const radarData = [
  { metric: '准确率', A: 89, B: 92, C: 87, D: 84, fullMark: 100 },
  { metric: '召回率', A: 85, B: 88, C: 82, D: 80, fullMark: 100 },
  { metric: 'F1分数', A: 87, B: 90, C: 84, D: 82, fullMark: 100 },
  { metric: '鲁棒性', A: 82, B: 85, C: 88, D: 78, fullMark: 100 },
  { metric: '推理速度', A: 90, B: 72, C: 85, D: 92, fullMark: 100 },
];

export function ModelsPage() {
  const [selectedModel, setSelectedModel] = useState<string | null>(null);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">模型管理</h1>
          <p className="text-sm text-muted-foreground mt-1">机器学习模型注册、版本追踪、训练状态与效果评估</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90">
            <Box className="size-4" /> 注册模型
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '模型总数', value: mockDataTopology.models.length, sub: '3 生产中', icon: Box },
          { label: '平均准确率', value: '0.88', sub: '较上月 +0.02', icon: TrendingUp },
          { label: '本月训练', value: '12', sub: '次训练任务', icon: RefreshCw },
          { label: '模型调用', value: '4.2M', sub: '次/天', icon: BarChart3 },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <Icon className="size-4 text-muted-foreground" />
              </div>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4">准确率趋势</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={accuracyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis domain={[0.7, 0.95]} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => [(v * 100).toFixed(1) + '%']} />
              <Line type="monotone" dataKey="accuracy" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4">模型综合评估</h3>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10 }} />
              <PolarRadiusAxis domain={[0, 100]} tick={false} />
              <Radar name="M-001 受众标签" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} />
              <Radar name="M-002 转化预测" dataKey="B" stroke="#22c55e" fill="#22c55e" fillOpacity={0.2} />
              <Radar name="M-003 情感分类" dataKey="C" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-3">
          {mockDataTopology.models.map((m) => {
            const st = statusConfig[m.status] || statusConfig.active;
            const StatusIcon = st.icon;
            return (
              <div
                key={m.id}
                className={cn('bg-card border rounded-xl p-4 hover:shadow-sm transition-shadow cursor-pointer', selectedModel === m.id ? 'border-primary ring-1 ring-primary' : 'border-border')}
                onClick={() => setSelectedModel(m.id === selectedModel ? null : m.id)}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">{m.name}</span>
                  <span className={cn('inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full', st.color)}>
                    <StatusIcon className="size-3" />{st.label}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className={cn('px-1.5 py-0.5 rounded-full', typeConfig[m.type] || 'bg-muted')}>{m.type}</span>
                  {m.accuracy !== null && <span>准确率: {(m.accuracy * 100).toFixed(0)}%</span>}
                  <span>更新: {m.updatedAt}</span>
                </div>
                {selectedModel === m.id && (
                  <div className="mt-3 pt-3 border-t border-border/50 grid grid-cols-3 gap-2 text-xs">
                    <div><span className="text-muted-foreground">模型ID: </span>{m.id}</div>
                    <div><span className="text-muted-foreground">类型: </span>{m.type}</div>
                    <div><span className="text-muted-foreground">状态: </span>{st.label}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
