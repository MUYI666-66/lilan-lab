import { useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import {
  ClipboardCheck, CheckCircle2, Clock, AlertTriangle, XCircle, RefreshCw,
  Building2, Calendar, User, Filter,
} from 'lucide-react';
import { fetchRectifications, fetchProvinces, verifyRectification } from '@/services/brandMonitorApi';
import type { Rectification, Province } from '@/types/brandMonitor';

const STATUS_CONFIG = {
  pending: { label: '待整改', color: 'bg-gray-100 text-gray-700', icon: Clock },
  in_progress: { label: '整改中', color: 'bg-blue-100 text-blue-700', icon: AlertTriangle },
  submitted: { label: '已提交', color: 'bg-yellow-100 text-yellow-700', icon: ClipboardCheck },
  verified: { label: '已验证', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  overdue: { label: '已逾期', color: 'bg-red-100 text-red-700', icon: XCircle },
};

export function RectificationsPage() {
  const [items, setItems] = useState<Rectification[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (filterStatus) params.status = filterStatus;
    fetchRectifications(params).then(setItems).finally(() => setLoading(false));
  }, [filterStatus]);

  useEffect(() => {
    load();
    fetchProvinces().then(setProvinces).catch(() => {});
  }, [load]);

  const handleVerify = async (rectId: string) => {
    await verifyRectification(rectId, 'admin');
    load();
  };

  const provinceMap = new Map(provinces.map(p => [p.province_id, p]));
  const stats = {
    total: items.length,
    pending: items.filter(i => i.status === 'pending').length,
    inProgress: items.filter(i => i.status === 'in_progress').length,
    verified: items.filter(i => i.status === 'verified').length,
    overdue: items.filter(i => i.status === 'overdue' || new Date(i.deadline) < new Date() && i.status !== 'verified').length,
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">整改跟踪</h1>
          <p className="text-sm text-muted-foreground mt-1">整改任务分配 · 进度跟踪 · 复检验收 · 闭环归档</p>
        </div>
        <button onClick={load} className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
          <RefreshCw className="size-4" /> 刷新
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-5 gap-4">
        {[
          { label: '总数', value: stats.total, color: '' },
          { label: '待整改', value: stats.pending, color: 'text-gray-600' },
          { label: '整改中', value: stats.inProgress, color: 'text-blue-600' },
          { label: '已验证', value: stats.verified, color: 'text-green-600' },
          { label: '已逾期', value: stats.overdue, color: 'text-destructive' },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4 text-center">
            <p className={cn('text-2xl font-bold', s.color)}>{s.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex items-center gap-3 p-3 bg-card border border-border rounded-xl">
        <Filter className="size-4 text-muted-foreground" />
        <select
          className="text-sm border border-border rounded-lg px-3 py-1.5 bg-transparent"
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
        >
          <option value="">全部状态</option>
          <option value="pending">待整改</option>
          <option value="in_progress">整改中</option>
          <option value="submitted">已提交</option>
          <option value="verified">已验证</option>
          <option value="overdue">已逾期</option>
        </select>
      </div>

      {/* Rectification Cards */}
      <div className="grid grid-cols-2 gap-4">
        {items.map(r => {
          const st = STATUS_CONFIG[r.status] || STATUS_CONFIG.pending;
          const StatusIcon = st.icon;
          const prov = provinceMap.get(r.assigned_to);
          const isOverdue = new Date(r.deadline) < new Date() && r.status !== 'verified';
          return (
            <div key={r.rect_id} className={cn(
              'bg-card border border-border rounded-xl p-5 space-y-3',
              isOverdue && 'border-destructive/30 bg-destructive/5',
            )}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', st.color)}>
                      <StatusIcon className="size-3 inline mr-1" />{st.label}
                    </span>
                    {isOverdue && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-medium">已逾期</span>
                    )}
                  </div>
                  <p className="font-medium mt-2">{r.action_required}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Building2 className="size-3" />
                  {prov?.name || r.assigned_to}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="size-3" />
                  截止: {r.deadline?.slice(0, 10)}
                </span>
                <span className="flex items-center gap-1">
                  <User className="size-3" />
                  违规ID: {r.violation_id?.slice(0, 8)}
                </span>
              </div>

              {r.status !== 'verified' && (
                <div className="flex gap-2 pt-2 border-t border-border">
                  <button
                    onClick={() => handleVerify(r.rect_id)}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs bg-green-500 text-white rounded-lg hover:opacity-90"
                  >
                    <CheckCircle2 className="size-3" /> 验收通过
                  </button>
                </div>
              )}
              {r.verified_at && (
                <p className="text-xs text-green-600">验证时间: {r.verified_at?.slice(0, 16)} | 验证人: {r.verified_by || '系统'}</p>
              )}
            </div>
          );
        })}
        {items.length === 0 && (
          <div className="col-span-2 p-12 text-center text-muted-foreground">
            {loading ? '加载中...' : '暂无整改任务'}
          </div>
        )}
      </div>
    </div>
  );
}
