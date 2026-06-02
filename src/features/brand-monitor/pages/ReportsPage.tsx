import { useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import {
  FileText, Plus, RefreshCw, Download, Eye, CheckCircle2, Clock,
  BarChart3, Building2, TrendingUp, XCircle,
} from 'lucide-react';
import { fetchReports, generateReport, publishReport } from '@/services/brandMonitorApi';
import type { QuarterlyReport } from '@/types/brandMonitor';

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  draft: { label: '草稿', color: 'bg-gray-100 text-gray-700' },
  published: { label: '已发布', color: 'bg-green-100 text-green-700' },
  archived: { label: '已归档', color: 'bg-yellow-100 text-yellow-700' },
};

const BASE_URL = 'http://localhost:8000';

export function ReportsPage() {
  const [reports, setReports] = useState<QuarterlyReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] = useState<QuarterlyReport | null>(null);
  const [showGenerate, setShowGenerate] = useState(false);
  const [genParams, setGenParams] = useState({ year: String(new Date().getFullYear()), quarter: 'Q1' });

  const load = useCallback(() => {
    setLoading(true);
    fetchReports().then(setReports).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await generateReport(genParams.year, genParams.quarter);
      setShowGenerate(false);
      load();
    } catch (err) {
      alert('生成报告失败: ' + (err as Error).message);
    } finally {
      setGenerating(false);
    }
  };

  const handlePublish = async (id: string) => {
    setPublishingId(id);
    try {
      await publishReport(id);
      load();
    } catch (err) {
      alert('发布失败: ' + (err as Error).message);
    } finally {
      setPublishingId(null);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">季度报告管理</h1>
          <p className="text-sm text-muted-foreground mt-1">报告生成 · 发布 · 下载PDF · 品牌合规通报</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowGenerate(true)}
            className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90"
          >
            <Plus className="size-4" /> 生成报告
          </button>
          <button onClick={load} className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <RefreshCw className="size-4" /> 刷新
          </button>
        </div>
      </div>

      {/* Generate Report Modal */}
      {showGenerate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/20" onClick={() => setShowGenerate(false)} />
          <div className="relative bg-card border border-border rounded-xl p-6 w-[400px] space-y-4">
            <h2 className="text-lg font-bold">生成季度报告</h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground">年份</label>
                <select
                  className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-transparent"
                  value={genParams.year}
                  onChange={e => setGenParams(p => ({ ...p, year: e.target.value }))}
                >
                  {[2024, 2025, 2026, 2027].map(y => (
                    <option key={y} value={String(y)}>{y}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">季度</label>
                <select
                  className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-transparent"
                  value={genParams.quarter}
                  onChange={e => setGenParams(p => ({ ...p, quarter: e.target.value }))}
                >
                  <option value="Q1">Q1 (1-3月)</option>
                  <option value="Q2">Q2 (4-6月)</option>
                  <option value="Q3">Q3 (7-9月)</option>
                  <option value="Q4">Q4 (10-12月)</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <button onClick={() => setShowGenerate(false)} className="px-4 py-2 text-sm border border-border rounded-lg hover:bg-muted">取消</button>
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90 disabled:opacity-50"
              >
                {generating ? '生成中...' : '生成'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reports Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-4 font-medium">报告名称</th>
              <th className="text-center p-4 font-medium">季度</th>
              <th className="text-center p-4 font-medium">违规总数</th>
              <th className="text-center p-4 font-medium">已解决</th>
              <th className="text-center p-4 font-medium">未处理</th>
              <th className="text-center p-4 font-medium">状态</th>
              <th className="text-center p-4 font-medium">发布时间</th>
              <th className="text-right p-4 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {reports.map(r => (
              <tr key={r.report_id} className="border-b border-border/50 hover:bg-muted/20">
                <td className="p-4 font-medium max-w-[250px] truncate">{r.title}</td>
                <td className="p-4 text-center font-mono text-xs">{r.year}-{r.quarter}</td>
                <td className="p-4 text-center font-bold text-destructive">{r.total_violations}</td>
                <td className="p-4 text-center text-green-600 font-medium">{r.resolved_count}</td>
                <td className="p-4 text-center text-yellow-600 font-medium">{r.pending_count}</td>
                <td className="p-4 text-center">
                  <span className={cn('text-xs px-2 py-0.5 rounded-full', STATUS_CONFIG[r.status]?.color)}>
                    {STATUS_CONFIG[r.status]?.label || r.status}
                  </span>
                </td>
                <td className="p-4 text-center text-xs text-muted-foreground">
                  {r.published_at ? r.published_at.slice(0, 10) : '—'}
                </td>
                <td className="p-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => setSelectedReport(r)}
                      className="text-xs text-primary hover:underline flex items-center gap-1"
                    >
                      <Eye className="size-3" /> 详情
                    </button>
                    {r.status === 'draft' && (
                      <button
                        onClick={() => handlePublish(r.report_id)}
                        disabled={publishingId === r.report_id}
                        className="text-xs text-green-600 hover:underline flex items-center gap-1"
                      >
                        <CheckCircle2 className="size-3" />
                        {publishingId === r.report_id ? '发布中...' : '发布'}
                      </button>
                    )}
                    {r.status === 'published' && r.file_path && (
                      <a
                        href={`${BASE_URL}/api/reports/${r.report_id}/download`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                      >
                        <Download className="size-3" /> PDF
                      </a>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {reports.length === 0 && (
              <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">
                {loading ? '加载中...' : '暂无报告，请点击"生成报告"创建'}
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Report Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/20" onClick={() => setSelectedReport(null)} />
          <div className="relative bg-card border border-border rounded-xl p-6 w-[640px] max-h-[80vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{selectedReport.title}</h2>
              <button onClick={() => setSelectedReport(null)} className="p-1 hover:bg-muted rounded">
                <XCircle className="size-5" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-3">
              <div className="bg-muted/30 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground">季度</p>
                <p className="font-bold">{selectedReport.year}-{selectedReport.quarter}</p>
              </div>
              <div className="bg-muted/30 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground">违规总数</p>
                <p className="font-bold text-destructive">{selectedReport.total_violations}</p>
              </div>
              <div className="bg-muted/30 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground">已解决</p>
                <p className="font-bold text-green-600">{selectedReport.resolved_count}</p>
              </div>
              <div className="bg-muted/30 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground">未处理</p>
                <p className="font-bold text-yellow-600">{selectedReport.pending_count}</p>
              </div>
            </div>

            {selectedReport.summary && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">摘要</p>
                <p className="text-sm">{selectedReport.summary}</p>
              </div>
            )}

            {/* Province Stats */}
            {selectedReport.province_stats_json && (
              <div>
                <p className="text-sm font-semibold mb-2 flex items-center gap-2">
                  <Building2 className="size-4 text-primary" /> 各省统计
                </p>
                <div className="border border-border rounded-lg overflow-hidden">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border bg-muted/30">
                        <th className="text-left p-2 font-medium">省份</th>
                        <th className="text-center p-2 font-medium">违规数</th>
                        <th className="text-center p-2 font-medium">严重度</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(selectedReport.province_stats_json).slice(0, 10).map(([name, data]: [string, any]) => (
                        <tr key={name} className="border-b border-border/50">
                          <td className="p-2 font-medium">{name}</td>
                          <td className="p-2 text-center">{data?.violations || data?.count || data}</td>
                          <td className="p-2 text-center text-xs text-muted-foreground">{data?.risk || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Channel Stats */}
            {selectedReport.channel_stats_json && (
              <div>
                <p className="text-sm font-semibold mb-2 flex items-center gap-2">
                  <BarChart3 className="size-4 text-primary" /> 渠道统计
                </p>
                <div className="border border-border rounded-lg overflow-hidden">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-border bg-muted/30">
                        <th className="text-left p-2 font-medium">渠道</th>
                        <th className="text-center p-2 font-medium">违规数</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(selectedReport.channel_stats_json).map(([ch, count]: [string, any]) => (
                        <tr key={ch} className="border-b border-border/50">
                          <td className="p-2">{ch}</td>
                          <td className="p-2 text-center font-bold">{count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="flex gap-2 justify-end pt-2 border-t border-border">
              {selectedReport.status === 'published' && selectedReport.file_path && (
                <a
                  href={`${BASE_URL}/api/reports/${selectedReport.report_id}/download`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:opacity-90 flex items-center gap-2"
                >
                  <Download className="size-4" /> 下载PDF
                </a>
              )}
              <button onClick={() => setSelectedReport(null)} className="px-4 py-2 text-sm border border-border rounded-lg hover:bg-muted">关闭</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
