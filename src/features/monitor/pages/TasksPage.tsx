import { useState, useMemo } from 'react';
import { useDataStore } from '@/stores/dataStore';
import { useAppStore } from '@/stores/appStore';
import { cn } from '@/lib/utils';
import {
  Plus, Search, Filter, MoreHorizontal, Clock, AlertTriangle,
  CheckCircle2, Circle, User2, Calendar, ArrowUpDown, X,
} from 'lucide-react';

const statusConfig: Record<string, { label: string; color: string }> = {
  todo: { label: '待开始', color: 'bg-gray-100 text-gray-600' },
  in_progress: { label: '进行中', color: 'bg-blue-50 text-blue-600' },
  blocked: { label: '阻塞', color: 'bg-red-50 text-red-600' },
  done: { label: '已完成', color: 'bg-green-50 text-green-600' },
};

const typeConfig: Record<string, string> = {
  material_verification: '素材核验',
  placement_review: '点位审核',
  content_review: '内容审核',
  budget_check: '预算检查',
};

const COLUMNS = [
  { key: 'todo', label: '待开始', icon: Circle },
  { key: 'in_progress', label: '进行中', icon: Clock },
  { key: 'blocked', label: '阻塞', icon: AlertTriangle },
  { key: 'done', label: '已完成', icon: CheckCircle2 },
];

function TaskCard({ task, onClick }: { task: ReturnType<typeof useDataStore.getState>['tasks'][0]; onClick: () => void }) {
  const status = statusConfig[task.status] || statusConfig.todo;
  return (
    <div onClick={onClick} className="bg-card border border-border rounded-lg p-4 hover:shadow-sm transition-shadow cursor-pointer group">
      <div className="flex items-start justify-between mb-2">
        <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', status.color)}>{status.label}</span>
        <button className="opacity-0 group-hover:opacity-100 transition-opacity">
          <MoreHorizontal className="size-4 text-muted-foreground" />
        </button>
      </div>
      <p className="text-sm font-medium mb-1">{typeConfig[task.taskType] || task.taskType}</p>
      <p className="text-xs text-muted-foreground mb-3">{task.taskId}</p>
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
          <span>进度</span><span>{task.progress}%</span>
        </div>
        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
          <div className={cn('h-full rounded-full transition-all', task.status === 'blocked' ? 'bg-destructive' : 'bg-primary')} style={{ width: `${task.progress}%` }} />
        </div>
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-1"><User2 className="size-3" />{task.assignee === 'u_buyer_01' ? '李明' : task.assignee === 'u_analyst_01' ? '王芳' : task.assignee}</div>
        <div className="flex items-center gap-1"><Calendar className="size-3" />{task.slaTargetAt.slice(5, 16)}</div>
      </div>
      {task.blockingReason && (
        <div className="mt-2 p-2 rounded bg-destructive/5 border border-destructive/10 text-xs text-destructive">
          <AlertTriangle className="size-3 inline mr-1" />{task.blockingReason}
        </div>
      )}
    </div>
  );
}

