import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Share2, TrendingUp, Users, Globe, MessageCircle, ArrowRight, ExternalLink, Clock } from 'lucide-react';

const propagationNodes = [
  { id: 1, name: '微博大V @科技观察', type: 'source', platform: 'weibo', reach: '520K', time: '05/21 08:00', sentiment: 'positive' },
  { id: 2, name: '微信公众号', type: 'amplifier', platform: 'wechat', reach: '340K', time: '05/21 09:30', sentiment: 'positive' },
  { id: 3, name: '抖音 #品牌挑战赛', type: 'amplifier', platform: 'douyin', reach: '1.2M', time: '05/21 10:00', sentiment: 'positive' },
  { id: 4, name: '小红书 种草笔记', type: 'amplifier', platform: 'xiaohongshu', reach: '280K', time: '05/21 11:00', sentiment: 'positive' },
  { id: 5, name: '知乎 讨论帖', type: 'discussion', platform: 'zhihu', reach: '190K', time: '05/21 12:00', sentiment: 'neutral' },
  { id: 6, name: '今日头条 转载', type: 'echo', platform: 'toutiao', reach: '150K', time: '05/21 14:00', sentiment: 'neutral' },
];

const typeConfig = {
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

      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-6">传播链路图 · 品牌新品上市话题</h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4">主要传播路径</h3>
          <div className="space-y-3">
            {paths.map((p) => (
              <div key={p.id} className="p-3 rounded-lg border border-border hover:bg-muted/20 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  {p.nodes.map((nid, i) => {
                    const node = propagationNodes.find((n) => n.id === nid)!;
                    return (
                      <span key={nid} className="flex items-center gap-1">
                        <span className="text-sm font-medium">{node.name.split(' ')[0]}</span>
                        {i < p.nodes.length - 1 && <ArrowRight className="size-3 text-muted-foreground" />}
                      </span>
                    );
                  })}
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>传播量: <strong>{p.volume}</strong></span>
                  <span>转化率: <strong>{p.conversion}</strong></span>
                  <span className="flex-1 text-right">{p.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4">影响力分布</h3>
          <div className="space-y-3">
            {propagationNodes.map((n) => (
              <div key={n.id} className="flex items-center gap-3">
                <div className="size-8 rounded-lg bg-muted/30 flex items-center justify-center text-xs font-medium">
                  {n.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium truncate">{n.name}</span>
                    <span className="text-xs text-muted-foreground">{n.reach}</span>
                  </div>
                  <div className="w-full bg-muted/50 rounded-full h-1.5">
                    <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(parseInt(n.reach) / 12000).toFixed(1)}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
