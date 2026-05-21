import { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Calculator, TrendingUp, DollarSign, Target, Percent, Save, RotateCcw, SlidersHorizontal, Plus, Copy } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

// ========== 模拟数据生成 ==========
function simulateBudget(budget: number, cpm: number, ctr: number, cvr: number): {
  impressions: number;
  clicks: number;
  conversions: number;
  cost: number;
  cpc: number;
  cpa: number;
} {
  const impressions = Math.floor(budget / (cpm / 1000));
  const clicks = Math.floor(impressions * ctr);
  const conversions = Math.floor(clicks * cvr);
  const cost = budget;
  const cpc = clicks > 0 ? cost / clicks : 0;
  const cpa = conversions > 0 ? cost / conversions : 0;
  return { impressions, clicks, conversions, cost, cpc, cpa };
}

function generateProjection(budget: number, cpm: number, ctr: number, cvr: number) {
  const steps = 20;
  return Array.from({ length: steps }, (_, i) => {
    const b = (budget / steps) * (i + 1);
    return { budget: Math.floor(b / 10000), ...simulateBudget(b, cpm, ctr, cvr) };
  });
}

// ========== 主页面 ==========
export function BudgetSimulatorPage() {
  const [budget, setBudget] = useState(3_000_000);
  const [cpm, setCpm] = useState(39.5);
  const [ctr, setCtr] = useState(2.1);
  const [cvr, setCvr] = useState(3.4);
  const [scenarioName, setScenarioName] = useState('方案 A');
  const [savedScenarios, setSavedScenarios] = useState<Array<{
    name: string;
    budget: number; cpm: number; ctr: number; cvr: number;
  }>>([
    { name: '方案 A', budget: 3_000_000, cpm: 39.5, ctr: 2.1, cvr: 3.4 },
    { name: '方案 B (保守)', budget: 2_000_000, cpm: 45, ctr: 1.8, cvr: 3.0 },
  ]);

  const result = useMemo(() => simulateBudget(budget, cpm / 1000, ctr / 100, cvr / 100), [budget, cpm, ctr, cvr]);
  const projection = useMemo(() => generateProjection(budget, cpm / 1000, ctr / 100, cvr / 100), [budget, cpm, ctr, cvr]);

  const allProjections = useMemo(() => {
    return [
      { name: scenarioName, data: projection, color: '#2563EB' },
      ...savedScenarios
        .filter((s) => s.name !== scenarioName)
        .slice(0, 1)
        .map((s) => ({
          name: s.name,
          data: generateProjection(s.budget, s.cpm / 1000, s.ctr / 100, s.cvr / 100),
          color: '#D97706',
        })),
    ];
  }, [scenarioName, projection, savedScenarios]);

  function handleSave() {
    setSavedScenarios((prev) => {
      const existing = prev.findIndex((s) => s.name === scenarioName);
      const entry = { name: scenarioName, budget, cpm, ctr, cvr };
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = entry;
        return updated;
      }
      return [...prev, entry];
    });
  }

  function handleLoad(scenario: typeof savedScenarios[0]) {
    setScenarioName(scenario.name);
    setBudget(scenario.budget);
    setCpm(scenario.cpm);
    setCtr(scenario.ctr);
    setCvr(scenario.cvr);
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">预算模拟器</h1>
          <p className="text-sm text-muted-foreground mt-1">模拟不同预算与出价对投放效果的影响，对比多个方案</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleSave} className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <Save className="size-4" /> 保存方案
          </button>
          <button className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg">
            <Copy className="size-4" /> 对比方案
          </button>
        </div>
      </div>

      {/* Controls + Results */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls Panel */}
        <div className="bg-card border border-border rounded-xl p-5 space-y-5">
          <div className="flex items-center gap-2 mb-2">
            <SlidersHorizontal className="size-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold">参数调整</h3>
          </div>

          <div>
            <label className="text-xs text-muted-foreground mb-1 block">方案名称</label>
            <input value={scenarioName} onChange={(e) => setScenarioName(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-border text-sm bg-background" />
          </div>

          <div>
            <label className="text-xs text-muted-foreground mb-1 block flex justify-between">
              <span>预算</span><span className="font-semibold text-foreground">¥{(budget / 10_000).toFixed(0)}万</span>
            </label>
            <input type="range" min={100_000} max={10_000_000} step={100_000} value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full h-1.5 rounded-full appearance-none bg-muted cursor-pointer
                [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:size-4
                [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary" />
            <div className="flex justify-between text-[10px] text-muted-foreground mt-0.5">
              <span>¥10万</span><span>¥1000万</span>
            </div>
          </div>

          <div>
            <label className="text-xs text-muted-foreground mb-1 block flex justify-between">
              <span>CPM (¥)</span><span className="font-semibold">{cpm}</span>
            </label>
            <input type="range" min={5} max={150} step={0.5} value={cpm}
              onChange={(e) => setCpm(Number(e.target.value))}
              className="w-full h-1.5 rounded-full appearance-none bg-muted cursor-pointer
                [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:size-4
                [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary" />
          </div>

          <div>
            <label className="text-xs text-muted-foreground mb-1 block flex justify-between">
              <span>CTR (%)</span><span className="font-semibold">{ctr.toFixed(1)}%</span>
            </label>
            <input type="range" min={0.1} max={10} step={0.1} value={ctr}
              onChange={(e) => setCtr(Number(e.target.value))}
              className="w-full h-1.5 rounded-full appearance-none bg-muted cursor-pointer
                [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:size-4
                [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary" />
          </div>

          <div>
            <label className="text-xs text-muted-foreground mb-1 block flex justify-between">
              <span>CVR (%)</span><span className="font-semibold">{cvr.toFixed(1)}%</span>
            </label>
            <input type="range" min={0.1} max={15} step={0.1} value={cvr}
              onChange={(e) => setCvr(Number(e.target.value))}
              className="w-full h-1.5 rounded-full appearance-none bg-muted cursor-pointer
                [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:size-4
                [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary" />
          </div>

          <button onClick={() => { setBudget(3_000_000); setCpm(39.5); setCtr(2.1); setCvr(3.4); }}
            className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground">
            <RotateCcw className="size-3" /> 恢复默认值
          </button>
        </div>

        {/* Results */}
        <div className="lg:col-span-2 space-y-6">
          {/* Result cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: '预估曝光', value: `${(result.impressions / 1_000_000).toFixed(1)}M`, icon: EyeIcon },
              { label: '预估点击', value: `${(result.clicks / 1_000).toFixed(1)}K`, icon: Target },
              { label: '预估转化', value: result.conversions.toLocaleString(), icon: TrendingUp },
              { label: 'CPA', value: `¥${result.cpa.toFixed(2)}`, icon: DollarSign },
            ].map((item) => (
              <div key={item.label} className="bg-card border border-border rounded-xl p-4">
                <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                <p className="text-xl font-bold">{item.value}</p>
              </div>
            ))}
          </div>

          {/* Projection chart */}
          <div className="bg-card border border-border rounded-xl p-5">
            <h3 className="text-sm font-semibold mb-4">预算 — 转化曲线对比</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="budget" tick={{ fontSize: 11 }} label={{ value: '预算 (万元)', position: 'insideBottom', offset: -5, fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                  {allProjections.map((proj) => (
                    <Line
                      key={proj.name}
                      data={proj.data}
                      type="monotone"
                      dataKey="conversions"
                      name={proj.name}
                      stroke={proj.color}
                      strokeWidth={2}
                      dot={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Saved scenarios */}
          <div className="bg-card border border-border rounded-xl p-5">
            <h3 className="text-sm font-semibold mb-4">已保存方案</h3>
            <div className="grid gap-3">
              {savedScenarios.map((s, i) => (
                <button
                  key={i}
                  onClick={() => handleLoad(s)}
                  className={cn(
                    'flex items-center justify-between p-3 rounded-lg border text-left hover:bg-muted/50 transition-colors',
                    s.name === scenarioName ? 'border-primary bg-primary/5' : 'border-border',
                  )}
                >
                  <div>
                    <p className="text-sm font-medium">{s.name}</p>
                    <p className="text-xs text-muted-foreground">
                      预算 ¥{(s.budget / 10_000).toFixed(0)}万 · CPM ¥{s.cpm} · CTR {s.ctr}% · CVR {s.cvr}%
                    </p>
                  </div>
                  <span className="text-xs text-primary font-medium">{s.name === scenarioName ? '当前' : '加载'}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Simple inline eye icon as SVG path component
function EyeIcon() {
  return (
    <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
