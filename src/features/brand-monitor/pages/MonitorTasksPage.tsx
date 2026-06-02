import { useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import {
  CheckSquare, Plus, Play, Pause, Trash2, RefreshCw, Eye, XCircle,
  Clock, Radio, Globe, Filter, BarChart3,
} from 'lucide-react';
import {
  fetchMonitorTasks, fetchMonitorResults, createMonitorTask, updateMonitorTask,
  deleteMonitorTask, runMonitorTask, fetchBrands,
} from '@/services/brandMonitorApi';
import type { MonitorTask, MonitorResult, BrandInfo } from '@/types/brandMonitor';

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  active: { label: '运行中', color: 'bg-green-100 text-green-700' },
  paused: { label: '已暂停', color: 'bg-yellow-100 text-yellow-700' },
  error: { label: '异常', color: 'bg-red-100 text-red-700' },
  completed: { label: '已完成', color: 'bg-blue-100 text-blue-700' },
};

const CHANNEL_LABELS: Record<string, string> = {
  ecommerce: '电商', social: '社媒', offline: '线下', live: '直播', tv: '电视',
};

const FREQ_LABEL: Record<string, string> = {
  hourly: '每小时', daily: '每天', weekly: '每周', monthly: '每月',
};

const PLATFORM_OPTIONS = ['抖音', '快手', '淘宝', '京东', '拼多多', '小红书', '微博', '微信', 'B站', '百度', '今日头条', '腾讯视频', '爱奇艺'];

