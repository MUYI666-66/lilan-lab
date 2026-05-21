import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Calendar, Clock, Database, AlertCircle, CheckCircle2, Trash2, Shield, Download } from 'lucide-react';

const retentionPolicies = [
  { id: 1, dataType: '广告投放数据', category: '业务数据', retention: '3 年', currentSize: '2.3 TB', oldestRecord: '2023-01-15', nextPurge: '2026-01-15', status: 'compliant', autoPurge: true },
  { id: 2, dataType: '用户行为日志', category: '日志数据', retention: '1 年', currentSize: '4.8 TB', oldestRecord: '2024-06-01', nextPurge: '2025-12-01', status: 'compliant', autoPurge: true },
  { id: 3, dataType: '舆情采集原始数据', category: '原始数据', retention: '2 年', currentSize: '1.2 TB', oldestRecord: '2023-05-20', nextPurge: '2025-05-20', status: 'overdue', autoPurge: false },
  { id: 4, dataType: '归因分析结果', category: '分析数据', retention: '5 年', currentSize: '0.8 TB', oldestRecord: '2021-08-10', nextPurge: '2026-08-10', status: 'compliant', autoPurge: true },
  { id: 5, dataType: '合同与协议文件', category: '法务文件', retention: '10 年', currentSize: '0.3 TB', oldestRecord: '2018-03-01', nextPurge: '2028-03-01', status: 'compliant', autoPurge: false },
  { id: 6, dataType: '用户同意记录', category: '合规数据', retention: '永久', currentSize: '0.1 TB', oldestRecord: '2020-01-01', nextPurge: '无', status: 'compliant', autoPurge: false },
];

const statusConfig = {
  compliant: { color: 'text-success bg-success/10', icon: CheckCircle2, label: '合规' },
  overdue: { color: 'text-destructive bg-destructive/10', icon: AlertCircle, label: '待清理' },
};

export function RetentionPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">数据保留</h1>
          <p className="text-sm text-muted-foreground mt-1">数据生命周期管理，自动清理策略，保留合规检查</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
          <Download className="size-4" /> 导出策略
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '存储总量', value: '9.5 TB', sub: '含 0.8 TB 待清理' },
          { label: '数据策略数', value: '6', sub: '1 条逾期未执行' },
          { label: '下次自动清理', value: '2026-01-15', sub: '广告投放数据' },
          { label: '合规率', value: '83%', sub: '1 条策略待处理' },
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
              <th className="text-left p-4 font-medium">数据类型</th>
              <th className="text-left p-4 font-medium">分类</th>
              <th className="text-left p-4 font-medium">保留期限</th>
              <th className="text-right p-4 font-medium">当前存储</th>
              <th className="text-left p-4 font-medium">最早数据</th>
              <th className="text-left p-4 font-medium">下次清理</th>
              <th className="text-center p-4 font-medium">自动清理</th>
              <th className="text-center p-4 font-medium">状态</th>
              <th className="text-center p-4 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {retentionPolicies.map((p) => {
              const st = statusConfig[p.status];
              const StatusIcon = st.icon;
              return (
                <tr key={p.id} className={cn('border-b border-border/50 hover:bg-muted/20', p.status === 'overdue' && 'bg-destructive/5')}>
                  <td className="p-4 font-medium">{p.dataType}</td>
                  <td className="p-4"><span className="text-xs px-2 py-0.5 rounded-full bg-muted/50">{p.category}</span></td>
                  <td className="p-4 font-mono text-xs">{p.retention}</td>
                  <td className="p-4 text-right font-mono text-xs">{p.currentSize}</td>
                  <td className="p-4 text-xs text-muted-foreground">{p.oldestRecord}</td>
                  <td className="p-4 text-xs text-muted-foreground">{p.nextPurge}</td>
                  <td className="p-4 text-center">{p.autoPurge ? <CheckCircle2 className="size-4 text-success mx-auto" /> : <Clock className="size-4 text-muted-foreground mx-auto" />}</td>
                  <td className="p-4 text-center">
                    <span className={cn('inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full', st.color)}>
                      <StatusIcon className="size-3" />{st.label}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    {p.status === 'overdue' && (
                      <button className="text-xs text-destructive hover:underline flex items-center gap-1 justify-center mx-auto">
                        <Trash2 className="size-3" /> 立即清理
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
