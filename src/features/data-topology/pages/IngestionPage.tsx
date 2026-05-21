import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Database, RefreshCw, CheckCircle2, XCircle, Clock, AlertCircle, Play, Pause, BarChart3 } from 'lucide-react';

const ingestionJobs = [
  { id: 1, name: '巨量引擎-广告报表', source: '巨量引擎 API', type: 'ads', status: 'running', frequency: '每小时', lastRun: '14:25', nextRun: '15:25', records: '125K', latency: '1.2s', successRate: '99.8%' },
  { id: 2, name: '腾讯广告-投放数据', source: '腾讯广告 API', type: 'ads', status: 'running', frequency: '每小时', lastRun: '14:20', nextRun: '15:20', records: '98K', latency: '0.9s', successRate: '99.5%' },
  { id: 3, name: '微博舆情全量抓取', source: '微博 API', type: 'social', status: 'running', frequency: '每30分钟', lastRun: '14:50', nextRun: '15:20', records: '340K', latency: '3.2s', successRate: '97.2%' },
  { id: 4, name: '小红书笔记采集', source: '小红书 API', type: 'social', status: 'running', frequency: '每小时', lastRun: '14:30', nextRun: '15:30', records: '56K', latency: '5.1s', successRate: '95.8%' },
  { id: 5, name: 'CRM 客户数据同步', source: 'CRM 系统', type: 'crm', status: 'paused', frequency: '每天', lastRun: '05/20 23:00', nextRun: '暂停中', records: '2.1M', latency: '28s', successRate: '100%' },
  { id: 6, name: 'DMP 人群包同步', source: '第三方 DMP', type: 'dmp', status: 'failed', frequency: '每4小时', lastRun: '12:00', nextRun: '重试中', records: '890K', latency: '—', successRate: '85.3%' },
  { id: 7, name: '抖音短视频数据', source: '抖音开放平台', type: 'social', status: 'running', frequency: '每小时', lastRun: '14:45', nextRun: '15:45', records: '210K', latency: '2.4s', successRate: '98.1%' },
  { id: 8, name: '竞品监测数据', source: '第三方监测', type: 'monitor', status: 'running', frequency: '每6小时', lastRun: '12:00', nextRun: '18:00', records: '45K', latency: '8.3s', successRate: '99.0%' },
];

const statusConfig = {
  running: { color: 'text-success bg-success/10', icon: Play, label: '运行中' },
  paused: { color: 'text-warning bg-warning/10', icon: Pause, label: '已暂停' },
  failed: { color: 'text-destructive bg-destructive/10', icon: XCircle, label: '失败' },
};

const typeConfig = {
  ads: 'bg-blue-50 text-blue-600',
  social: 'bg-purple-50 text-purple-600',
  crm: 'bg-green-50 text-green-600',
  dmp: 'bg-orange-50 text-orange-600',
  monitor: 'bg-cyan-50 text-cyan-600',
};

export function IngestionPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">采集状态</h1>
          <p className="text-sm text-muted-foreground mt-1">数据采集任务调度、执行状态与采集质量监控</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <RefreshCw className="size-4" /> 全部触发
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '总任务数', value: '8', sub: '6 运行中' },
          { label: '今日采集量', value: '3.7M', sub: '记录' },
          { label: '平均延迟', value: '2.1s', sub: '较昨日 -0.3s' },
          { label: '总成功率', value: '97.5%', sub: '较上周 +0.8%' },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="text-2xl font-bold mt-1">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-4 font-medium">任务名称</th>
              <th className="text-left p-4 font-medium">数据源</th>
              <th className="text-left p-4 font-medium">类型</th>
              <th className="text-left p-4 font-medium">状态</th>
              <th className="text-left p-4 font-medium">频率</th>
              <th className="text-left p-4 font-medium">最近执行</th>
              <th className="text-right p-4 font-medium">采集量</th>
              <th className="text-right p-4 font-medium">延迟</th>
              <th className="text-right p-4 font-medium">成功率</th>
            </tr>
          </thead>
          <tbody>
            {ingestionJobs.map((j) => {
              const st = statusConfig[j.status];
              const StatusIcon = st.icon;
              return (
                <tr key={j.id} className="border-b border-border/50 hover:bg-muted/20">
                  <td className="p-4 font-medium">{j.name}</td>
                  <td className="p-4 text-xs text-muted-foreground">{j.source}</td>
                  <td className="p-4">
                    <span className={cn('text-xs px-2 py-0.5 rounded-full', typeConfig[j.type])}>{j.type}</span>
                  </td>
                  <td className="p-4">
                    <span className={cn('inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full', st.color)}>
                      <StatusIcon className="size-3" />{st.label}
                    </span>
                  </td>
                  <td className="p-4 text-xs text-muted-foreground">{j.frequency}</td>
                  <td className="p-4 text-xs text-muted-foreground">{j.lastRun}</td>
                  <td className="p-4 text-right font-mono text-xs">{j.records}</td>
                  <td className="p-4 text-right font-mono text-xs">{j.latency}</td>
                  <td className="p-4 text-right font-mono text-xs">{j.successRate}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
