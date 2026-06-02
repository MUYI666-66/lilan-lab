import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Server, Cpu, HardDrive, Wifi, Activity, CheckCircle2, XCircle, AlertCircle, Clock, RefreshCw, Globe } from 'lucide-react';
import { mockOpsData } from '@/mocks/data';

const services = [
  { id: 1, name: 'API Gateway', type: 'core', status: 'healthy', uptime: '99.99%', latency: '12ms', load: '32%', version: 'v3.2.1', lastDeploy: '2026-05-15' },
  { id: 2, name: 'ClickHouse OLAP', type: 'database', status: 'healthy', uptime: '99.95%', latency: '45ms', load: '58%', version: '24.3', lastDeploy: '2026-05-10' },
  { id: 3, name: 'PostgreSQL', type: 'database', status: 'healthy', uptime: '99.98%', latency: '8ms', load: '22%', version: '16.2', lastDeploy: '2026-04-20' },
  { id: 4, name: 'Redis Cluster', type: 'cache', status: 'healthy', uptime: '99.97%', latency: '2ms', load: '41%', version: '7.2', lastDeploy: '2026-05-01' },
  { id: 5, name: 'Kafka 消息队列', type: 'mq', status: 'degraded', uptime: '99.82%', latency: '120ms', load: '78%', version: '3.6', lastDeploy: '2026-04-15' },
  { id: 6, name: 'Spark 批处理', type: 'compute', status: 'healthy', uptime: '99.90%', latency: '—', load: '65%', version: '3.5', lastDeploy: '2026-05-05' },
  { id: 7, name: 'NLP 情感分析服务', type: 'ai', status: 'healthy', uptime: '99.85%', latency: '200ms', load: '45%', version: 'v2.1.0', lastDeploy: '2026-05-18' },
  { id: 8, name: 'MinIO 对象存储', type: 'storage', status: 'down', uptime: '95.20%', latency: '—', load: '—', version: '2024-01', lastDeploy: '2026-01-10' },
];

const statusConfig: Record<string, { color: string; icon: typeof CheckCircle2; label: string; dot: string }> = {
  healthy: { color: 'text-success bg-success/10', icon: CheckCircle2, label: '正常', dot: 'bg-success' },
  degraded: { color: 'text-warning bg-warning/10', icon: AlertCircle, label: '降级', dot: 'bg-warning' },
  down: { color: 'text-destructive bg-destructive/10', icon: XCircle, label: '故障', dot: 'bg-destructive' },
};

const typeIcon: Record<string, React.ReactNode> = {
  core: <Server className="size-4" />, database: <HardDrive className="size-4" />, cache: <Cpu className="size-4" />,
  mq: <Wifi className="size-4" />, compute: <Cpu className="size-4" />, ai: <Activity className="size-4" />, storage: <HardDrive className="size-4" />,
};

const typeLabel: Record<string, string> = {
  core: '核心服务', database: '数据库', cache: '缓存', mq: '消息队列', compute: '计算引擎', ai: 'AI 服务', storage: '对象存储',
};

export function StatusPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">系统状态</h1>
          <p className="text-sm text-muted-foreground mt-1">全系统服务健康状态监控，实时可用性大盘</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <RefreshCw className="size-4" /> 刷新
          </button>
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <Globe className="size-4" /> 公开页面
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '服务总数', value: services.length, sub: '' },
          { label: '健康服务', value: services.filter(s => s.status === 'healthy').length, sub: '', color: 'text-success' },
          { label: '降级服务', value: services.filter(s => s.status === 'degraded').length, sub: 'Kafka', color: 'text-warning' },
          { label: '故障服务', value: services.filter(s => s.status === 'down').length, sub: 'MinIO', color: 'text-destructive' },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className={cn('text-2xl font-bold mt-1', s.color)}>{s.value}</p>
            {s.sub && <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {services.map((svc) => {
          const st = statusConfig[svc.status];
          const StatusIcon = st.icon;
          return (
            <div key={svc.id} className={cn('bg-card border rounded-xl p-5', svc.status === 'down' ? 'border-destructive/40 bg-destructive/5' : svc.status === 'degraded' ? 'border-warning/40 bg-warning/5' : 'border-border')}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={cn('size-10 rounded-lg flex items-center justify-center', st.color)}>
                    {typeIcon[svc.type]}
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">{svc.name}</h3>
                    <span className="text-xs text-muted-foreground">{typeLabel[svc.type]} · {svc.version}</span>
                  </div>
                </div>
                <span className={cn('inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full', st.color)}>
                  <StatusIcon className="size-3" />{st.label}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-xs">
                {[
                  { label: '可用率', value: svc.uptime },
                  { label: '延迟', value: svc.latency },
                  { label: '负载', value: svc.load },
                  { label: '最近部署', value: svc.lastDeploy },
                ].map((m) => (
                  <div key={m.label} className="p-2 rounded bg-muted/30 text-center">
                    <p className="text-muted-foreground">{m.label}</p>
                    <p className="font-medium mt-0.5">{m.value}</p>
                  </div>
                ))}
              </div>
              {svc.status !== 'healthy' && (
                <div className={cn('mt-3 p-2 rounded text-xs flex items-center gap-2', svc.status === 'down' ? 'bg-destructive/10 text-destructive' : 'bg-warning/10 text-warning')}>
                  <AlertCircle className="size-3" />
                  {svc.status === 'down' ? '服务不可用，需立即处理' : '性能下降，建议扩容或排查'}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
