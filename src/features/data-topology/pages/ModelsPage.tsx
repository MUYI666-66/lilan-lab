import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Box, Cpu, BarChart3, GitBranch, RefreshCw, CheckCircle2, AlertTriangle, Clock, Play, Eye, Settings2, Layers } from 'lucide-react';

const models = [
  { id: 1, name: '归因模型 v3.2', type: 'attribution', status: 'active', algorithm: 'Shapley Value + Markov Chain', accuracy: '0.86', lastTrained: '2026-05-18', dataSize: '4.2M', features: 24, owner: '数据科学组' },
  { id: 2, name: '情感分类器 v2.1', type: 'nlp', status: 'active', algorithm: 'BERT + Fine-tuned', accuracy: '0.92', lastTrained: '2026-05-15', dataSize: '12M', features: 768, owner: 'NLP 组' },
  { id: 3, name: '异常检测模型 v1.5', type: 'anomaly', status: 'active', algorithm: 'Isolation Forest + LSTM', accuracy: '0.81', lastTrained: '2026-05-20', dataSize: '8.6M', features: 18, owner: '数据科学组' },
  { id: 4, name: '预算优化模型 v2.0', type: 'optimization', status: 'training', algorithm: 'Reinforcement Learning', accuracy: '—', lastTrained: '训练中', dataSize: '6.1M', features: 32, owner: '算法组' },
  { id: 5, name: '用户分群模型 v1.8', type: 'segmentation', status: 'active', algorithm: 'K-Means + GMM', accuracy: '0.78', lastTrained: '2026-05-10', dataSize: '15M', features: 12, owner: '用户增长组' },
  { id: 6, name: '创意评分模型 v1.0', type: 'scoring', status: 'retired', algorithm: 'XGBoost', accuracy: '0.72', lastTrained: '2026-04-20', dataSize: '2.3M', features: 8, owner: '创意组' },
];

const statusConfig = {
  active: { color: 'text-success bg-success/10', icon: CheckCircle2, label: '生产中' },
  training: { color: 'text-warning bg-warning/10', icon: RefreshCw, label: '训练中' },
  retired: { color: 'text-muted-foreground bg-muted/50', icon: Clock, label: '已退役' },
};

const typeConfig = {
  attribution: 'bg-purple-50 text-purple-600',
  nlp: 'bg-blue-50 text-blue-600',
  anomaly: 'bg-red-50 text-red-600',
  optimization: 'bg-green-50 text-green-600',
  segmentation: 'bg-orange-50 text-orange-600',
  scoring: 'bg-cyan-50 text-cyan-600',
};

export function ModelsPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">模型管理</h1>
          <p className="text-sm text-muted-foreground mt-1">机器学习模型注册、版本追踪、训练状态与效果评估</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90">
          <Box className="size-4" /> 注册模型
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {models.map((m) => {
          const st = statusConfig[m.status];
          const StatusIcon = st.icon;
          return (
            <div key={m.id} className={cn('bg-card border rounded-xl p-5 hover:shadow-sm transition-shadow', m.status === 'retired' ? 'opacity-60' : 'border-border')}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Cpu className="size-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">{m.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={cn('text-xs px-1.5 py-0.5 rounded-full', typeConfig[m.type])}>{m.type}</span>
                      <span className={cn('inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full', st.color)}>
                        <StatusIcon className="size-3" />{st.label}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button className="p-1.5 rounded-md hover:bg-muted"><Eye className="size-4 text-muted-foreground" /></button>
                  <button className="p-1.5 rounded-md hover:bg-muted"><Settings2 className="size-4 text-muted-foreground" /></button>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 text-xs">
                <div className="p-2 rounded bg-muted/30 text-center">
                  <p className="text-muted-foreground">算法</p>
                  <p className="font-medium mt-0.5">{m.algorithm}</p>
                </div>
                <div className="p-2 rounded bg-muted/30 text-center">
                  <p className="text-muted-foreground">准确率</p>
                  <p className="font-medium mt-0.5">{m.accuracy}</p>
                </div>
                <div className="p-2 rounded bg-muted/30 text-center">
                  <p className="text-muted-foreground">特征数</p>
                  <p className="font-medium mt-0.5">{m.features}</p>
                </div>
                <div className="p-2 rounded bg-muted/30 text-center">
                  <p className="text-muted-foreground">数据量</p>
                  <p className="font-medium mt-0.5">{m.dataSize}</p>
                </div>
              </div>

              <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
                <span>最近训练: {m.lastTrained}</span>
                <span>负责人: {m.owner}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