export function MonitorTasksPage() {
  const [tasks, setTasks] = useState<MonitorTask[]>([]);
  const [brands, setBrands] = useState<BrandInfo[]>([]);
  const [results, setResults] = useState<MonitorResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [showResults, setShowResults] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [runningId, setRunningId] = useState<string | null>(null);
  const [newTask, setNewTask] = useState({
    brand_id: '', channel: 'social', platform: '抖音', keywords: '', frequency: 'daily',
  });

  const loadTasks = useCallback(() => {
    setLoading(true);
    fetchMonitorTasks().then(setTasks).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadTasks();
    fetchBrands().then(setBrands).catch(() => {});
  }, [loadTasks]);

  const loadResults = async (taskId: string) => {
    setShowResults(taskId);
    try {
      const data = await fetchMonitorResults({ task_id: taskId });
      setResults(data);
    } catch { setResults([]); }
  };

  const handleCreate = async () => {
    if (!newTask.brand_id) return;
    await createMonitorTask({
      brand_id: newTask.brand_id,
      channel: newTask.channel as any,
      platform: newTask.platform,
      keywords: newTask.keywords.split(',').map(k => k.trim()).filter(Boolean),
      frequency: newTask.frequency as any,
    });
    setNewTask({ brand_id: '', channel: 'social', platform: '抖音', keywords: '', frequency: 'daily' });
    setShowAddForm(false);
    loadTasks();
  };

  const handleRun = async (id: string) => {
    setRunningId(id);
    try {
      await runMonitorTask(id);
      loadTasks();
    } catch (err) {
      alert('执行失败: ' + (err as Error).message);
    } finally {
      setRunningId(null);
    }
  };

  const handleToggleStatus = async (task: MonitorTask) => {
    const newStatus = task.status === 'active' ? 'paused' : 'active';
    await updateMonitorTask(task.task_id, { status: newStatus });
    loadTasks();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确认删除该监测任务？')) return;
    await deleteMonitorTask(id);
    loadTasks();
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">监测任务管理</h1>
          <p className="text-sm text-muted-foreground mt-1">跨渠道自动扫描编排 · tikHub + agent-browser · 定时/手动执行</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90"
          >
            <Plus className="size-4" /> 新建任务
          </button>
          <button onClick={loadTasks} className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <RefreshCw className="size-4" /> 刷新
          </button>
        </div>
      </div>

      {/* Tasks Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-4 font-medium">品牌</th>
              <th className="text-center p-4 font-medium">渠道</th>
              <th className="text-center p-4 font-medium">平台</th>
              <th className="text-left p-4 font-medium">关键词</th>
              <th className="text-center p-4 font-medium">频率</th>
              <th className="text-center p-4 font-medium">状态</th>
              <th className="text-center p-4 font-medium">上次运行</th>
              <th className="text-center p-4 font-medium">发现量</th>
              <th className="text-right p-4 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map(t => (
              <tr key={t.task_id} className="border-b border-border/50 hover:bg-muted/20">
                <td className="p-4 font-medium">{brands.find(b => b.brand_id === t.brand_id)?.name_cn || t.brand_id}</td>
                <td className="p-4 text-center text-xs">{CHANNEL_LABELS[t.channel] || t.channel}</td>
                <td className="p-4 text-center text-xs">{t.platform}</td>
                <td className="p-4 text-xs max-w-[200px] truncate">{t.keywords?.join(', ') || '—'}</td>
                <td className="p-4 text-center text-xs">{FREQ_LABEL[t.frequency] || t.frequency}</td>
                <td className="p-4 text-center">
                  <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', STATUS_CONFIG[t.status]?.color)}>
                    {STATUS_CONFIG[t.status]?.label || t.status}
                  </span>
                </td>
                <td className="p-4 text-center text-xs text-muted-foreground">
                  {t.last_run_at ? t.last_run_at.slice(0, 16) : '从未运行'}
                </td>
                <td className="p-4 text-center font-bold">{t.total_findings}</td>
                <td className="p-4">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => handleRun(t.task_id)}
                      disabled={runningId === t.task_id}
                      className="p-1.5 hover:bg-primary/10 rounded text-primary"
                      title="立即执行"
                    >
                      <Play className={cn('size-3.5', runningId === t.task_id && 'animate-spin')} />
                    </button>
                    <button
                      onClick={() => handleToggleStatus(t)}
                      className="p-1.5 hover:bg-yellow-50 rounded text-yellow-600"
                      title={t.status === 'active' ? '暂停' : '恢复'}
                    >
                      {t.status === 'active' ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                    </button>
                    <button
                      onClick={() => loadResults(t.task_id)}
                      className="p-1.5 hover:bg-blue-50 rounded text-blue-600"
                      title="查看结果"
                    >
                      <Eye className="size-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(t.task_id)}
                      className="p-1.5 hover:bg-red-50 rounded text-destructive"
                      title="删除"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {tasks.length === 0 && (
              <tr><td colSpan={9} className="p-8 text-center text-muted-foreground">
                {loading ? '加载中...' : '暂无监测任务，请点击"新建任务"创建'}
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Results Panel */}
      {showResults && (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <BarChart3 className="size-4 text-primary" /> 监测结果 ({results.length} 条记录)
            </h3>
            <button onClick={() => { setShowResults(null); setResults([]); }} className="p-1 hover:bg-muted rounded">
              <XCircle className="size-4" />
            </button>
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left p-2 font-medium">来源URL</th>
                <th className="text-center p-2 font-medium">平台</th>
                <th className="text-left p-2 font-medium">OCR文本</th>
                <th className="text-center p-2 font-medium">Logo</th>
                <th className="text-center p-2 font-medium">匹配度</th>
                <th className="text-center p-2 font-medium">AIGC</th>
                <th className="text-center p-2 font-medium">违规</th>
                <th className="text-right p-2 font-medium">时间</th>
              </tr>
            </thead>
            <tbody>
              {results.map(r => (
                <tr key={r.result_id} className={cn(
                  'border-b border-border/50 hover:bg-muted/20',
                  r.violation_flag === 'true' && 'bg-red-50/30',
                )}>
                  <td className="p-2 max-w-[180px] truncate font-mono">
                    <a href={r.source_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      {r.source_url || '—'}
                    </a>
                  </td>
                  <td className="p-2 text-center">{r.source_platform || '—'}</td>
                  <td className="p-2 max-w-[200px] truncate">{r.ocr_text || '—'}</td>
                  <td className="p-2 text-center">
                    <span className={cn(
                      'text-xs px-1.5 py-0.5 rounded-full',
                      r.logo_detected === 'true' && 'bg-green-50 text-green-600',
                      r.logo_detected === 'false' && 'bg-gray-50 text-gray-600',
                    )}>
                      {r.logo_detected === 'true' ? '发现' : '未发现'}
                    </span>
                  </td>
                  <td className="p-2 text-center font-mono">
                    {r.logo_match_score != null ? (r.logo_match_score * 100).toFixed(0) + '%' : '—'}
                  </td>
                  <td className="p-2 text-center">
                    <span className={cn(
                      'text-xs px-1.5 py-0.5 rounded-full',
                      r.aigc_flag === 'true' && 'bg-purple-50 text-purple-600',
                      r.aigc_flag === 'false' && 'bg-gray-50 text-gray-600',
                    )}>
                      {r.aigc_flag === 'true' ? 'AI生成' : '—'}
                    </span>
                  </td>
                  <td className="p-2 text-center">
                    <span className={cn(
                      'text-xs px-1.5 py-0.5 rounded-full',
                      r.violation_flag === 'true' && 'bg-red-100 text-red-700 font-medium',
                    )}>
                      {r.violation_flag === 'true' ? '违规' : '正常'}
                    </span>
                  </td>
                  <td className="p-2 text-right text-muted-foreground">{r.captured_at?.slice(0, 16)}</td>
                </tr>
              ))}
              {results.length === 0 && (
                <tr><td colSpan={8} className="p-6 text-center text-muted-foreground">
                  暂无监测结果
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Task Modal */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/20" onClick={() => setShowAddForm(false)} />
          <div className="relative bg-card border border-border rounded-xl p-6 w-[480px] space-y-4">
            <h2 className="text-lg font-bold">新建监测任务</h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground">品牌 *</label>
                <select
                  className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-transparent"
                  value={newTask.brand_id}
                  onChange={e => setNewTask(t => ({ ...t, brand_id: e.target.value }))}
                >
                  <option value="">选择品牌</option>
                  {brands.map(b => (
                    <option key={b.brand_id} value={b.brand_id}>{b.name_cn} ({b.name})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground">渠道</label>
                  <select
                    className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-transparent"
                    value={newTask.channel}
                    onChange={e => setNewTask(t => ({ ...t, channel: e.target.value }))}
                  >
                    {Object.entries(CHANNEL_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">平台</label>
                  <select
                    className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-transparent"
                    value={newTask.platform}
                    onChange={e => setNewTask(t => ({ ...t, platform: e.target.value }))}
                  >
                    {PLATFORM_OPTIONS.map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">关键词 (逗号分隔)</label>
                <input
                  className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-transparent"
                  value={newTask.keywords}
                  onChange={e => setNewTask(t => ({ ...t, keywords: e.target.value }))}
                  placeholder="e.g. 品牌名, logo, 商标"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">执行频率</label>
                <select
                  className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-transparent"
                  value={newTask.frequency}
                  onChange={e => setNewTask(t => ({ ...t, frequency: e.target.value }))}
                >
                  {Object.entries(FREQ_LABEL).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <button onClick={() => setShowAddForm(false)} className="px-4 py-2 text-sm border border-border rounded-lg hover:bg-muted">取消</button>
              <button onClick={handleCreate} className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90">创建</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
