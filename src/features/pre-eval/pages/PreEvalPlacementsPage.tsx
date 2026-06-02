import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDataStore } from '@/stores/dataStore';
import { useAppStore } from '@/stores/appStore';
import { cn } from '@/lib/utils';
import { Search, Filter, MapPin, TrendingUp, Star, AlertTriangle, ChevronDown, Download, SlidersHorizontal, Calendar } from 'lucide-react';

// ========== 评分颜色映射 ==========
function scoreColor(score: number): string {
  if (score >= 85) return 'text-success';
  if (score >= 70) return 'text-warning';
  return 'text-muted-foreground';
}

function scoreBg(score: number): string {
  if (score >= 85) return 'bg-success/10 border-success/20';
  if (score >= 70) return 'bg-warning/10 border-warning/20';
  return 'bg-muted border-border';
}

function recommendationLabel(rec: string): string {
  switch (rec) {
    case 'high': return '强烈推荐';
    case 'medium': return '可考虑';
    case 'low': return '不推荐';
    default: return rec;
  }
}

function recommendationColor(rec: string): string {
  switch (rec) {
    case 'high': return 'bg-success/10 text-success border-success/20';
    case 'medium': return 'bg-warning/10 text-warning border-warning/20';
    case 'low': return 'bg-destructive/10 text-destructive border-destructive/20';
    default: return '';
  }
}

