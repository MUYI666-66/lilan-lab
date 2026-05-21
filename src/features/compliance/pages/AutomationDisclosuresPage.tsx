import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Cpu, Eye, Edit3, CheckCircle2, AlertCircle, Clock, Globe, Shield, FileText } from 'lucide-react';

const disclosures = [
  { id: 1, title: '广告定向推荐算法说明', scope: '个性化广告', status: 'published', lastUpdated: '2026-05-15', version: 'v2.3', language: 'zh-CN', reviewer: '法务-孙伟', url: '/disclosure/ad-targeting' },
  { id: 2, title: '自动出价系统逻辑说明', scope: '程序化购买', status: 'published', lastUpdated: '2026-04-20', version: 'v1.8', language: 'zh-CN', reviewer: '法务-孙伟', url: '/disclosure/auto-bidding' },
  { id: 3, title: '舆情情感分析模型说明', scope: '舆情监测', status: 'draft', lastUpdated: '2026-05-10', version: 'v1.0-draft', language: 'zh-CN', reviewer: '待审核', url: '' },
  { id: 4, title: '数据归因模型说明', scope: '效果评估', status: 'published', lastUpdated: '2026-03-01', version: 'v1.5', language: 'zh-CN', reviewer: '法务-孙伟', url: '/disclosure/attribution' },
  { id: 5, title: 'Automated Decision-Making Disclosure', scope: 'GDPR 合规', status: 'review', lastUpdated: '2026-05-01', version: 'v1.0-en', language: 'en-US', reviewer: '外部律师', url: '' },
];

const statusConfig = {
  published: { color: 'text-success bg-success/10', icon: CheckCircle2, label: '已发布' },
  draft: { color: 'text-warning bg-warning/10', icon: Edit3, label: '草稿' },
  review: { color: 'text-blue-500 bg-blue-50', icon: Eye, label: '审核中' },
};

export function AutomationDisclosuresPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">自动化说明</h1>
          <p className="text-sm text-muted-foreground mt-1">自动化决策系统的公开信息披露，满足合规监管要求</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90">
          <FileText className="size-4" /> 新建说明
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: '已发布说明', value: '3', sub: '覆盖 5 个自动化系统' },
          { label: '审核中', value: '1', sub: 'GDPR 英文版' },
          { label: '上次合规检查', value: '2026-05-01', sub: '下次: 2026-06-01' },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="text-2xl font-bold mt-1">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {disclosures.map((d) => {
          const st = statusConfig[d.status];
          const StatusIcon = st.icon;
          return (
            <div key={d.id} className={cn('bg-card border rounded-xl p-5 hover:shadow-sm transition-shadow', d.status === 'draft' ? 'border-dashed border-border' : 'border-border')}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Cpu className="size-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">{d.title}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs px-1.5 py-0.5 rounded-full bg-muted/50">{d.scope}</span>
                      <span className="text-xs text-muted-foreground">{d.language}</span>
                      <span className={cn('inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full', st.color)}>
                        <StatusIcon className="size-3" />{st.label}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {d.url && (
                    <button className="flex items-center gap-1 text-xs text-primary hover:underline px-2 py-1">
                      <Globe className="size-3" /> 查看
                    </button>
                  )}
                  <button className="p-1.5 rounded-md hover:bg-muted"><Edit3 className="size-4 text-muted-foreground" /></button>
                </div>
              </div>

              <div className="flex items-center gap-6 text-xs text-muted-foreground">
                <span>版本: <strong>{d.version}</strong></span>
                <span>最近更新: {d.lastUpdated}</span>
                <span>审核人: {d.reviewer}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
