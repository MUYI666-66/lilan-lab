import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Database, ArrowRight, Server, Cloud, HardDrive, Share2, CheckCircle2, XCircle, Clock, AlertCircle } from 'lucide-react';

const nodes = [
  { id: 'source', label: '数据源', type: 'source', children: [
    { id: 's1', label: '广告平台 API', status: 'active', throughput: '1.2MB/s' },
    { id: 's2', label: '媒体监测 SDK', status: 'active', throughput: '0.8MB/s' },
    { id: 's3', label: '第三方 DMP', status: 'active', throughput: '0.5MB/s' },
    { id: 's4', label: 'CRM 系统', status: 'warning', throughput: '0.2MB/s' },
  ]},
  { id: 'ingest', label: '数据接入层', type: 'ingest', children: [
    { id: 'i1', label: 'Kafka 消息队列', status: 'active', throughput: '2.4MB/s' },
    { id: 'i2', label: 'Flink 流处理', status: 'active', throughput: '2.1MB/s' },
    { id: 'i3', label: 'API Gateway', status: 'active', throughput: '0.6MB/s' },
  ]},
  { id: 'storage', label: '数据存储层', type: 'storage', children: [
    { id: 'st1', label: 'ClickHouse OLAP', status: 'active', throughput: '' },
    { id: 'st2', label: 'PostgreSQL 元数据', status: 'active', throughput: '' },
    { id: 'st3', label: 'Redis 缓存', status: 'active', throughput: '' },
    { id: 'st4', label: 'MinIO 对象存储', status: 'warning', throughput: '' },
  ]},
  { id: 'compute', label: '分析计算层', type: 'compute', children: [
    { id: 'c1', label: 'Spark 批处理', status: 'active', throughput: '' },
    { id: 'c2', label: '归因模型引擎', status: 'active', throughput: '' },
    { id: 'c3', label: 'NLP 情感分析', status: 'error', throughput: '' },
    { id: 'c4', label: '异常检测引擎', status: 'active', throughput: '' },
  ]},
  { id: 'serve', label: '服务输出层', type: 'serve', children: [
    { id: 'sv1', label: 'BI Dashboard', status: 'active', throughput: '' },
    { id: 'sv2', label: '报表导出服务', status: 'active', throughput: '' },
    { id: 'sv3', label: '告警通知服务', status: 'active', throughput: '' },
  ]},
];

const typeConfig = {
  source: { color: 'border-blue-200 bg-blue-50/50', icon: Cloud, labelColor: 'bg-blue-100 text-blue-700' },
  ingest: { color: 'border-purple-200 bg-purple-50/50', icon: Share2, labelColor: 'bg-purple-100 text-purple-700' },
  storage: { color: 'border-green-200 bg-green-50/50', icon: HardDrive, labelColor: 'bg-green-100 text-green-700' },
  compute: { color: 'border-orange-200 bg-orange-50/50', icon: Server, labelColor: 'bg-orange-100 text-orange-700' },
  serve: { color: 'border-cyan-200 bg-cyan-50/50', icon: Database, labelColor: 'bg-cyan-100 text-cyan-700' },
};

const statusIcon = {
  active: <CheckCircle2 className="size-3 text-success" />,
  warning: <AlertCircle className="size-3 text-warning" />,
  error: <XCircle className="size-3 text-destructive" />,
};

export function FlowPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">数据流拓扑</h1>
          <p className="text-sm text-muted-foreground mt-1">端到端数据流可视化，从数据源到分析输出的全链路监控</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <div className="flex items-center gap-1"><CheckCircle2 className="size-3 text-success" />正常</div>
            <div className="flex items-center gap-1"><AlertCircle className="size-3 text-warning" />延迟</div>
            <div className="flex items-center gap-1"><XCircle className="size-3 text-destructive" />异常</div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {nodes.map((layer, i) => {
          const cfg = typeConfig[layer.type];
          const Icon = cfg.icon;
          return (
            <div key={layer.id}>
              <div className="flex items-center gap-3 mb-2">
                <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', cfg.labelColor)}>{layer.label}</span>
                {i < nodes.length - 1 && <ArrowRight className="size-4 text-muted-foreground" />}
              </div>
              <div className={cn('grid grid-cols-4 gap-3 p-4 rounded-xl border', cfg.color)}>
                {layer.children.map((child) => (
                  <div key={child.id} className="bg-card rounded-lg p-3 border border-border/50">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium">{child.label}</span>
                      {statusIcon[child.status]}
                    </div>
                    {child.throughput && (
                      <span className="text-xs text-muted-foreground">{child.throughput}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-4">全链路延迟</h3>
        <div className="flex items-center gap-2">
          {[
            { label: '采集延迟', value: '1.2s', color: 'bg-success' },
            { label: '处理延迟', value: '0.8s', color: 'bg-success' },
            { label: '写入延迟', value: '0.3s', color: 'bg-success' },
            { label: '查询延迟', value: '1.5s', color: 'bg-warning' },
            { label: '端到端', value: '3.8s', color: 'bg-primary' },
          ].map((l) => (
            <div key={l.label} className="flex-1 text-center p-3 rounded-lg bg-muted/20">
              <p className="text-xs text-muted-foreground mb-1">{l.label}</p>
              <p className="text-lg font-bold">{l.value}</p>
              <div className={cn('h-1 rounded-full mt-1', l.color)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