function NewTaskModal({ onClose, defaultStatus }: { onClose: () => void; defaultStatus?: string }) {
  const addTask = useDataStore((s) => s.addTask);
  const addAuditLog = useDataStore((s) => s.addAuditLog);
  const addToast = useAppStore((s) => s.addToast);
  const globalFilters = useAppStore((s) => s.globalFilters);

  const [taskType, setTaskType] = useState('placement_review');
  const [status, setStatus] = useState(defaultStatus || 'todo');
  const [assignee, setAssignee] = useState('u_buyer_01');

  function handleSubmit() {
    const taskId = `MT-${Date.now().toString(36).toUpperCase()}`;
    const newTask = {
      taskId,
      campaignId: globalFilters.campaignId || 'CMP-202605-001',
      placementId: 'PLC-META-118',
      taskType,
      status: status as 'todo' | 'in_progress' | 'blocked' | 'done',
      assignee,
      progress: status === 'done' ? 100 : 0,
      slaTargetAt: new Date(Date.now() + 7 * 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addTask(newTask);
    addAuditLog({
      logId: `LOG-${Date.now().toString(36).toUpperCase()}`,
      actorId: 'u_buyer_01',
      actorName: '李明',
      objectType: 'monitor_task',
      objectId: taskId,
      action: 'create',
      createdAt: new Date().toISOString(),
    });
    addToast({ type: 'success', title: '任务已创建', message: `${typeConfig[taskType]} — ${taskId}` });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/20" />
      <div className="relative bg-card border border-border rounded-xl shadow-2xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">新建任务</h3>
          <button onClick={onClose}><X className="size-5 text-muted-foreground" /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1 block">任务类型</label>
            <select value={taskType} onChange={(e) => setTaskType(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-border text-sm bg-card">
              {Object.entries(typeConfig).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">状态</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-border text-sm bg-card">
              {Object.entries(statusConfig).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">负责人</label>
            <select value={assignee} onChange={(e) => setAssignee(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-border text-sm bg-card">
              <option value="u_buyer_01">李明</option>
              <option value="u_analyst_01">王芳</option>
              <option value="u_admin_01">Admin</option>
            </select>
          </div>
          <button onClick={handleSubmit} className="w-full py-2.5 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90">创建任务</button>
        </div>
      </div>
    </div>
  );
}

function TaskDetailDrawer({ task, onClose }: { task: ReturnType<typeof useDataStore.getState>['tasks'][0]; onClose: () => void }) {
  const updateTask = useDataStore((s) => s.updateTask);
  const addAuditLog = useDataStore((s) => s.addAuditLog);
  const addToast = useAppStore((s) => s.addToast);

  const status = statusConfig[task.status] || statusConfig.todo;

  function changeStatus(newStatus: string) {
    const from = task.status;
    updateTask(task.taskId, { status: newStatus as typeof task.status, progress: newStatus === 'done' ? 100 : task.progress, updatedAt: new Date().toISOString() });
    addAuditLog({
      logId: `LOG-${Date.now().toString(36).toUpperCase()}`,
      actorId: 'u_buyer_01',
      actorName: '李明',
      objectType: 'monitor_task',
      objectId: task.taskId,
      action: 'update_status',
      diffJson: JSON.stringify({ status: [from, newStatus] }),
      createdAt: new Date().toISOString(),
    });
    addToast({ type: 'info', title: '任务状态已更新', message: `${typeConfig[task.taskType] || task.taskType} → ${statusConfig[newStatus]?.label || newStatus}` });
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end" onClick={onClose}>
      <div className="absolute inset-0 bg-black/20" />
      <div className="relative w-full max-w-md bg-card border-l border-border shadow-2xl overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">任务详情</h3>
            <button onClick={onClose}><X className="size-5 text-muted-foreground" /></button>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">任务 ID</span><span className="font-mono">{task.taskId}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">类型</span><span>{typeConfig[task.taskType] || task.taskType}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">状态</span><span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', status.color)}>{status.label}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">负责人</span><span>{task.assignee === 'u_buyer_01' ? '李明' : task.assignee === 'u_analyst_01' ? '王芳' : task.assignee}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">进度</span><span>{task.progress}%</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">SLA 截止</span><span>{task.slaTargetAt.slice(0, 16)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">活动</span><span className="font-mono text-xs">{task.campaignId}</span></div>
            {task.blockingReason && (
              <div className="p-3 rounded bg-destructive/10 text-destructive text-xs">{task.blockingReason}</div>
            )}
          </div>
          <div>
            <p className="text-sm font-medium mb-2">变更状态</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(statusConfig).map(([k, v]) => (
                <button key={k} disabled={k === task.status}
                  onClick={() => changeStatus(k)}
                  className={cn('text-xs px-3 py-1.5 rounded-full border', k === task.status ? 'opacity-50 cursor-not-allowed' : 'hover:bg-muted')}>
                  {v.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TasksPage() {
  const tasks = useDataStore((s) => s.tasks);
  const globalFilters = useAppStore((s) => s.globalFilters);

  const [search, setSearch] = useState('');
  const [view, setView] = useState<'kanban' | 'list'>('kanban');
  const [showNewModal, setShowNewModal] = useState(false);
  const [newTaskStatus, setNewTaskStatus] = useState<string | undefined>();
  const [selectedTask, setSelectedTask] = useState<ReturnType<typeof useDataStore.getState>['tasks'][0] | null>(null);
  const [sortBy, setSortBy] = useState<'date' | 'progress'>('date');

  const filteredTasks = useMemo(() => {
    let result = tasks;
    if (globalFilters.campaignId) {
      result = result.filter((t) => t.campaignId === globalFilters.campaignId);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((t) =>
        t.taskId.toLowerCase().includes(q) ||
        (typeConfig[t.taskType] || '').includes(q) ||
        (t.assignee === 'u_buyer_01' ? '李明' : t.assignee === 'u_analyst_01' ? '王芳' : '').includes(q)
      );
    }
    if (sortBy === 'date') {
      result = [...result].sort((a, b) => b.slaTargetAt.localeCompare(a.slaTargetAt));
    } else {
      result = [...result].sort((a, b) => b.progress - a.progress);
    }
    return result;
  }, [tasks, search, sortBy, globalFilters.campaignId]);

  const renderListView = () => (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">任务管理</h1>
          <p className="text-sm text-muted-foreground mt-1">任务分配、状态流转、异常回填、日志审计</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setView('kanban')} className="px-3 py-1.5 text-xs border border-border rounded-md hover:bg-muted">看板</button>
          <button disabled className="px-3 py-1.5 text-xs bg-primary text-primary-foreground rounded-md">列表</button>
          <button onClick={() => { setNewTaskStatus(undefined); setShowNewModal(true); }} className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg">
            <Plus className="size-4" /> 新建任务
          </button>
        </div>
      </div>
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-4 font-medium">任务ID</th><th className="text-left p-4 font-medium">类型</th>
              <th className="text-left p-4 font-medium">状态</th><th className="text-left p-4 font-medium">负责人</th>
              <th className="text-left p-4 font-medium">进度</th><th className="text-left p-4 font-medium">SLA 截止</th>
              <th className="text-left p-4 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {filteredTasks.map((task) => {
              const st = statusConfig[task.status];
              return (
                <tr key={task.taskId} className="border-b border-border/50 hover:bg-muted/20">
                  <td className="p-4 font-mono text-xs">{task.taskId}</td>
                  <td className="p-4">{typeConfig[task.taskType] || task.taskType}</td>
                  <td className="p-4"><span className={cn('text-xs px-2 py-0.5 rounded-full', st.color)}>{st.label}</span></td>
                  <td className="p-4">{task.assignee === 'u_buyer_01' ? '李明' : task.assignee === 'u_analyst_01' ? '王芳' : task.assignee}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${task.progress}%` }} />
                      </div>
                      <span className="text-xs">{task.progress}%</span>
                    </div>
                  </td>
                  <td className="p-4 text-xs">{task.slaTargetAt.slice(0, 16)}</td>
                  <td className="p-4"><button onClick={() => setSelectedTask(task)} className="text-xs text-primary hover:underline">详情</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  if (view === 'list') return renderListView();

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">任务管理</h1>
          <p className="text-sm text-muted-foreground mt-1">任务分配、状态流转、异常回填、日志审计</p>
        </div>
        <div className="flex items-center gap-2">
          <button disabled className="px-3 py-1.5 text-xs bg-primary text-primary-foreground rounded-md">看板</button>
          <button onClick={() => setView('list')} className="px-3 py-1.5 text-xs border border-border rounded-md hover:bg-muted">列表</button>
          <button onClick={() => { setNewTaskStatus(undefined); setShowNewModal(true); }} className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg">
            <Plus className="size-4" /> 新建任务
          </button>
        </div>
      </div>

      {/* Search & toolbar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input type="search" placeholder="搜索任务..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-lg border border-border bg-card text-sm" />
        </div>
        <button onClick={() => setSortBy(sortBy === 'date' ? 'progress' : 'date')}
          className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
          <ArrowUpDown className="size-4" /> {sortBy === 'date' ? '按日期' : '按进度'}
        </button>
        {search && <span className="text-xs text-muted-foreground">找到 {filteredTasks.length} 个任务</span>}
      </div>

      {/* Kanban */}
      <div className="grid grid-cols-4 gap-4">
        {COLUMNS.map((col) => {
          const Icon = col.icon;
          const colTasks = filteredTasks.filter((t) => t.status === col.key);
          return (
            <div key={col.key} className="bg-muted/30 rounded-xl p-3">
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                  <Icon className="size-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{col.label}</span>
                  <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">{colTasks.length}</span>
                </div>
                <button onClick={() => { setNewTaskStatus(col.key); setShowNewModal(true); }}>
                  <Plus className="size-4 text-muted-foreground hover:text-foreground" />
                </button>
              </div>
              <div className="space-y-3">
                {colTasks.map((task) => (
                  <TaskCard key={task.taskId} task={task} onClick={() => setSelectedTask(task)} />
                ))}
                {colTasks.length === 0 && (
                  <div className="text-center py-6 text-xs text-muted-foreground">
                    暂无任务
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showNewModal && <NewTaskModal onClose={() => setShowNewModal(false)} defaultStatus={newTaskStatus} />}
      {selectedTask && <TaskDetailDrawer task={selectedTask} onClose={() => setSelectedTask(null)} />}
    </div>
  );
}
