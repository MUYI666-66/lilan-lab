import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Search, TrendingUp, TrendingDown, Download, Hash, MessageCircle, BarChart3, Tag } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const topicClusters = [
  { id: 1, name: '产品质量', count: 2340, trend: '+12%', sentiment: 'positive', percentage: 28, keywords: ['品控', '材质', '手感', '做工', '包装'] },
  { id: 2, name: '售后服务', count: 1890, trend: '+8%', sentiment: 'negative', percentage: 22, keywords: ['客服', '退货', '退款', '保修', '维修'] },
  { id: 3, name: '价格讨论', count: 1560, trend: '-3%', sentiment: 'neutral', percentage: 18, keywords: ['价格', '性价比', '贵', '优惠', '促销'] },
  { id: 4, name: '竞品对比', count: 1340, trend: '+15%', sentiment: 'positive', percentage: 16, keywords: ['对比', '竞品', '优势', '差距', '选择'] },
  { id: 5, name: '品牌形象', count: 980, trend: '+5%', sentiment: 'positive', percentage: 12, keywords: ['品牌', '形象', '信任', '知名度', '口碑'] },
  { id: 6, name: '广告评价', count: 340, trend: '-18%', sentiment: 'negative', percentage: 4, keywords: ['广告', '代言', '视频', '文案', '烦人'] },
];

const topicTrend = Array.from({ length: 7 }, (_, i) => ({
  day: `05/${15 + i}`,
  '产品质量': 320 + Math.random() * 100,
  '售后服务': 240 + Math.random() * 80,
  '价格讨论': 210 + Math.random() * 60,
  '竞品对比': 180 + Math.random() * 50,
}));

const sentimentConfig = {
  positive: { color: 'text-success bg-success/10', dot: 'bg-success' },
  neutral: { color: 'text-warning bg-warning/10', dot: 'bg-warning' },
  negative: { color: 'text-destructive bg-destructive/10', dot: 'bg-destructive' },
};

export function TopicsPage() {
  const [selectedTopic, setSelectedTopic] = useState(1);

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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {topicClusters.map((t) => (
          <button
            key={t.id}
            onClick={() => setSelectedTopic(t.id)}
            className={cn('bg-card border rounded-xl p-4 text-left hover:shadow-sm transition-all',
              selectedTopic === t.id ? 'border-primary ring-2 ring-primary/20' : 'border-border',
            )}
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{t.name}</h3>
                  <span className={cn('text-xs px-1.5 py-0.5 rounded-full', sentimentConfig[t.sentiment].color)}>
                    {t.sentiment === 'positive' ? '偏正向' : t.sentiment === 'negative' ? '偏负向' : '中性'}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{t.count.toLocaleString()} 条讨论 · 占比 {t.percentage}%</p>
              </div>
              <span className={cn('text-xs font-medium', t.trend.startsWith('+') ? 'text-success' : 'text-destructive')}>{t.trend}</span>
            </div>

            <div className="w-full bg-muted/50 rounded-full h-2 mb-3">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${t.percentage}%` }} />
            </div>

            <div className="flex flex-wrap gap-1">
              {t.keywords.map((k) => (
                <span key={k} className="text-xs px-2 py-0.5 rounded-full bg-muted/50 text-muted-foreground flex items-center gap-1">
                  <Hash className="size-3" />{k}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-4">热点主题趋势 (近 7 天)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={topicTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
              <Line type="monotone" dataKey="产品质量" stroke="#2563EB" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="售后服务" stroke="#DC2626" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="价格讨论" stroke="#D97706" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="竞品对比" stroke="#059669" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
