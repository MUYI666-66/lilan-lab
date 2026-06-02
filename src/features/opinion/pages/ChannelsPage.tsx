import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Search, Plus, Settings2, Play, Pause, RefreshCw, Globe, MessageCircle, Newspaper, Video, Radio, ExternalLink, BarChart3, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { mockOpinionData } from '@/mocks/data';

const platforms = [
  { id: 'weibo', name: '微博', icon: MessageCircle, status: 'active', posts: '12.8K', reach: '2.3M', lastSync: '2026-06-02 10:30', keywords: ['品牌名', '产品A', '竞品B'] },
  { id: 'wechat', name: '微信公众号', icon: Globe, status: 'active', posts: '5.4K', reach: '890K', lastSync: '2026-06-02 10:25', keywords: ['品牌名', '新品上市'] },
  { id: 'douyin', name: '抖音', icon: Video, status: 'active', posts: '23.1K', reach: '5.6M', lastSync: '2026-06-02 10:30', keywords: ['#品牌挑战赛', '@品牌官方', '#新品'] },
  { id: 'toutiao', name: '今日头条', icon: Newspaper, status: 'paused', posts: '8.2K', reach: '1.1M', lastSync: '2026-05-31 18:00', keywords: ['品牌名', '广告投放'] },
  { id: 'xiaohongshu', name: '小红书', icon: Search, status: 'active', posts: '9.6K', reach: '1.8M', lastSync: '2026-06-02 10:28', keywords: ['品牌名', '测评', '种草'] },
  { id: 'bilibili', name: 'B站', icon: Video, status: 'error', posts: '3.2K', reach: '450K', lastSync: '2026-05-30 22:00', keywords: ['品牌名', '评测视频'] },
];

const statusConfig: Record<string, { color: string; label: string }> = {
  active: { color: 'text-success bg-success/10', label: '抓取中' },
  paused: { color: 'text-warning bg-warning/10', label: '已暂停' },
  error: { color: 'text-destructive bg-destructive/10', label: '异常' },
};

const channelColors: Record<string, string> = {
  '微博': '#E6162D', '小红书': '#FE2C55', '抖音': '#010101', '知乎': '#0066FF', '微信公众号': '#07C160',
};

export function ChannelsPage() {
  const [search, setSearch] = useState('');

  const channelChartData = mockOpinionData.channels.map(c => ({
    name: c.channel,
    posts: c.posts,
    engagement: c.engagement,
    color: channelColors[c.channel] || '#6366f1',
  }));

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">抓取渠道</h1>
          <p className="text-sm text-muted-foreground mt-1">管理全网舆情数据源的接入、关键词配置和抓取状态</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90">
          <Plus className="size-4" /> 添加渠道
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '活跃渠道', value: '4', sub: `共 ${platforms.length} 个`, icon: Globe },
          { label: '总帖子数', value: '62.3K', sub: '近30天', icon: MessageCircle },
          { label: '总互动量', value: '2.5M', sub: '较上月 +15%', icon: TrendingUp },
          { label: '平均情感', value: '0.41', sub: '偏正向', icon: BarChart3 },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="text-2xl font-bold mt-1">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-lg bg-card" placeholder="搜索渠道或关键词..."
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
          <RefreshCw className="size-4" /> 全部同步
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-4">
          {platforms.filter((p) => p.name.includes(search) || p.keywords.some((k) => k.includes(search))).map((p) => {
            const Icon = p.icon;
            const status = statusConfig[p.status];
            return (
              <div key={p.id} className="bg-card border border-border rounded-xl p-4 hover:shadow-sm transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Icon className="size-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">{p.name}</h3>
                      <span className={cn('text-xs px-1.5 py-0.5 rounded-full', status.color)}>{status.label}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button className="p-1.5 rounded-md hover:bg-muted"><Settings2 className="size-4 text-muted-foreground" /></button>
                    {p.status === 'active' ? (
                      <button className="p-1.5 rounded-md hover:bg-muted"><Pause className="size-4 text-muted-foreground" /></button>
                    ) : (
                      <button className="p-1.5 rounded-md hover:bg-muted"><Play className="size-4 text-muted-foreground" /></button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-2">
                  <div className="p-2 rounded-lg bg-muted/30 text-center">
                    <p className="text-xs text-muted-foreground">帖子</p>
                    <p className="text-sm font-bold">{p.posts}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-muted/30 text-center">
                    <p className="text-xs text-muted-foreground">触达</p>
                    <p className="text-sm font-bold">{p.reach}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-muted/30 text-center">
                    <p className="text-xs text-muted-foreground">情感</p>
                    <p className="text-sm font-bold text-success">+0.42</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-2">
                  {p.keywords.map((k) => (
                    <span key={k} className="text-xs px-2 py-0.5 rounded-full bg-muted/50 text-muted-foreground">{k}</span>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>上次同步: {p.lastSync}</span>
                  <ExternalLink className="size-3" />
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4">渠道表现对比</h3>
          <ResponsiveContainer width="100%" height={360}>
            <BarChart data={channelChartData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="posts" fill="#6366f1" radius={[0, 2, 2, 0]} name="帖子数" />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {mockOpinionData.channels.map(c => (
              <div key={c.channel} className="flex items-center justify-between text-xs">
                <span>{c.channel}</span>
                <span className="text-muted-foreground">互动 {c.engagement.toLocaleString()} · 情感 {c.avgSentiment.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
