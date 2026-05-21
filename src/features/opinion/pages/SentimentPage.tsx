import { useState } from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Download, Filter, MessageCircle, ThumbsUp, ThumbsDown, Meh, BarChart3, PieChart } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart, PieChart as RPie, Pie, Cell, BarChart, Bar } from 'recharts';

const sentimentTrend = Array.from({ length: 30 }, (_, i) => ({
  day: `05/${i + 1}`,
  positive: 45 + Math.sin(i / 4) * 10 + Math.random() * 8,
  neutral: 30 + Math.cos(i / 5) * 8 + Math.random() * 6,
  negative: 25 - Math.sin(i / 4) * 6 + Math.random() * 5,
}));

const distributionData = [
  { name: '正向', value: 48, color: '#059669' },
  { name: '中性', value: 32, color: '#D97706' },
  { name: '负向', value: 20, color: '#DC2626' },
];

const recentMentions = [
  { id: 1, content: '这个品牌的新品真的很好用，推荐给大家', sentiment: 'positive', platform: '微博', time: '2 小时前', likes: 234 },
  { id: 2, content: '客服态度很差，等了两周才解决', sentiment: 'negative', platform: '小红书', time: '4 小时前', likes: 89 },
  { id: 3, content: '产品还行吧，价格稍微有点贵', sentiment: 'neutral', platform: '抖音', time: '6 小时前', likes: 56 },
  { id: 4, content: '已经回购第三次了，品质一直在线', sentiment: 'positive', platform: '微信公众号', time: '8 小时前', likes: 156 },
  { id: 5, content: '广告打得太多了，有点审美疲劳', sentiment: 'negative', platform: '微博', time: '10 小时前', likes: 321 },
];

const sentimentConfig = {
  positive: { color: 'text-success bg-success/10', icon: ThumbsUp, label: '正向' },
  neutral: { color: 'text-warning bg-warning/10', icon: Meh, label: '中性' },
  negative: { color: 'text-destructive bg-destructive/10', icon: ThumbsDown, label: '负向' },
};

export function SentimentPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">情感分析</h1>
          <p className="text-sm text-muted-foreground mt-1">全平台舆情情感倾向实时监测与趋势变化</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <Filter className="size-4" /> 筛选
          </button>
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <Download className="size-4" /> 导出
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {Object.entries({ positive: '48%', neutral: '32%', negative: '20%' }).map(([key, val]) => {
          const cfg = sentimentConfig[key as keyof typeof sentimentConfig];
          const Icon = cfg.icon;
          return (
            <div key={key} className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className={cn('size-8 rounded-lg flex items-center justify-center', cfg.color)}><Icon className="size-4" /></div>
                <span className="text-2xl font-bold">{val}</span>
              </div>
              <p className="text-xs text-muted-foreground">{cfg.label}情感占比</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4">情感趋势 (近 30 天)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sentimentTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
                <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="positive" stroke="#059669" fill="#059669" fillOpacity={0.1} name="正向" />
                <Area type="monotone" dataKey="neutral" stroke="#D97706" fill="#D97706" fillOpacity={0.1} name="中性" />
                <Area type="monotone" dataKey="negative" stroke="#DC2626" fill="#DC2626" fillOpacity={0.1} name="负向" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4">情感分布</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <RPie>
                <Pie data={distributionData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" strokeWidth={2} stroke="hsl(var(--card))">
                  {distributionData.map((d) => <Cell key={d.name} fill={d.color} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
              </RPie>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4">
            {distributionData.map((d) => (
              <div key={d.name} className="flex items-center gap-1 text-xs">
                <div className="size-2 rounded-full" style={{ background: d.color }} />{d.name} {d.value}%
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-4 font-medium">内容</th>
              <th className="text-left p-4 font-medium">情感</th>
              <th className="text-left p-4 font-medium">平台</th>
              <th className="text-left p-4 font-medium">时间</th>
              <th className="text-right p-4 font-medium">互动</th>
            </tr>
          </thead>
          <tbody>
            {recentMentions.map((m) => {
              const cfg = sentimentConfig[m.sentiment];
              const Icon = cfg.icon;
              return (
                <tr key={m.id} className="border-b border-border/50 hover:bg-muted/20">
                  <td className="p-4 max-w-md truncate">{m.content}</td>
                  <td className="p-4">
                    <span className={cn('inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full', cfg.color)}>
                      <Icon className="size-3" />{cfg.label}
                    </span>
                  </td>
                  <td className="p-4 text-xs text-muted-foreground">{m.platform}</td>
                  <td className="p-4 text-xs text-muted-foreground">{m.time}</td>
                  <td className="p-4 text-right text-xs">{m.likes}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