// ========== 权重滑杆 ==========
function WeightSlider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-muted-foreground w-24 shrink-0">{label}</span>
      <input
        type="range" min={0} max={100} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flex-1 h-1.5 rounded-full appearance-none bg-muted cursor-pointer
          [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:size-4
          [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary
          [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-sm"
      />
      <span className="text-xs font-medium w-8 text-right">{value}%</span>
    </div>
  );
}

// ========== 点位卡片 ==========
function PlacementCard({ placement, rank }: { placement: ReturnType<typeof useDataStore.getState>['placements'][0]; rank: number }) {
  const navigate = useNavigate();
  return (
    <div className={cn('bg-card border rounded-xl p-5 hover:shadow-sm transition-all', scoreBg(placement.compositeScore))}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-muted-foreground">#{rank}</span>
          <span className="text-sm font-semibold">{placement.channel === 'meta_feed' ? 'Meta 信息流' : placement.channel === 'google_display' ? 'Google 展示网络' : placement.channel === 'douyin_feed' ? '抖音信息流' : placement.channel === 'weibo' ? '微博' : '小红书'}</span>
        </div>
        <span className={cn('text-xs px-2 py-0.5 rounded-full border font-medium', recommendationColor(placement.recommendation))}>
          {recommendationLabel(placement.recommendation)}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="flex items-center justify-between p-2 rounded-md bg-muted/30">
          <span className="text-xs text-muted-foreground">库存分</span>
          <span className={cn('text-sm font-semibold', scoreColor(placement.inventoryScore))}>{placement.inventoryScore}</span>
        </div>
        <div className="flex items-center justify-between p-2 rounded-md bg-muted/30">
          <span className="text-xs text-muted-foreground">受众匹配</span>
          <span className={cn('text-sm font-semibold', scoreColor(placement.audienceFitScore))}>{placement.audienceFitScore}</span>
        </div>
        <div className="flex items-center justify-between p-2 rounded-md bg-muted/30">
          <span className="text-xs text-muted-foreground">品牌安全</span>
          <span className={cn('text-sm font-semibold', scoreColor(placement.brandSafetyScore))}>{placement.brandSafetyScore}</span>
        </div>
        <div className="flex items-center justify-between p-2 rounded-md bg-primary/5">
          <span className="text-xs text-muted-foreground">综合评分</span>
          <span className="text-sm font-bold text-primary">{placement.compositeScore}</span>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t border-border">
        <span>{placement.region} · {placement.audienceSegment}</span>
        <div className="flex items-center gap-3">
          <span>预估 CPM ¥{placement.estimatedCpm}</span>
          <span>CTR {(placement.estimatedCtr * 100).toFixed(1)}%</span>
        </div>
      </div>

      <button
        onClick={() => navigate(`/monitor/schedule?campaignId=${placement.campaignId}`)}
        className="w-full mt-3 text-xs text-primary hover:underline flex items-center justify-center gap-1"
      >
        <Calendar className="size-3" /> 查看排期
      </button>
    </div>
  );
}

// ========== 热力图 (deterministic) ==========
function HeatmapGrid() {
  const channels = ['Meta', 'GDN', '抖音', '搜索', 'OTV'];
  const regions = ['华东', '华南', '华北', '西南', '华中'];

  // Deterministic seeding based on channel + region
  const [data] = useState(() => regions.map((region) => ({
    region,
    cells: channels.map((channel) => {
      const seed = (region + channel).split('').reduce((s, c) => s + c.charCodeAt(0), 0);
      return { channel, value: 30 + (seed % 70) };
    }),
  })));

  function cellColor(value: number): string {
    if (value >= 80) return 'bg-primary/80';
    if (value >= 60) return 'bg-primary/50';
    if (value >= 40) return 'bg-primary/30';
    if (value >= 20) return 'bg-primary/15';
    return 'bg-muted';
  }

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <h3 className="text-sm font-semibold mb-4">渠道 × 地域 热力矩阵</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr>
              <th className="p-2 text-left font-medium text-muted-foreground">地域 \ 渠道</th>
              {channels.map((ch) => (
                <th key={ch} className="p-2 text-center font-medium text-muted-foreground">{ch}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.region}>
                <td className="p-2 font-medium">{row.region}</td>
                {row.cells.map((cell) => (
                  <td key={cell.channel} className="p-2">
                    <div className={cn('h-10 rounded-md flex items-center justify-center font-semibold text-foreground/80', cellColor(cell.value))}>
                      {cell.value}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ========== 主页面 ==========
export function PreEvalPlacementsPage() {
  const placements = useDataStore((s) => s.placements);
  const updatePlacementScore = useDataStore((s) => s.updatePlacementScore);
  const addToast = useAppStore((s) => s.addToast);
  const globalFilters = useAppStore((s) => s.globalFilters);
  const setGlobalFilters = useAppStore((s) => s.setGlobalFilters);

  const [weights, setWeights] = useState({
    inventory: 25,
    audience: 35,
    safety: 25,
    cost: 15,
  });

  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);

  // Filter by global campaign
  const filteredPlacements = useMemo(() => {
    if (globalFilters.campaignId) {
      return placements.filter((p) => p.campaignId === globalFilters.campaignId);
    }
    return placements;
  }, [placements, globalFilters.campaignId]);

  // Compute weighted composite scores
  const scoredPlacements = useMemo(() => {
    return filteredPlacements
      .map((p) => {
        // Normalize CPM to 0-100 scale (higher = better = lower CPM)
        const costScore = Math.max(0, Math.min(100, 100 - (p.estimatedCpm / 55) * 100));
        const compositeScore =
          (p.inventoryScore * weights.inventory +
            p.audienceFitScore * weights.audience +
            p.brandSafetyScore * weights.safety +
            costScore * weights.cost) / 100;
        const recommendation = compositeScore >= 85 ? 'high' as const : compositeScore >= 70 ? 'medium' as const : 'low' as const;
        return { ...p, compositeScore: Math.round(compositeScore * 10) / 10, recommendation };
      })
      .sort((a, b) => b.compositeScore - a.compositeScore);
  }, [filteredPlacements, weights]);

  function handleExport() {
    const data = scoredPlacements.map((p) => ({
      rank: scoredPlacements.indexOf(p) + 1,
      channel: p.channel,
      region: p.region,
      audience: p.audienceSegment,
      inventoryScore: p.inventoryScore,
      audienceFitScore: p.audienceFitScore,
      brandSafetyScore: p.brandSafetyScore,
      compositeScore: p.compositeScore,
      recommendation: p.recommendation,
      estimatedCpm: p.estimatedCpm,
      estimatedCtr: p.estimatedCtr,
    }));
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `placement-evaluation-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast({ type: 'success', title: '评估已导出', message: `${data.length} 个点位` });
  }

  // Sync weights back to store when they change significantly
  useMemo(() => {
    scoredPlacements.forEach((p) => {
      const orig = placements.find((op) => op.placementId === p.placementId);
      if (orig && (orig.compositeScore !== p.compositeScore || orig.recommendation !== p.recommendation)) {
        updatePlacementScore(p.placementId, p.compositeScore, p.recommendation);
      }
    });
  }, [scoredPlacements]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">点位评估</h1>
          <p className="text-sm text-muted-foreground mt-1">媒介点位可投放价值可视化、受众匹配、智能推荐</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <Download className="size-4" /> 导出
          </button>
          <select
            value={globalFilters.campaignId || ''}
            onChange={(e) => setGlobalFilters({ campaignId: e.target.value || null })}
            className="text-sm border border-border rounded-lg px-3 py-2 bg-card"
          >
            <option value="">全部活动</option>
            <option value="CMP-202605-001">夏季新品上市整合投放</option>
            <option value="CMP-202605-002">618电商大促投放</option>
          </select>
        </div>
      </div>

      {/* Weight Panel */}
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <SlidersHorizontal className="size-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold">评分权重调整</h3>
          {totalWeight !== 100 ? (
            <span className="text-xs text-destructive">权重总和必须为 100%（当前 {totalWeight}%）</span>
          ) : (
            <span className="text-xs text-success">权重已平衡 ✓</span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-4 max-w-xl">
          <WeightSlider label="库存覆盖度" value={weights.inventory} onChange={(v) => setWeights((w) => ({ ...w, inventory: v }))} />
          <WeightSlider label="受众匹配度" value={weights.audience} onChange={(v) => setWeights((w) => ({ ...w, audience: v }))} />
          <WeightSlider label="品牌安全度" value={weights.safety} onChange={(v) => setWeights((w) => ({ ...w, safety: v }))} />
          <WeightSlider label="成本效率" value={weights.cost} onChange={(v) => setWeights((w) => ({ ...w, cost: v }))} />
        </div>
        {totalWeight !== 100 && (
          <p className="text-xs text-muted-foreground mt-3">调整滑块使总和达到 100% 后，下方推荐结果将自动更新</p>
        )}
      </div>

      {/* Heatmap */}
      <HeatmapGrid />

      {/* Placement Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold">推荐点位</h3>
          <span className="text-xs text-muted-foreground">{scoredPlacements.length} 个点位</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {scoredPlacements.map((p, i) => (
            <PlacementCard key={p.placementId} placement={p} rank={i + 1} />
          ))}
        </div>
      </div>
    </div>
  );
}
