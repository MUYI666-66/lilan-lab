import { useState } from 'react';
import { mockMonitorTasks } from '@/mocks/data';
import { cn } from '@/lib/utils';
import {
  Plus, Search, Filter, MoreHorizontal, Clock, AlertTriangle,
  CheckCircle2, Circle, User2, Calendar, ArrowUpDown,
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

// 看板列
const COLUMNS = [
  { key: 'todo', label: '待开始', icon: Circle, count: 1 },
  { key: 'in_progress', label: '进行中', icon: Clock, count: 1 },
  { key: 'blocked', label: '阻塞', icon: AlertTriangle, count: 1 },
  { key: 'done', label: '已完成', icon: CheckCircle2, count: 1 },
];

function TaskCard({ task }: { task: typeof mockMonitorTasks[0] }) {
  const status = statusConfig[task.status] || statusConfig.todo;

  return (
    <div className="bg-card border border-border rounded-lg p-4 hover:shadow-sm transition-shadow cursor-pointer group">
      <div className="flex items-start justify-between mb-2">
        <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', status.color)}>{status.label}</span>
        <button className="opacity-0 group-hover:opacity-100 transition-opacity">
          <MoreHorizontal className="size-4 text-muted-foreground" />
        </button>
      </div>

      <p className="text-sm font-medium mb-1">{typeConfig[task.taskType] || task.taskType}</p>
      <p className="text-xs text-muted-foreground mb-3">任务 {task.taskId}</p>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
          <span>进度</span><span>{task.progress}%</span>
        </div>
        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
          <div
            className={cn('h-full rounded-full transition-all', task.status === 'blocked' ? 'bg-destructive' : 'bg-primary')}
            style={{ width: `${task.progress}%` }}
          />
        </div>
      </div>

      {/* Meta */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <User2 className="size-3" />
          {task.assignee === 'u_buyer_01' ? '李明' : '王芳'}
        </div>
        <div className="flex items-center gap-1">
          <Calendar className="size-3" />
          {task.slaTargetAt.slice(5, 16)}
        </div>
      </div>

      {task.blockingReason && (
        <div className="mt-2 p-2 rounded bg-destructive/5 border border-destructive/10 text-xs text-destructive">
          <AlertTriangle className="size-3 inline mr-1" />{task.blockingReason}
        </div>
      )}
    </div>
  );
}

export function TasksPage() {
  const [search, setSearch] = useState('');
  const [view, setView] = useState<'kanban' | 'list'>('kanban');

  if (view === 'list') {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">任务管理</h1>
            <p className="text-sm text-muted-foreground mt-1">任务分配、状态流转、异常回填、日志审计</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setView('kanban')} className="px-3 py-1.5 text-xs border border-border rounded-md hover:bg-muted">看板</button>
            <button className="px-3 py-1.5 text-xs bg-primary text-primary-foreground rounded-md">列表</button>
            <button className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg">
              <Plus className="size-4" /> 新建任务
            </button>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left p-4 font-medium">任务ID</th>
                <th className="text-left p-4 font-medium">类型</th>
                <th className="text-left p-4 font-medium">状态</th>
                <th className="text-left p-4 font-medium">负责人</th>
                <th className="text-left p-4 font-medium">进度</th>
                <th className="text-left p-4 font-medium">SLA 截止</th>
                <th className="text-left p-4 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {mockMonitorTasks.map((task) => {
                const status = statusConfig[task.status];
                return (
                  <tr key={task.taskId} className="border-b border-border/50 hover:bg-muted/20">
                    <td className="p-4 font-mono text-xs">{task.taskId}</td>
                    <td className="p-4">{typeConfig[task.taskType] || task.taskType}</td>
                    <td className="p-4"><span className={cn('text-xs px-2 py-0.5 rounded-full', status.color)}>{status.label}</span></td>
                    <td className="p-4">{task.assignee === 'u_buyer_01' ? '李明' : '王芳'}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full" style={{ width: `${task.progress}%` }} />
                        </div>
                        <span className="text-xs">{task.progress}%</span>
                      </div>
                    </td>
                    <td className="p-4 text-xs">{task.slaTargetAt.slice(0, 16)}</td>
                    <td className="p-4"><button className="text-xs text-primary hover:underline">详情</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">任务管理</h1>
          <p className="text-sm text-muted-foreground mt-1">任务分配、状态流转、异常回填、日志审计</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setView('list')} className="px-3 py-1.5 text-xs bg-primary text-primary-foreground rounded-md">看板</button>
          <button onClick={() => setView('list')} className="px-3 py-1.5 text-xs border border-border rounded-md hover:bg-muted">列表</button>
          <button className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg">
            <Plus className="size-4" /> 新建任务
          </button>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            type="search" placeholder="搜索任务..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-lg border border-border bg-card text-sm"
          />
        </div>
        <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
          <Filter className="size-4" /> 筛选
        </button>
        <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
          <ArrowUpDown className="size-4" /> 排序
        </button>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-4 gap-4">
        {COLUMNS.map((col) => {
          const Icon = col.icon;
          const tasks = mockMonitorTasks.filter((t) => t.status === col.key);
          return (
            <div key={col.key} className="bg-muted/30 rounded-xl p-3">
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                  <Icon className="size-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{col.label}</span>
                  <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">{tasks.length}</span>
                </div>
                <button><Plus className="size-4 text-muted-foreground" /></button>
              </div>
              <div className="space-y-3">
                {tasks.map((task) => (
                  <TaskCard key={task.taskId} task={task} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
