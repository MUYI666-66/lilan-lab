import { useState } from 'react';
import { cn } from '@/lib/utils';
import { GitBranch, Target, Users, BarChart3, CheckCircle2, ChevronRight, Copy, Download, Plus, Trash2 } from 'lucide-react';

interface ABStep {
  id: string;
  label: string;
  done: boolean;
}

interface Variant {
  id: string;
  name: string;
  budget: number;
  channel: string;
  audience: string;
  creative: string;
}

export function ABWizardPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [variants, setVariants] = useState<Variant[]>([
    { id: 'A', name: '对照组', budget: 500_000, channel: 'Meta Feed', audience: '25-34 女性', creative: 'summer_v3.mp4' },
    { id: 'B', name: '实验组', budget: 500_000, channel: '抖音信息流', audience: '18-30 潮流', creative: '618_promo.mp4' },
  ]);

  const steps: ABStep[] = [
    { id: 'goal', label: '设定目标', done: currentStep > 1 },
    { id: 'variants', label: '配置变体', done: currentStep > 2 },
    { id: 'sample', label: '样本量计算', done: currentStep > 3 },
    { id: 'review', label: '评审发布', done: currentStep > 4 },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">A/B 测试向导</h1>
          <p className="text-sm text-muted-foreground mt-1">科学设计对照实验，验证投放策略有效性</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <Copy className="size-4" /> 复制方案
          </button>
          <button className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg">
            <Download className="size-4" /> 导出测试计划
          </button>
        </div>
      </div>

      {/* Step progress */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          {steps.map((step, idx) => (
            <div key={step.id} className="flex items-center gap-3">
              <div className={cn(
                'size-10 rounded-full flex items-center justify-center text-sm font-bold transition-all',
                step.done ? 'bg-success text-white' : currentStep === idx + 1 ? 'bg-primary text-white ring-4 ring-primary/20' : 'bg-muted text-muted-foreground',
              )}>
                {step.done ? <CheckCircle2 className="size-5" /> : idx + 1}
              </div>
              <span className={cn('text-sm font-medium', step.done ? 'text-success' : currentStep === idx + 1 ? 'text-foreground' : 'text-muted-foreground')}>
                {step.label}
              </span>
              {idx < steps.length - 1 && <div className="w-12 h-0.5 bg-muted mx-2" />}
            </div>
          ))}
        </div>

        {/* Step content */}
        {currentStep === 1 && (
          <div className="space-y-4 max-w-xl">
            <div>
              <label className="text-sm font-medium mb-1 block">实验名称</label>
              <input className="w-full h-10 px-3 rounded-lg border border-border text-sm" defaultValue="夏季新品投放 A/B Test" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">核心指标</label>
              <select className="w-full h-10 px-3 rounded-lg border border-border text-sm bg-card">
                <option>转化率 (CVR)</option>
                <option>点击率 (CTR)</option>
                <option>ROAS</option>
                <option>品牌 recall</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">最小可检测效应</label>
              <div className="flex items-center gap-2">
                <input className="w-24 h-10 px-3 rounded-lg border border-border text-sm" defaultValue="10" />
                <span className="text-sm text-muted-foreground">%</span>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">置信水平</label>
              <select className="w-full h-10 px-3 rounded-lg border border-border text-sm bg-card">
                <option>95% (标准)</option>
                <option>90%</option>
                <option>99%</option>
              </select>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-4">
            {variants.map((v, idx) => (
              <div key={v.id} className="p-4 rounded-lg border border-border hover:border-primary/30 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold">变体 {v.id} — {v.name}</span>
                  {variants.length > 2 && (
                    <button onClick={() => setVariants(variants.filter((x) => x.id !== v.id))}
                      className="text-xs text-destructive hover:underline"><Trash2 className="size-3 inline" /> 移除</button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground">预算</label>
                    <input className="w-full h-9 px-3 rounded-lg border border-border text-sm" value={v.budget}
                      onChange={(e) => setVariants(variants.map((x) => x.id === v.id ? { ...x, budget: Number(e.target.value) } : x))} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">渠道</label>
                    <input className="w-full h-9 px-3 rounded-lg border border-border text-sm" value={v.channel}
                      onChange={(e) => setVariants(variants.map((x) => x.id === v.id ? { ...x, channel: e.target.value } : x))} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">人群</label>
                    <input className="w-full h-9 px-3 rounded-lg border border-border text-sm" value={v.audience}
                      onChange={(e) => setVariants(variants.map((x) => x.id === v.id ? { ...x, audience: e.target.value } : x))} />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">创意素材</label>
                    <input className="w-full h-9 px-3 rounded-lg border border-border text-sm" value={v.creative}
                      onChange={(e) => setVariants(variants.map((x) => x.id === v.id ? { ...x, creative: e.target.value } : x))} />
                  </div>
                </div>
              </div>
            ))}
            <button onClick={() => setVariants([...variants, { id: String.fromCharCode(67 + variants.length - 2), name: `实验组 ${variants.length}`, budget: 500_000, channel: '', audience: '', creative: '' }])}
              className="flex items-center gap-2 px-4 py-2 text-sm border-2 border-dashed border-border rounded-lg hover:border-primary/30 text-muted-foreground hover:text-primary transition-colors">
              <Plus className="size-4" /> 添加变体
            </button>
          </div>
        )}

        {currentStep === 3 && (
          <div className="max-w-lg space-y-4">
            <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
              <p className="text-sm font-medium">推荐样本量</p>
              <p className="text-2xl font-bold text-primary mt-1">每组 12,400</p>
              <p className="text-xs text-muted-foreground mt-1">基于 10% MDE、95% 置信水平、80% 统计功效计算</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: '预计测试周期', value: '14 天' },
                { label: '每组预算需求', value: '¥500,000' },
                { label: '日均流量需求', value: '~886/组' },
                { label: '预期可检测效应', value: '≥10% 提升' },
              ].map((item) => (
                <div key={item.label} className="p-3 rounded-lg bg-muted/30 border border-border">
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className="text-sm font-semibold mt-0.5">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentStep >= 4 && (
          <div className="text-center py-8">
            <CheckCircle2 className="size-16 text-success mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">方案已就绪</h3>
            <p className="text-sm text-muted-foreground mb-4">A/B 测试方案已生成，可导出为可执行测试计划卡片</p>
            <button className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg">
              <Download className="size-4 inline mr-1" /> 导出测试计划
            </button>
          </div>
        )}
      </div>

      {/* Navigation buttons */}
      <div className="flex items-center justify-between">
        <button
          disabled={currentStep === 1}
          onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
          className={cn('px-4 py-2 text-sm border border-border rounded-lg', currentStep === 1 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-muted')}
        >上一步</button>
        <span className="text-xs text-muted-foreground">步骤 {currentStep} / 4</span>
        <button
          onClick={() => setCurrentStep(Math.min(4, currentStep + 1))}
          className="flex items-center gap-1 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
        >
          {currentStep === 4 ? '完成' : '下一步'} {currentStep < 4 && <ChevronRight className="size-4" />}
        </button>
      </div>
    </div>
  );
}
