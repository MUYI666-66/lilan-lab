import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDataStore } from '@/stores/dataStore';
import { useAppStore } from '@/stores/appStore';
import { cn } from '@/lib/utils';
import { Calendar, ChevronLeft, ChevronRight, Filter, Plus, MoreHorizontal, AlertTriangle, CheckCircle2, Clock, Circle, X, BarChart3 } from 'lucide-react';

// ========== 甘特图 ==========
interface GanttTask {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  progress: number;
  status: 'planned' | 'in_progress' | 'completed' | 'delayed';
  assignee: string;
  campaignId: string;
}

const MONTHS = ['2026-05', '2026-06', '2026-07'];
const DAY_WIDTH = 28;

const statusIcon = {
  planned: Circle,
  in_progress: Clock,
  completed: CheckCircle2,
  delayed: AlertTriangle,
};

const statusColor = {
  planned: 'bg-muted-foreground/30',
  in_progress: 'bg-blue-500',
  completed: 'bg-green-500',
  delayed: 'bg-red-500',
};

function GanttChart({ tasks, onUpdateTask }: { tasks: GanttTask[]; onUpdateTask: (id: string, patch: Partial<GanttTask>) => void }) {
  const [scrollOffset, setScrollOffset] = useState(0);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragStartX, setDragStartX] = useState(0);
  const [tooltip, setTooltip] = useState<{ task: GanttTask; x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const startDate = new Date('2026-05-15');
  const endDate = new Date('2026-07-10');
  const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  const totalWidth = totalDays * DAY_WIDTH;

  function getBarLeft(start: string): number {
    const d = new Date(start);
    return Math.ceil((d.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) * DAY_WIDTH;
  }

  function getBarWidth(s: string, e: string): number {
    const start = new Date(s);
    const end = new Date(e);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(days * DAY_WIDTH, 60);
  }

  function dayOffsetToDate(offsetDays: number): string {
    const d = new Date(startDate);
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().slice(0, 10);
  }

  const handleMouseDown = useCallback((e: React.MouseEvent, task: GanttTask) => {
    e.preventDefault();
    setDragging(task.id);
    setDragStartX(e.clientX);
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragging) return;
    const task = tasks.find((t) => t.id === dragging);
    if (!task) return;
    const deltaX = e.clientX - dragStartX;
    const deltaDays = Math.round(deltaX / DAY_WIDTH);
    if (deltaDays === 0) return;
    const newStart = dayOffsetToDate(Math.ceil((new Date(task.startDate).getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + deltaDays);
    const newEnd = dayOffsetToDate(Math.ceil((new Date(task.endDate).getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + deltaDays);
    onUpdateTask(task.id, { startDate: newStart, endDate: newEnd });
    setDragStartX(e.clientX);
  }, [dragging, dragStartX, tasks, onUpdateTask]);

  const handleMouseUp = useCallback(() => {
    setDragging(null);
  }, []);

  const monthLabels = MONTHS.map((month) => {
    const d = new Date(month + '-01');
    const left = Math.ceil((d.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) * DAY_WIDTH;
    return { label: month, left };
  });

  const maxScroll = Math.max(0, totalWidth - 900);

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <button onClick={() => setScrollOffset(Math.max(0, scrollOffset - 200))} className="p-1 rounded hover:bg-muted"><ChevronLeft className="size-4" /></button>
          <button onClick={() => setScrollOffset(Math.min(maxScroll, scrollOffset + 200))} className="p-1 rounded hover:bg-muted"><ChevronRight className="size-4" /></button>
          <span className="text-sm font-medium ml-2">2026年5月 — 7月</span>
        </div>
      </div>

      {/* Gantt */}
      <div ref={containerRef} className="overflow-hidden" style={{ maxHeight: 400 }} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>
        <div style={{ width: totalWidth, minWidth: '100%', transform: `translateX(-${scrollOffset}px)`, transition: dragging ? 'none' : 'transform 0.15s ease' }}>
          {/* Month header */}
          <div className="flex border-b border-border h-8 relative">
            {monthLabels.map((m, i) => (
              <div key={i} className="absolute top-1 text-xs font-medium text-muted-foreground" style={{ left: m.left + 8 }}>{m.label}</div>
            ))}
          </div>

          {/* Task rows */}
          {tasks.map((task, idx) => {
            const Icon = statusIcon[task.status];
            return (
              <div key={task.id} className={cn('flex items-center h-12 border-b border-border/50 hover:bg-muted/30 transition-colors relative', idx % 2 === 0 && 'bg-muted/10')}>
                <div className="w-48 shrink-0 px-3 py-2 border-r border-border bg-card/50">
                  <p className="text-xs font-medium truncate">{task.name}</p>
                  <p className="text-[10px] text-muted-foreground">{task.assignee}</p>
                </div>
                <div className="flex-1 relative h-full">
                  <div
                    className={cn(
                      'absolute top-2 h-8 rounded-md flex items-center px-2 gap-1 transition-colors',
                      statusColor[task.status],
                      task.status === 'planned' ? 'text-foreground border border-border' : 'text-white',
                      dragging === task.id ? 'ring-2 ring-ring opacity-80 cursor-grabbing' : 'cursor-grab',
                    )}
                    style={{ left: getBarLeft(task.startDate), width: getBarWidth(task.startDate, task.endDate) }}
                    onMouseDown={(e) => handleMouseDown(e, task)}
                    onMouseEnter={(e) => {
                      const rect = (e.target as HTMLElement).getBoundingClientRect();
                      setTooltip({ task, x: rect.left, y: rect.bottom + 4 });
                    }}
                    onMouseLeave={() => setTooltip(null)}
                  >
                    <div className="flex-1 h-2 rounded-full overflow-hidden bg-white/20">
                      <div className="h-full bg-white/60 rounded-full" style={{ width: `${task.progress}%` }} />
                    </div>
                    <span className="text-[10px] font-medium whitespace-nowrap">
                      {task.status === 'completed' ? <CheckCircle2 className="size-3" /> : `${task.progress}%`}
                    </span>
                  </div>
                </div>
                <div className="w-16 shrink-0 flex items-center justify-center">
                  <Icon className={cn('size-3.5', task.status === 'completed' ? 'text-success' : task.status === 'delayed' ? 'text-destructive' : task.status === 'in_progress' ? 'text-blue-500' : 'text-muted-foreground')} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div className="fixed z-50 bg-card border border-border rounded-lg shadow-lg p-3 text-xs pointer-events-none" style={{ left: tooltip.x, top: tooltip.y }}>
          <p className="font-medium">{tooltip.task.name}</p>
          <p className="text-muted-foreground mt-0.5">{tooltip.task.startDate} → {tooltip.task.endDate}</p>
          <p className="text-muted-foreground">进度: {tooltip.task.progress}% · {tooltip.task.assignee}</p>
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-4 px-4 py-2 border-t border-border text-xs text-muted-foreground">
        <span className="flex items-center gap-1"><Circle className="size-3" /> 计划中</span>
        <span className="flex items-center gap-1"><Clock className="size-3 text-blue-500" /> 进行中</span>
        <span className="flex items-center gap-1"><CheckCircle2 className="size-3 text-green-500" /> 已完成</span>
        <span className="flex items-center gap-1"><AlertTriangle className="size-3 text-red-500" /> 延期</span>
      </div>
    </div>
  );
}

// ========== 新建排期 Modal ==========
function NewScheduleModal({ onClose }: { onClose: () => void }) {
  const campaigns = useDataStore((s) => s.campaigns);
  const addGanttTask = useDataStore((s) => s.addGanttTask);
  const addToast = useAppStore((s) => s.addToast);

  const [name, setName] = useState('');
  const [campaignId, setCampaignId] = useState(campaigns[0]?.campaignId || '');
  const [startDate, setStartDate] = useState('2026-06-05');
  const [endDate, setEndDate] = useState('2026-06-20');
  const [assignee, setAssignee] = useState('李明');

  function handleSubmit() {
    if (!name.trim()) return;
    addGanttTask({
      id: `G-${Date.now().toString(36).toUpperCase()}`,
      name: name.trim(),
      startDate,
      endDate,
      progress: 0,
      status: 'planned',
      assignee,
      campaignId,
    });
    addToast({ type: 'success', title: '排期已创建', message: name });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/20" />
      <div className="relative bg-card border border-border rounded-xl shadow-2xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">新建排期</h3>
          <button onClick={onClose}><X className="size-5 text-muted-foreground" /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1 block">排期名称</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-border text-sm" placeholder="例如: 618主视觉排期" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">关联活动</label>
            <select value={campaignId} onChange={(e) => setCampaignId(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-border text-sm bg-card">
              {campaigns.map((c) => <option key={c.campaignId} value={c.campaignId}>{c.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium mb-1 block">开始日期</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-border text-sm" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">结束日期</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-border text-sm" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">负责人</label>
            <select value={assignee} onChange={(e) => setAssignee(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-border text-sm bg-card">
              <option>李明</option>
              <option>王芳</option>
              <option>张伟</option>
            </select>
          </div>
          <button onClick={handleSubmit} className="w-full py-2.5 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90">创建排期</button>
        </div>
      </div>
    </div>
  );
}

// ========== 筛选面板 ==========
function FilterPanel({ onClose }: { onClose: () => void }) {
  const campaigns = useDataStore((s) => s.campaigns);
  const { globalFilters, setGlobalFilters } = useAppStore();
  const [localCampaign, setLocalCampaign] = useState(globalFilters.campaignId || '');
  const [statusFilter, setStatusFilter] = useState<Set<string>>(new Set());

  function toggleStatus(s: string) {
    setStatusFilter((prev) => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s); else next.add(s);
      return next;
    });
  }

  function apply() {
    setGlobalFilters({ campaignId: localCampaign || null });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/20" />
      <div className="relative bg-card border border-border rounded-xl shadow-2xl p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">筛选排期</h3>
          <button onClick={onClose}><X className="size-5 text-muted-foreground" /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1 block">活动</label>
            <select value={localCampaign} onChange={(e) => setLocalCampaign(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-border text-sm bg-card">
              <option value="">全部</option>
              {campaigns.map((c) => <option key={c.campaignId} value={c.campaignId}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">状态</label>
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'planned', label: '计划中', Icon: Circle },
                { key: 'in_progress', label: '进行中', Icon: Clock },
                { key: 'completed', label: '已完成', Icon: CheckCircle2 },
                { key: 'delayed', label: '延期', Icon: AlertTriangle },
              ].map((s) => (
                <button key={s.key} onClick={() => toggleStatus(s.key)}
                  className={cn('flex items-center gap-1 text-xs px-3 py-1.5 rounded-full border', statusFilter.has(s.key) ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:bg-muted')}>
                  <s.Icon className="size-3" />{s.label}
                </button>
              ))}
            </div>
          </div>
          <button onClick={apply} className="w-full py-2.5 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90">应用筛选</button>
        </div>
      </div>
    </div>
  );
}

// ========== 主页面 ==========
export function SchedulePage() {
  const navigate = useNavigate();
  const ganttTasks = useDataStore((s) => s.ganttTasks);
  const updateGanttTask = useDataStore((s) => s.updateGanttTask);
  const campaigns = useDataStore((s) => s.campaigns);
  const globalFilters = useAppStore((s) => s.globalFilters);
  const setGlobalFilters = useAppStore((s) => s.setGlobalFilters);

  const [showNewModal, setShowNewModal] = useState(false);
  const [showFilter, setShowFilter] = useState(false);

  // Filter by campaign from Topbar global selector
  let filteredTasks = ganttTasks;
  if (globalFilters.campaignId) {
    filteredTasks = filteredTasks.filter((t) => t.campaignId === globalFilters.campaignId);
  }

  const plannedCount = filteredTasks.filter((t) => t.status === 'planned').length;
  const inProgressCount = filteredTasks.filter((t) => t.status === 'in_progress').length;
  const delayedCount = filteredTasks.filter((t) => t.status === 'delayed').length;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">排期管理</h1>
          <p className="text-sm text-muted-foreground mt-1">管理投放排期、拖拽调整时间、版本对比</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/pre-eval/placements')} className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <BarChart3 className="size-4" /> 评估点位
          </button>
          <button onClick={() => setShowNewModal(true)} className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">
            <Plus className="size-4" /> 新建排期
          </button>
        </div>
      </div>

      <GanttChart tasks={filteredTasks} onUpdateTask={updateGanttTask} />

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '排期总数', value: filteredTasks.length, sub: `${inProgressCount} 个进行中`, color: '' },
          { label: '按时完成率', value: `${filteredTasks.length > 0 ? Math.round((filteredTasks.filter((t) => t.status === 'completed').length / filteredTasks.length) * 100) : 0}%`, sub: `${filteredTasks.filter((t) => t.status === 'completed').length}/${filteredTasks.length} 项`, color: 'text-success' },
          { label: '计划中', value: plannedCount, sub: '待启动排期', color: 'text-muted-foreground' },
          { label: '延期/阻塞', value: delayedCount, sub: delayedCount > 0 ? '需关注' : '无异常', color: delayedCount > 0 ? 'text-destructive' : 'text-success' },
        ].map((stat) => (
          <div key={stat.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className={cn('text-2xl font-bold mt-1', stat.color)}>{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{stat.sub}</p>
          </div>
        ))}
      </div>

      {showNewModal && <NewScheduleModal onClose={() => setShowNewModal(false)} />}
      {showFilter && <FilterPanel onClose={() => setShowFilter(false)} />}
    </div>
  );
}
