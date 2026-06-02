import { useState } from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Download, Hash, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import { mockOpinionData } from '@/mocks/data';

const sentimentConfig: Record<string, { color: string; dot: string; label: string }> = {
  up: { color: 'text-success bg-success/10', dot: 'bg-success', label: '偏正向' },
  stable: { color: 'text-warning bg-warning/10', dot: 'bg-warning', label: '中性' },
  down: { color: 'text-destructive bg-destructive/10', dot: 'bg-destructive', label: '偏负向' },
};

const topicChartData = mockOpinionData.topics.map(t => ({
  ...t,
  sentimentLabel: t.sentiment > 0.5 ? '正向' : t.sentiment > 0.3 ? '中性' : '负向',
}));

export function TopicsPage() {
  const [selectedTopic, setSelectedTopic] = useState(0);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">主题聚类</h1>
          <p className="text-sm text-muted-foreground mt-1">NLP 自动将舆情聚合成主题，识别热点话题与讨论趋势</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
          <Download className="size-4" /> 导出报告
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '主题总数', value: mockOpinionData.topics.length, sub: '较上月 +2', icon: Hash },
          { label: '总讨论量', value: mockOpinionData.topics.reduce((s, t) => s + t.count, 0).toLocaleString(), sub: '条', icon: BarChart3 },
          { label: '上升主题', value: mockOpinionData.topics.filter(t => t.trend === 'up').length, sub: '个', icon: TrendingUp },
          { label: '平均情感分', value: (mockOpinionData.topics.reduce((s, t) => s + t.sentiment, 0) / mockOpinionData.topics.length).toFixed(2), sub: '偏正向', icon: TrendingUp },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="text-2xl font-bold mt-1">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4">主题讨论量分布</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topicChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="topic" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number, name: string) => [v.toLocaleString(), name === 'count' ? '讨论量' : name]} />
              <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                {topicChartData.map((entry, i) => (
                  <Cell key={i} fill={entry.sentiment > 0.5 ? '#22c55e' : entry.sentiment > 0.3 ? '#f59e0b' : '#ef4444'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-3">
          {mockOpinionData.topics.map((t, i) => {
            const sc = sentimentConfig[t.trend] || sentimentConfig.stable;
            const maxCount = Math.max(...mockOpinionData.topics.map(x => x.count));
            return (
              <button
                key={t.topic}
                onClick={() => setSelectedTopic(i)}
                className={cn('bg-card border rounded-xl p-3 text-left w-full hover:shadow-sm transition-all',
                  selectedTopic === i ? 'border-primary ring-2 ring-primary/20' : 'border-border',
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">{t.topic}</span>
                  <span className={cn('text-xs px-1.5 py-0.5 rounded-full', sc.color)}>{sc.label}</span>
                </div>
                <div className="w-full bg-muted/50 rounded-full h-1.5 mb-2">
                  <div className={cn('h-full rounded-full transition-all', sc.dot)} style={{ width: `${(t.count / maxCount) * 100}%` }} />
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{t.count.toLocaleString()} 条</span>
                  <span>情感分: {t.sentiment.toFixed(2)}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
