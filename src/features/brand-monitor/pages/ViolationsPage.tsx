import { useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import {
  AlertTriangle, Filter, Search, Upload, Eye, FileText, XCircle, CheckCircle2,
  Clock, Building2, RefreshCw, Shield, BarChart3, ScanLine, Cpu, Fingerprint,
} from 'lucide-react';
import { fetchViolations, fetchProvinces, detectViolation, updateViolation, fetchBrands } from '@/services/brandMonitorApi';
import type { Violation, Province, BrandInfo, DetectionResult } from '@/types/brandMonitor';

const VIOLATION_TYPE_LABELS: Record<string, string> = {
  logo_impersonation: '标识冒用',
  logo_distortion: '标识变形或错用',
  fake_authorization: '伪造授权/官方身份',
  ad_law_risk: '广告法风险表述',
  offline_deviation: '线下标准执行偏差',
};

const SEV_BADGE: Record<string, string> = {
  critical: 'bg-red-100 text-red-700',
  high: 'bg-orange-100 text-orange-700',
  medium: 'bg-yellow-100 text-yellow-700',
  low: 'bg-blue-100 text-blue-700',
};
const RECT_BADGE: Record<string, string> = {
  pending: 'bg-gray-100 text-gray-700',
  in_progress: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  verified: 'bg-green-100 text-green-700',
};
const SEV_LABEL: Record<string, string> = { critical: '严重', high: '高', medium: '中', low: '低' };
const RECT_LABEL: Record<string, string> = { pending: '待整改', in_progress: '整改中', completed: '已完成', verified: '已验证' };
const CHANNEL_LABELS: Record<string, string> = {
  ecommerce: '电商', social: '社媒', offline: '线下', live: '直播', tv: '电视',
};

export function ViolationsPage() {
  const [violations, setViolations] = useState<Violation[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [brands, setBrands] = useState<BrandInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ severity: '', rectification_status: '', province_id: '' });
  const [selected, setSelected] = useState<Violation | null>(null);
  const [uploading, setUploading] = useState(false);
  const [detectionResult, setDetectionResult] = useState<DetectionResult | null>(null);
  const [showDetectionPanel, setShowDetectionPanel] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (filters.severity) params.severity = filters.severity;
    if (filters.rectification_status) params.rectification_status = filters.rectification_status;
    if (filters.province_id) params.province_id = filters.province_id;
    fetchViolations(params).then(setViolations).finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => {
    load();
    fetchProvinces().then(setProvinces).catch(() => {});
    fetchBrands().then(setBrands).catch(() => {});
  }, [load]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || brands.length === 0 || provinces.length === 0) return;
    setUploading(true);
    try {
      const result = await detectViolation(brands[0].brand_id, provinces[0].province_id, file);
      if (result.detection) {
        setDetectionResult(result.detection);
        setShowDetectionPanel(true);
      }
      load();
    } catch (err) {
      alert('检测失败: ' + (err as Error).message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRectifyUpdate = async (id: string, status: string) => {
    await updateViolation(id, { rectification_status: status as any });
    load();
    setSelected(null);
  };

  const provinceMap = new Map(provinces.map(p => [p.province_id, p]));

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">违规管理</h1>
          <p className="text-sm text-muted-foreground mt-1">品牌违规使用记录 · 审核确认 · 整改跟踪</p>
        </div>
        <div className="flex items-center gap-3">
          <label className={cn(
            'flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg cursor-pointer hover:opacity-90',
            uploading && 'opacity-50 pointer-events-none',
          )}>
            <Upload className="size-4" />
            {uploading ? '检测中...' : '上传检测'}
            <input type="file" accept="image/*,video/*" onChange={handleUpload} className="hidden" />
          </label>
          <button onClick={load} className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <RefreshCw className="size-4" /> 刷新
          </button>
        </div>
      </div>

      {/* Detection Result Panel */}
      {showDetectionPanel && detectionResult && (
        <div className="bg-card border border-border rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <ScanLine className="size-4 text-primary" /> 检测结果
            </h3>
            <button onClick={() => setShowDetectionPanel(false)} className="p-1 hover:bg-muted rounded">
              <XCircle className="size-4" />
            </button>
          </div>

          <div className="grid grid-cols-4 gap-4">
            <div className="bg-muted/30 rounded-lg p-3 text-center">
              <p className="text-xs text-muted-foreground">最终判定</p>
              <span className={cn(
                'text-sm font-bold mt-1 inline-block px-2 py-0.5 rounded-full',
                detectionResult.verdict === 'auto_violation' && 'bg-red-100 text-red-700',
                detectionResult.verdict === 'needs_review' && 'bg-yellow-100 text-yellow-700',
                detectionResult.verdict === 'auto_pass' && 'bg-green-100 text-green-700',
              )}>
                {detectionResult.verdict === 'auto_violation' ? '确认违规' :
                 detectionResult.verdict === 'needs_review' ? '需人工审核' : '通过'}
              </span>
            </div>
            <div className="bg-muted/30 rounded-lg p-3 text-center">
              <p className="text-xs text-muted-foreground">综合风险分</p>
              <p className={cn('text-xl font-bold mt-1',
                (detectionResult.final_risk_score ?? 0) >= 0.85 ? 'text-destructive' :
                (detectionResult.final_risk_score ?? 0) >= 0.65 ? 'text-warning' : 'text-green-600'
              )}>
                {((detectionResult.final_risk_score ?? 0) * 100).toFixed(0)}
              </p>
            </div>
            <div className="bg-muted/30 rounded-lg p-3 text-center">
              <p className="text-xs text-muted-foreground">违规类型</p>
              <p className="text-sm font-bold mt-1">
                {VIOLATION_TYPE_LABELS[detectionResult.violation_type ?? ''] || detectionResult.violation_type || '—'}
              </p>
            </div>
            <div className="bg-muted/30 rounded-lg p-3 text-center">
              <p className="text-xs text-muted-foreground">严重度</p>
              <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium mt-1 inline-block',
                SEV_BADGE[detectionResult.severity ?? ''] || '')}>
                {SEV_LABEL[detectionResult.severity ?? ''] || detectionResult.severity || '—'}
              </span>
            </div>
          </div>

          {/* Pipeline Stages */}
          {detectionResult.risk_components && (
            <div>
              <p className="text-xs text-muted-foreground mb-2">四阶段检测得分分解</p>
              <div className="grid grid-cols-5 gap-2">
                {[
                  { label: 'Logo匹配', val: 1 - (detectionResult.risk_components.logo_match_contribution / 0.35), icon: Fingerprint, color: 'text-blue-500' },
                  { label: '授权差异', val: detectionResult.risk_components.approved_diff_contribution / 0.20, icon: Shield, color: 'text-purple-500' },
                  { label: '文字风险', val: detectionResult.risk_components.text_risk_contribution / 0.20, icon: FileText, color: 'text-orange-500' },
                  { label: '渠道系数', val: detectionResult.risk_components.channel_contribution / 0.15, icon: BarChart3, color: 'text-green-500' },
                  { label: '复发系数', val: detectionResult.risk_components.recurrence_contribution / 0.10, icon: AlertTriangle, color: 'text-red-500' },
                ].map(s => (
                  <div key={s.label} className="bg-muted/30 rounded-lg p-2 text-center">
                    <s.icon className={cn('size-3 mx-auto mb-1', s.color)} />
                    <p className="text-[10px] text-muted-foreground">{s.label}</p>
                    <p className="text-xs font-bold">{(s.val * 100).toFixed(0)}%</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Ad Law Flags */}
          {detectionResult.ad_law_flags && detectionResult.ad_law_flags.length > 0 && (
            <div>
              <p className="text-xs text-muted-foreground mb-1">广告法关键词命中</p>
              <div className="flex flex-wrap gap-1">
                {detectionResult.ad_law_flags.map((f, i) => (
                  <span key={i} className="text-xs px-2 py-0.5 rounded bg-red-50 text-red-600 border border-red-100">{f}</span>
                ))}
              </div>
            </div>
          )}

          {detectionResult.ocr_confidence != null && (
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>OCR置信度: <strong className="text-foreground">{(detectionResult.ocr_confidence * 100).toFixed(0)}%</strong></span>
              <span>Logo匹配度: <strong className="text-foreground">{((detectionResult.logo_match_score ?? 0) * 100).toFixed(0)}%</strong></span>
              <span>文字风险分: <strong className="text-foreground">{((detectionResult.text_risk_score ?? 0) * 100).toFixed(0)}%</strong></span>
              <span>AIGC分: <strong className="text-foreground">{((detectionResult.aigc_score ?? 0) * 100).toFixed(0)}%</strong></span>
            </div>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-3 p-3 bg-card border border-border rounded-xl">
        <Filter className="size-4 text-muted-foreground" />
        <select
          className="text-sm border border-border rounded-lg px-3 py-1.5 bg-transparent"
          value={filters.severity}
          onChange={e => setFilters(f => ({ ...f, severity: e.target.value }))}
        >
          <option value="">全部严重度</option>
          <option value="critical">严重</option>
          <option value="high">高</option>
          <option value="medium">中</option>
          <option value="low">低</option>
        </select>
        <select
          className="text-sm border border-border rounded-lg px-3 py-1.5 bg-transparent"
          value={filters.rectification_status}
          onChange={e => setFilters(f => ({ ...f, rectification_status: e.target.value }))}
        >
          <option value="">全部整改状态</option>
          <option value="pending">待整改</option>
          <option value="in_progress">整改中</option>
          <option value="completed">已完成</option>
          <option value="verified">已验证</option>
        </select>
        <select
          className="text-sm border border-border rounded-lg px-3 py-1.5 bg-transparent"
          value={filters.province_id}
          onChange={e => setFilters(f => ({ ...f, province_id: e.target.value }))}
        >
          <option value="">全部省份</option>
          {provinces.map(p => (
            <option key={p.province_id} value={p.province_id}>{p.name}</option>
          ))}
        </select>
      </div>

      {/* Violations Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-4 font-medium">标题</th>
              <th className="text-center p-4 font-medium">违规类型</th>
              <th className="text-center p-4 font-medium">严重度</th>
              <th className="text-center p-4 font-medium">渠道</th>
              <th className="text-center p-4 font-medium">平台</th>
              <th className="text-center p-4 font-medium">省份</th>
              <th className="text-center p-4 font-medium">整改状态</th>
              <th className="text-right p-4 font-medium">日期</th>
              <th className="text-center p-4 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {violations.map(v => {
              const prov = provinceMap.get(v.province_id);
              return (
                <tr key={v.violation_id} className={cn(
                  'border-b border-border/50 hover:bg-muted/20',
                  v.severity === 'critical' && 'bg-red-50/30',
                )}>
                  <td className="p-4 font-medium max-w-[200px] truncate">{v.title}</td>
                  <td className="p-4 text-center">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-medium">
                      {VIOLATION_TYPE_LABELS[v.violation_type] || v.violation_type}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', SEV_BADGE[v.severity])}>
                      {SEV_LABEL[v.severity]}
                    </span>
                  </td>
                  <td className="p-4 text-center text-xs">{CHANNEL_LABELS[v.channel] || v.channel}</td>
                  <td className="p-4 text-center text-xs">{v.platform || '-'}</td>
                  <td className="p-4 text-center text-xs">{prov?.name || v.province_id}</td>
                  <td className="p-4 text-center">
                    <span className={cn('text-xs px-2 py-0.5 rounded-full', RECT_BADGE[v.rectification_status])}>
                      {RECT_LABEL[v.rectification_status]}
                    </span>
                  </td>
                  <td className="p-4 text-right text-xs text-muted-foreground">{v.reported_at?.slice(0, 10)}</td>
                  <td className="p-4 text-center">
                    <button onClick={() => setSelected(v)} className="text-xs text-primary hover:underline">详情</button>
                  </td>
                </tr>
              );
            })}
            {violations.length === 0 && (
              <tr><td colSpan={9} className="p-6 text-center text-muted-foreground">
                {loading ? '加载中...' : '暂无违规记录'}
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Detail Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/20" onClick={() => setSelected(null)} />
          <div className="relative w-[520px] bg-card border-l border-border h-full overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">违规详情</h2>
              <button onClick={() => setSelected(null)} className="p-1 hover:bg-muted rounded">
                <XCircle className="size-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground">标题</p>
                <p className="font-medium">{selected.title}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">严重度</p>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', SEV_BADGE[selected.severity])}>
                    {SEV_LABEL[selected.severity]}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">违规类型</p>
                  <p className="text-sm font-medium">
                    {VIOLATION_TYPE_LABELS[selected.violation_type] || selected.violation_type}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">渠道</p>
                  <p className="text-sm">{CHANNEL_LABELS[selected.channel] || selected.channel} / {selected.platform || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">整改状态</p>
                  <span className={cn('text-xs px-2 py-0.5 rounded-full', RECT_BADGE[selected.rectification_status])}>
                    {RECT_LABEL[selected.rectification_status]}
                  </span>
                </div>
              </div>
              {selected.description && (
                <div>
                  <p className="text-xs text-muted-foreground">描述</p>
                  <p className="text-sm">{selected.description}</p>
                </div>
              )}

              {/* Detection Details */}
              {selected.detection_json && (
                <div className="border-t border-border pt-4 space-y-3">
                  <p className="text-sm font-semibold flex items-center gap-2">
                    <Cpu className="size-4 text-primary" /> 检测引擎详情
                  </p>

                  {selected.detection_json.risk_components && (
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground">风险得分分解</p>
                      {[
                        { label: 'Logo匹配度', val: (1 - (selected.detection_json.risk_components.logo_match_contribution / 0.35)) * 100, bar: 'bg-blue-500' },
                        { label: '授权差异度', val: (selected.detection_json.risk_components.approved_diff_contribution / 0.20) * 100, bar: 'bg-purple-500' },
                        { label: '文字风险度', val: (selected.detection_json.risk_components.text_risk_contribution / 0.20) * 100, bar: 'bg-orange-500' },
                        { label: '渠道权重', val: (selected.detection_json.risk_components.channel_contribution / 0.15) * 100, bar: 'bg-green-500' },
                        { label: '复发系数', val: (selected.detection_json.risk_components.recurrence_contribution / 0.10) * 100, bar: 'bg-red-500' },
                      ].map(item => (
                        <div key={item.label} className="flex items-center gap-3">
                          <span className="text-xs w-20 text-muted-foreground">{item.label}</span>
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <div className={cn('h-full rounded-full', item.bar)} style={{ width: `${Math.min(item.val, 100)}%` }} />
                          </div>
                          <span className="text-xs font-mono w-12 text-right">{item.val.toFixed(0)}%</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="bg-muted/30 rounded p-2">
                      <p className="text-muted-foreground">综合风险分</p>
                      <p className="font-bold text-sm">{((selected.detection_json.final_risk_score ?? 0) * 100).toFixed(0)}</p>
                    </div>
                    <div className="bg-muted/30 rounded p-2">
                      <p className="text-muted-foreground">判定结果</p>
                      <span className={cn('text-xs px-1.5 py-0.5 rounded-full font-medium',
                        selected.detection_json.verdict === 'auto_violation' && 'bg-red-100 text-red-700',
                        selected.detection_json.verdict === 'needs_review' && 'bg-yellow-100 text-yellow-700',
                        selected.detection_json.verdict === 'auto_pass' && 'bg-green-100 text-green-700',
                      )}>
                        {selected.detection_json.verdict === 'auto_violation' ? '确认违规' :
                         selected.detection_json.verdict === 'needs_review' ? '需审核' : '通过'}
                      </span>
                    </div>
                    <div className="bg-muted/30 rounded p-2">
                      <p className="text-muted-foreground">OCR置信度</p>
                      <p className="font-bold text-sm">{((selected.detection_json.ocr_confidence ?? 0) * 100).toFixed(0)}%</p>
                    </div>
                    <div className="bg-muted/30 rounded p-2">
                      <p className="text-muted-foreground">Logo匹配度</p>
                      <p className="font-bold text-sm">{((selected.detection_json.logo_match_score ?? 0) * 100).toFixed(0)}%</p>
                    </div>
                    <div className="bg-muted/30 rounded p-2">
                      <p className="text-muted-foreground">文字风险分</p>
                      <p className="font-bold text-sm">{((selected.detection_json.text_risk_score ?? 0) * 100).toFixed(0)}%</p>
                    </div>
                    <div className="bg-muted/30 rounded p-2">
                      <p className="text-muted-foreground">AIGC分</p>
                      <p className="font-bold text-sm">{((selected.detection_json.aigc_score ?? 0) * 100).toFixed(0)}%</p>
                    </div>
                  </div>

                  {selected.detection_json.ad_law_flags && selected.detection_json.ad_law_flags.length > 0 && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">广告法关键词命中</p>
                      <div className="flex flex-wrap gap-1">
                        {selected.detection_json.ad_law_flags.map((f: string, i: number) => (
                          <span key={i} className="text-xs px-2 py-0.5 rounded bg-red-50 text-red-600 border border-red-100">{f}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {selected.evidence_path && (
                <div>
                  <p className="text-xs text-muted-foreground">证据截图</p>
                  <p className="text-xs font-mono text-muted-foreground">{selected.evidence_path}</p>
                </div>
              )}
              {selected.source_url && (
                <div>
                  <p className="text-xs text-muted-foreground">来源链接</p>
                  <a href={selected.source_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline break-all">{selected.source_url}</a>
                </div>
              )}
            </div>

            {/* Rectification Actions */}
            <div className="border-t border-border pt-4">
              <p className="text-sm font-medium mb-3">整改操作</p>
              <div className="flex gap-2">
                {selected.rectification_status === 'pending' && (
                  <button
                    onClick={() => handleRectifyUpdate(selected.violation_id, 'in_progress')}
                    className="flex-1 px-3 py-2 text-sm bg-blue-500 text-white rounded-lg hover:opacity-90"
                  >
                    开始整改
                  </button>
                )}
                {selected.rectification_status === 'in_progress' && (
                  <button
                    onClick={() => handleRectifyUpdate(selected.violation_id, 'completed')}
                    className="flex-1 px-3 py-2 text-sm bg-green-500 text-white rounded-lg hover:opacity-90"
                  >
                    标记完成
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
