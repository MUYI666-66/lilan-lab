import { useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import {
  Siren, Bell, BellOff, CheckCircle2, Building2, RefreshCw, AlertTriangle,
  TrendingUp, XCircle, Info, BarChart3,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { fetchAlerts, fetchProvinces, generateAlerts, acknowledgeAlert, resolveAlert } from '@/services/brandMonitorApi';
import type { Alert, Province } from '@/types/brandMonitor';

const TIER_CONFIG: Record<string, { label: string; color: string; icon: any; bar: string; desc: string }> = {
  red: { label: '红色预警', color: 'bg-red-100 text-red-700 border-red-200', icon: Siren, bar: '#DC2626', desc: '≥300 或任一严重case' },
  orange: { label: '橙色预警', color: 'bg-orange-100 text-orange-700 border-orange-200', icon: AlertTriangle, bar: '#EA580C', desc: '180–299 或高危≥3' },
  yellow: { label: '黄色预警', color: 'bg-yellow-100 text-yellow-700 border-yellow-200', icon: Bell, bar: '#D97706', desc: '80–179' },
  blue: { label: '蓝色预警', color: 'bg-blue-100 text-blue-700 border-blue-200', icon: BellOff, bar: '#2563EB', desc: '<80' },
};

const SEV_LABEL: Record<string, string> = { critical: '严重', high: '高', medium: '中', low: '低' };
const CHAN_LABEL: Record<string, string> = {
  ecommerce: '电商', social: '社媒', offline: '线下', live: '直播', tv: '电视',
};

export function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterLevel, setFilterLevel] = useState('');
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (filterLevel) params.level = filterLevel;
    fetchAlerts(params).then(setAlerts).finally(() => setLoading(false));
  }, [filterLevel]);

  useEffect(() => {
    load();
    fetchProvinces().then(setProvinces).catch(() => {});
  }, [load]);

  const handleGenerate = async () => {
    await generateAlerts();
    load();
  };

  const handleAcknowledge = async (id: string) => {
    await acknowledgeAlert(id);
    load();
  };

  const handleResolve = async (id: string) => {
    await resolveAlert(id);
    load();
    if (selectedAlert?.alert_id === id) setSelectedAlert(null);
  };

  const provinceMap = new Map(provinces.map(p => [p.province_id, p]));
  const tierCounts: Record<string, number> = { red: 0, orange: 0, yellow: 0, blue: 0 };
  alerts.forEach(a => { if (a.level in tierCounts) tierCounts[a.level]++; });
  const chartData = Object.entries(tierCounts).map(([k, v]) => ({
    name: TIER_CONFIG[k]?.label, count: v, fill: TIER_CONFIG[k]?.bar,
  }));

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">分级预警管理</h1>
          <p className="text-sm text-muted-foreground mt-1">各省公司四色预警 · 红/橙/黄/蓝分级管理 · 基于省级季度风险分公式</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleGenerate} className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90">
            <RefreshCw className="size-4" /> 重新生成预警
          </button>
        </div>
      </div>

      {/* Tier Summary with Thresholds */}
      <div className="grid grid-cols-4 gap-4">
        {Object.entries(TIER_CONFIG).map(([key, cfg]) => {
          const Icon = cfg.icon;
          return (
            <div key={key} className={cn('border rounded-xl p-4', cfg.color)}>
              <div className="flex items-center gap-2">
                <Icon className="size-4" />
                <span className="text-xs font-semibold">{cfg.label}</span>
              </div>
              <p className="text-2xl font-bold mt-2">{tierCounts[key]}</p>
              <p className="text-[10px] mt-0.5 opacity-70">阈值: {cfg.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Chart */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <Info className="size-4 text-primary" /> 预警分布
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis fontSize={12} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {/* Threshold Reference */}
          <div className="mt-4 pt-3 border-t border-border space-y-1">
            <p className="text-xs text-muted-foreground font-medium mb-1">评分阈值说明</p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="size-2 rounded-full bg-[#DC2626]" />
              风险分 ≥ 300 或存在严重case → 红色
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="size-2 rounded-full bg-[#EA580C]" />
              风险分 180–299 或高危≥3起 → 橙色
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="size-2 rounded-full bg-[#D97706]" />
              风险分 80–179 → 黄色
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="size-2 rounded-full bg-[#2563EB]" />
              风险分 &lt; 80 → 蓝色
            </div>
          </div>
        </div>

        {/* Alert List */}
        <div className="col-span-2 bg-card border border-border rounded-xl overflow-hidden">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold">活跃预警列表</h3>
            <select
              className="text-xs border border-border rounded-lg px-2 py-1 bg-transparent"
              value={filterLevel}
              onChange={e => setFilterLevel(e.target.value)}
            >
              <option value="">全部等级</option>
              <option value="red">红色</option>
              <option value="orange">橙色</option>
              <option value="yellow">黄色</option>
              <option value="blue">蓝色</option>
            </select>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left p-3 font-medium">等级</th>
                <th className="text-left p-3 font-medium">省份</th>
                <th className="text-left p-3 font-medium">标题</th>
                <th className="text-center p-3 font-medium">违规数</th>
                <th className="text-center p-3 font-medium">高/严重</th>
                <th className="text-center p-3 font-medium">风险分</th>
                <th className="text-center p-3 font-medium">状态</th>
                <th className="text-right p-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map(a => {
                const cfg = TIER_CONFIG[a.level];
                const prov = provinceMap.get(a.province_id);
                const score = a.triggered_by_json?.total_score;
                return (
                  <tr key={a.alert_id} className="border-b border-border/50 hover:bg-muted/20">
                    <td className="p-3">
                      <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', cfg?.color)}>
                        {cfg?.label}
                      </span>
                    </td>
                    <td className="p-3 font-medium">{prov?.name || a.province_id}</td>
                    <td className="p-3 max-w-[200px] truncate">{a.title}</td>
                    <td className="p-3 text-center">{a.violation_count}</td>
                    <td className="p-3 text-center font-medium text-destructive">{a.high_severity_count}</td>
                    <td className="p-3 text-center">
                      <span className={cn(
                        'text-xs font-bold',
                        (score ?? 0) >= 300 ? 'text-red-600' :
                        (score ?? 0) >= 180 ? 'text-orange-600' :
                        (score ?? 0) >= 80 ? 'text-yellow-600' : 'text-blue-600'
                      )}>
                        {score != null ? score : '—'}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span className={cn(
                        'text-xs px-2 py-0.5 rounded-full',
                        a.status === 'active' && 'bg-red-50 text-red-600',
                        a.status === 'acknowledged' && 'bg-yellow-50 text-yellow-600',
                        a.status === 'resolved' && 'bg-green-50 text-green-600',
                      )}>
                        {a.status === 'active' ? '活跃' : a.status === 'acknowledged' ? '已确认' : '已解除'}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedAlert(a)}
                          className="text-xs text-primary hover:underline"
                        >
                          详情
                        </button>
                        {a.status === 'active' && (
                          <button onClick={() => handleAcknowledge(a.alert_id)} className="text-xs text-blue-600 hover:underline">
                            确认
                          </button>
                        )}
                        {a.status !== 'resolved' && (
                          <button onClick={() => handleResolve(a.alert_id)} className="text-xs text-green-600 hover:underline">
                            解除
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {alerts.length === 0 && (
                <tr><td colSpan={8} className="p-6 text-center text-muted-foreground">
                  {loading ? '加载中...' : '暂无预警记录'}
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Alert Detail Modal */}
      {selectedAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/20" onClick={() => setSelectedAlert(null)} />
          <div className="relative bg-card border border-border rounded-xl p-6 w-[560px] max-h-[80vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">预警详情</h2>
              <button onClick={() => setSelectedAlert(null)} className="p-1 hover:bg-muted rounded">
                <XCircle className="size-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-muted-foreground">预警等级</p>
                <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', TIER_CONFIG[selectedAlert.level]?.color)}>
                  {TIER_CONFIG[selectedAlert.level]?.label}
                </span>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">省份</p>
                <p className="text-sm font-medium">{provinceMap.get(selectedAlert.province_id)?.name || selectedAlert.province_id}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">标题</p>
                <p className="text-sm">{selectedAlert.title}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">状态</p>
                <span className={cn('text-xs px-2 py-0.5 rounded-full',
                  selectedAlert.status === 'active' && 'bg-red-50 text-red-600',
                  selectedAlert.status === 'acknowledged' && 'bg-yellow-50 text-yellow-600',
                  selectedAlert.status === 'resolved' && 'bg-green-50 text-green-600',
                )}>
                  {selectedAlert.status === 'active' ? '活跃' : selectedAlert.status === 'acknowledged' ? '已确认' : '已解除'}
                </span>
              </div>
            </div>

            {selectedAlert.triggered_by_json && (
              <div className="border-t border-border pt-4 space-y-3">
                <p className="text-sm font-semibold flex items-center gap-2">
                  <BarChart3 className="size-4 text-primary" /> 评分详情
                </p>

                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-muted/30 rounded-lg p-3 text-center">
                    <p className="text-xs text-muted-foreground">综合风险分</p>
                    <p className={cn('text-2xl font-bold',
                      selectedAlert.triggered_by_json.total_score >= 300 ? 'text-red-600' :
                      selectedAlert.triggered_by_json.total_score >= 180 ? 'text-orange-600' :
                      selectedAlert.triggered_by_json.total_score >= 80 ? 'text-yellow-600' : 'text-blue-600'
                    )}>
                      {selectedAlert.triggered_by_json.total_score}
                    </p>
                  </div>
                  <div className="bg-muted/30 rounded-lg p-3 text-center">
                    <p className="text-xs text-muted-foreground">案件总数</p>
                    <p className="text-2xl font-bold">{selectedAlert.triggered_by_json.case_count}</p>
                  </div>
                  <div className="bg-muted/30 rounded-lg p-3 text-center">
                    <p className="text-xs text-muted-foreground">高危案件</p>
                    <p className="text-2xl font-bold text-destructive">{selectedAlert.triggered_by_json.high_critical_count}</p>
                  </div>
                </div>

                {/* Case Details Table */}
                {selectedAlert.triggered_by_json.case_details && selectedAlert.triggered_by_json.case_details.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">个案明细</p>
                    <div className="border border-border rounded-lg overflow-hidden">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b border-border bg-muted/30">
                            <th className="text-left p-2 font-medium">案件ID</th>
                            <th className="text-center p-2 font-medium">严重度</th>
                            <th className="text-center p-2 font-medium">渠道</th>
                            <th className="text-center p-2 font-medium">分数</th>
                            <th className="text-center p-2 font-medium">复发</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedAlert.triggered_by_json.case_details.map((c, i) => (
                            <tr key={c.violation_id || i} className="border-b border-border/50">
                              <td className="p-2 font-mono">{c.violation_id?.slice(0, 8)}</td>
                              <td className="p-2 text-center">
                                <span className="text-xs">{SEV_LABEL[c.severity] || c.severity}</span>
                              </td>
                              <td className="p-2 text-center">{CHAN_LABEL[c.channel] || c.channel}</td>
                              <td className="p-2 text-center font-mono font-bold">{c.case_score}</td>
                              <td className="p-2 text-center">
                                {c.recurrence ? (
                                  <span className="text-xs text-red-600 font-medium">是</span>
                                ) : (
                                  <span className="text-xs text-muted-foreground">否</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {selectedAlert.description && (
              <div className="border-t border-border pt-3">
                <p className="text-xs text-muted-foreground">说明</p>
                <p className="text-sm">{selectedAlert.description}</p>
              </div>
            )}

            <div className="flex gap-2 justify-end pt-2 border-t border-border">
              {selectedAlert.status === 'active' && (
                <button onClick={() => handleAcknowledge(selectedAlert.alert_id)} className="px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:opacity-90">确认预警</button>
              )}
              {selectedAlert.status !== 'resolved' && (
                <button onClick={() => handleResolve(selectedAlert.alert_id)} className="px-4 py-2 text-sm bg-green-500 text-white rounded-lg hover:opacity-90">解除预警</button>
              )}
              <button onClick={() => setSelectedAlert(null)} className="px-4 py-2 text-sm border border-border rounded-lg hover:bg-muted">关闭</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
