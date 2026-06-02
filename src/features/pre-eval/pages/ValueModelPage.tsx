import { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { BarChart3, SlidersHorizontal, Star, TrendingUp, Zap, AlertCircle, History } from 'lucide-react';

interface ModelFactor {
  id: string;
  name: string;
  weight: number;
  description: string;
}

const defaultFactors: ModelFactor[] = [
  { id: 'inventory', name: '库存覆盖度', weight: 30, description: '目标人群在媒体的库存规模与频次上限' },
  { id: 'audience', name: '受众匹配度', weight: 25, description: '媒体受众画像与目标人群的重叠度' },
  { id: 'brand_safety', name: '品牌安全', weight: 20, description: '内容环境、负面风险与品牌调性契合度' },
  { id: 'cost_efficiency', name: '成本效率', weight: 15, description: 'CPM/CPC 竞争力与预算利用率' },
  { id: 'engagement', name: '互动潜力', weight: 10, description: '历史 CTR/互动率/分享率表现' },
];

// Per-channel normalized scores (0-100) for each factor
const channelProperties: Record<string, Record<string, number>> = {
  'Meta 信息流': { inventory: 80, audience: 91, brand_safety: 85, cost_efficiency: 62, engagement: 72 },
  '抖音信息流': { inventory: 90, audience: 82, brand_safety: 70, cost_efficiency: 48, engagement: 90 },
  'Google 展示网络': { inventory: 75, audience: 60, brand_safety: 92, cost_efficiency: 88, engagement: 45 },
};

const mockVersions = [
  { version: 'v2.4.1', date: '2026-05-20', changes: '优化受众匹配权重算法', author: '数据团队' },
  { version: 'v2.4.0', date: '2026-05-10', changes: '新增品牌安全权重因子', author: '品牌安全组' },
  { version: 'v2.3.0', date: '2026-04-25', changes: '调整成本因子基线值', author: '财务控管' },
];

export function ValueModelPage() {
  const [factors, setFactors] = useState<ModelFactor[]>(defaultFactors);
  const [showHistory, setShowHistory] = useState(false);

  function handleWeightChange(id: string, newWeight: number) {
    setFactors((prev) => prev.map((f) => (f.id === id ? { ...f, weight: newWeight } : f)));
  }

  const totalWeight = factors.reduce((sum, f) => sum + f.weight, 0);

  // Derive recommendations from current factor weights
  const recommendations = useMemo(() => {
    if (totalWeight !== 100) {
      // Return default when unbalanced
      return [
        { channel: 'Meta 信息流', score: 91, reason: '受众匹配度最高，25-34女性精准覆盖', action: '优先投放' },
        { channel: '抖音信息流', score: 87, reason: '互动潜力强，CPM 竞争力中等', action: '建议投放' },
        { channel: 'Google 展示网络', score: 72, reason: '库存充足但受众匹配度偏低', action: '补充投放' },
      ];
    }

    return Object.entries(channelProperties).map(([channel, props]) => {
      const score = Math.round(
        factors.reduce((sum, f) => sum + (props[f.id] || 50) * f.weight, 0) / 100
      );
      const action = score >= 85 ? '优先投放' : score >= 70 ? '建议投放' : '补充投放';
      const reasons: Record<string, string> = {
        'Meta 信息流': '受众匹配度最高，25-34女性精准覆盖',
        '抖音信息流': '互动潜力强，CPM 竞争力中等',
        'Google 展示网络': '库存充足但受众匹配度偏低',
      };
      return { channel, score, reason: reasons[channel] || '', action };
    }).sort((a, b) => b.score - a.score);
  }, [factors, totalWeight]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">媒介价值模型</h1>
          <p className="text-sm text-muted-foreground mt-1">自定义评分因子权重，驱动点位推荐算法</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Factor weights */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <SlidersHorizontal className="size-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold">评分因子权重配置</h3>
            {totalWeight !== 100 ? (
              <span className="text-xs text-destructive ml-auto">权重总和 {totalWeight}%，需为 100%</span>
            ) : (
              <span className="text-xs text-success ml-auto">权重已平衡 ✓</span>
            )}
          </div>
          <div className="space-y-5">
            {factors.map((factor) => (
              <div key={factor.id}>
                <div className="flex items-center justify-between mb-1.5">
                  <div>
                    <span className="text-sm font-medium">{factor.name}</span>
                    <span className="text-xs text-muted-foreground ml-2">{factor.description}</span>
                  </div>
                  <span className="text-sm font-bold text-primary">{factor.weight}%</span>
                </div>
                <input
                  type="range" min={0} max={100} value={factor.weight}
                  onChange={(e) => handleWeightChange(factor.id, Number(e.target.value))}
                  className="w-full h-1.5 rounded-full appearance-none bg-muted cursor-pointer
                    [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:size-4
                    [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Model status */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <Zap className="size-4 text-warning" /> 模型状态
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">当前版本</span>
              <span className="font-mono text-xs">v2.4.1</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">数据新鲜度</span>
              <span className="text-success text-xs">实时</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">上次训练</span>
              <span className="text-xs">2026-05-20</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">状态</span>
              <span className="flex items-center gap-1 text-success text-xs"><div className="size-1.5 rounded-full bg-success" />健康</span>
            </div>
          </div>
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="w-full mt-4 px-4 py-2 text-sm border border-border rounded-lg hover:bg-muted transition-colors flex items-center justify-center gap-2"
          >
            <History className="size-4" /> {showHistory ? '隐藏' : '查看'}历史版本
          </button>

          {/* Version history panel */}
          {showHistory && (
            <div className="mt-4 pt-4 border-t border-border space-y-3">
              {mockVersions.map((v) => (
                <div key={v.version} className="p-3 rounded-lg bg-muted/30 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono font-medium">{v.version}</span>
                    <span className="text-muted-foreground">{v.date}</span>
                  </div>
                  <p className="text-muted-foreground">{v.changes}</p>
                  <p className="text-muted-foreground mt-0.5">— {v.author}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recommendations preview */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
          <Star className="size-4 text-warning" /> 基于当前权重的推荐结果预览
          {totalWeight !== 100 && <span className="text-xs text-muted-foreground font-normal">（权重未平衡，显示默认结果）</span>}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendations.map((rec) => (
            <div key={rec.channel} className="border border-border rounded-lg p-4 hover:shadow-sm transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold">{rec.channel}</span>
                <span className={cn(
                  'text-lg font-bold transition-colors duration-300',
                  rec.score >= 85 ? 'text-success' : rec.score >= 70 ? 'text-warning' : 'text-muted-foreground'
                )}>{rec.score}</span>
              </div>
              <p className="text-xs text-muted-foreground mb-3">{rec.reason}</p>
              <span className={cn(
                'text-xs px-2 py-0.5 rounded-full font-medium',
                rec.action === '优先投放' ? 'bg-success/10 text-success' : rec.action === '建议投放' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground',
              )}>{rec.action}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
