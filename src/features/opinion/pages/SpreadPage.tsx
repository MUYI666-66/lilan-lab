import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Share2, TrendingUp, Users, Globe, MessageCircle, ArrowRight, ExternalLink, Clock, Activity } from 'lucide-react';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { mockOpinionData } from '@/mocks/data';

const propagationNodes = [
  { id: 1, name: '微博大V @科技观察', type: 'source', platform: 'weibo', reach: '520K', time: '06/02 08:00', sentiment: 'positive' },
  { id: 2, name: '微信公众号', type: 'amplifier', platform: 'wechat', reach: '340K', time: '06/02 09:30', sentiment: 'positive' },
  { id: 3, name: '抖音 #品牌挑战赛', type: 'amplifier', platform: 'douyin', reach: '1.2M', time: '06/02 10:00', sentiment: 'positive' },
  { id: 4, name: '小红书 种草笔记', type: 'amplifier', platform: 'xiaohongshu', reach: '280K', time: '06/02 11:00', sentiment: 'positive' },
  { id: 5, name: '知乎 讨论帖', type: 'discussion', platform: 'zhihu', reach: '190K', time: '06/02 12:00', sentiment: 'neutral' },
  { id: 6, name: '今日头条 转载', type: 'echo', platform: 'toutiao', reach: '150K', time: '06/02 14:00', sentiment: 'neutral' },
];

const typeConfig: Record<string, { color: string; label: string }> = {
  source: { color: 'bg-primary/10 border-primary/30 text-primary', label: '信息源' },
  amplifier: { color: 'bg-success/10 border-success/30 text-success', label: '放大器' },
  discussion: { color: 'bg-warning/10 border-warning/30 text-warning', label: '讨论区' },
  echo: { color: 'bg-muted/50 border-border text-muted-foreground', label: '回声点' },
};

const paths = [
  { id: 1, nodes: [1, 2, 4], volume: '180K', conversion: '24%', label: '微博 → 微信 → 小红书' },
  { id: 2, nodes: [1, 3], volume: '420K', conversion: '56%', label: '微博 → 抖音' },
  { id: 3, nodes: [1, 2, 5], volume: '120K', conversion: '16%', label: '微博 → 微信 → 知乎' },
];

const scatterData = propagationNodes.map(n => ({
  x: n.reach.endsWith('M') ? parseFloat(n.reach) * 1000 : parseFloat(n.reach),
  y: ['positive', 'neutral', 'negative'].indexOf(n.sentiment) * 30 + 20,
  z: 80,
  name: n.name,
  type: n.type,
}));

export function SpreadPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">传播路径</h1>
          <p className="text-sm text-muted-foreground mt-1">追踪舆情信息在多平台间的传播链路与影响力扩散</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1"><div className="size-2 rounded-full bg-primary" />信息源</div>
          <div className="flex items-center gap-1"><div className="size-2 rounded-full bg-success" />放大器</div>
          <div className="flex items-center gap-1"><div className="size-2 rounded-full bg-warning" />讨论区</div>
          <div className="flex items-center gap-1"><div className="size-2 rounded-full bg-muted-foreground" />回声点</div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '传播节点', value: propagationNodes.length, sub: '6 个平台', icon: Share2 },
          { label: '总触达量', value: '2.7M', sub: '较昨日 +18%', icon: TrendingUp },
          { label: 'KOL参与', value: mockOpinionData.spreadNodes.length, sub: '核心传播者', icon: Users },
          { label: '传播层级', value: '3', sub: '层扩散', icon: Activity },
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
          <h3 className="text-sm font-semibold mb-4">传播链路图 · 品牌新品上市话题</h3>
          <div className="grid grid-cols-3 gap-4">
            {[1, 3, 5].map((layer) => (
              <div key={layer} className="space-y-3">
                <p className="text-xs font-medium text-muted-foreground uppercase">
                  {layer === 1 ? '第一层 · 信息源' : layer === 3 ? '第二层 · 扩散节点' : '第三层 · 回声层'}
                </p>
                {propagationNodes.filter((n) => n.id % 3 === layer % 3 || n.id === layer).slice(0, 3).map((node) => (
                  <div key={node.id} className={cn('p-3 rounded-lg border', typeConfig[node.type].color)}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium">{typeConfig[node.type].label}</span>
                      <Clock className="size-3 opacity-50" />
                    </div>
                    <p className="font-medium text-sm">{node.name}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs opacity-70">
                      <Users className="size-3" /> 触达 {node.reach}
                      <span>·</span>
                      <span>{node.time}</span>
                    </div>
                    {node.sentiment === 'positive' && (
                      <div className="mt-1 text-xs text-success">情感正向</div>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="text-sm font-semibold mb-3">核心传播路径</h3>
            <div className="space-y-2">
              {paths.map((p) => (
                <div key={p.id} className="p-2 rounded-lg border border-border hover:bg-muted/20 transition-colors">
                  <div className="flex items-center gap-1 mb-1">
                    {p.nodes.map((nid, i) => {
                      const node = propagationNodes.find((n) => n.id === nid)!;
                      return (
                        <span key={nid} className="flex items-center gap-1">
                          <span className="text-xs font-medium">{node.name.split(' ')[0]}</span>
                          {i < p.nodes.length - 1 && <ArrowRight className="size-3 text-muted-foreground" />}
                        </span>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>传播: <strong>{p.volume}</strong></span>
                    <span>转化: <strong>{p.conversion}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="text-sm font-semibold mb-3">关键节点影响力</h3>
            <div className="space-y-3">
              {mockOpinionData.spreadNodes.map((n) => (
                <div key={n.id} className="flex items-center gap-3">
                  <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center text-xs font-medium text-primary">
                    {n.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium truncate">{n.name}</span>
                      <span className="text-xs text-muted-foreground">{n.followers.toLocaleString()} 粉</span>
                    </div>
                    <div className="w-full bg-muted/50 rounded-full h-1.5">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${n.influence * 100}%` }} />
                    </div>
                    <div className="flex justify-between mt-0.5 text-xs text-muted-foreground">
                      <span>影响力 {(n.influence * 100).toFixed(0)}%</span>
                      <span>分享占比 {n.share}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
