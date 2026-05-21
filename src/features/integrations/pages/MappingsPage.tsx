import { useState } from 'react';
import { ArrowLeftRight, Save, Plus, Trash2, GripVertical, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const mockFields = [
  { source: 'campaign_name', sourceLabel: '活动名称', target: 'name', targetLabel: '活动名', mapped: true },
  { source: 'budget_amount', sourceLabel: '预算金额', target: 'budget.planned', targetLabel: '预算.计划', mapped: true },
  { source: 'start_date', sourceLabel: '开始日期', target: 'startDate', targetLabel: '开始日期', mapped: true },
  { source: 'end_date', sourceLabel: '结束日期', target: 'endDate', targetLabel: '结束日期', mapped: true },
  { source: 'ad_status', sourceLabel: '广告状态', target: '', targetLabel: '', mapped: false },
  { source: 'bid_strategy', sourceLabel: '出价策略', target: '', targetLabel: '', mapped: false },
  { source: 'creative_url', sourceLabel: '创意 URL', target: '', targetLabel: '', mapped: false },
];

export function MappingsPage() {
  const [fields, setFields] = useState(mockFields);
  const [selectedSource, setSelectedSource] = useState('google_ads');

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">字段映射</h1>
          <p className="text-sm text-muted-foreground mt-1">配置第三方平台字段与系统标准字段的映射关系</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg">
          <Save className="size-4" /> 保存映射
        </button>
      </div>

      {/* Provider selector */}
      <div className="flex items-center gap-2">
        {[
          { id: 'google_ads', label: 'Google Ads' },
          { id: 'meta_ads', label: 'Meta Ads' },
          { id: 'ga4', label: 'GA4' },
          { id: 'crm', label: 'CRM (HubSpot)' },
        ].map((p) => (
          <button
            key={p.id}
            onClick={() => setSelectedSource(p.id)}
            className={cn('px-4 py-2 text-sm rounded-lg border transition-colors',
              selectedSource === p.id ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:bg-muted',
            )}
          >{p.label}</button>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-4">源字段 → 目标字段映射 (Google Ads)</h3>
        <div className="space-y-2">
          {fields.map((field, idx) => (
            <div key={field.source} className={cn('flex items-center gap-4 p-3 rounded-lg border',
              field.mapped ? 'border-success/30 bg-success/5' : 'border-border bg-muted/20',
            )}>
              <GripVertical className="size-4 text-muted-foreground shrink-0" />
              <div className="flex-1 grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground w-20">源字段:</span>
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded">{field.source}</code>
                  <span className="text-xs text-muted-foreground">({field.sourceLabel})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground w-20">目标字段:</span>
                  {field.mapped ? (
                    <>
                      <code className="text-xs font-mono bg-success/10 text-success px-2 py-1 rounded">{field.target}</code>
                      <span className="text-xs text-success">({field.targetLabel})</span>
                      <Check className="size-3 text-success" />
                    </>
                  ) : (
                    <select className="text-xs border border-border rounded px-2 py-1 bg-card">
                      <option>选择目标字段...</option>
                      <option>name</option>
                      <option>budget.planned</option>
                      <option>startDate</option>
                      <option>endDate</option>
                    </select>
                  )}
                </div>
              </div>
              <button className="p-1 rounded hover:bg-muted shrink-0"><Trash2 className="size-3.5 text-muted-foreground" /></button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-muted/30 border border-border text-xs text-muted-foreground">
        <ArrowLeftRight className="size-4" />
        已映射 <strong className="text-foreground">{fields.filter((f) => f.mapped).length}</strong> / {fields.length} 个字段 · 修改后点击"保存映射"生效
      </div>
    </div>
  );
}
