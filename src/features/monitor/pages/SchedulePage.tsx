import { useState } from 'react';
import { mockCampaigns, mockMonitorTasks } from '@/mocks/data';
import { cn } from '@/lib/utils';
import { Calendar, ChevronLeft, ChevronRight, Filter, Plus, MoreHorizontal, AlertTriangle, CheckCircle2, Clock, Circle } from 'lucide-react';

// ========== 简易甘特图组件 ==========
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

function generateGanttData(): GanttTask[] {
  const campaigns = mockCampaigns;
  return [
    { id: 'G-001', name: '618大促主视觉素材准备', startDate: '2026-05-20', endDate: '2026-05-30', progress: 65, status: 'in_progress', assignee: '李明', campaignId: campaigns[1].campaignId },
    { id: 'G-002', name: '夏季新品TVC拍摄', startDate: '2026-05-22', endDate: '2026-06-05', progress: 20, status: 'in_progress', assignee: '李明', campaignId: campaigns[0].campaignId },
    { id: 'G-003', name: 'Meta Feed 广告位排期', startDate: '2026-05-25', endDate: '2026-06-25', progress: 0, status: 'planned', assignee: '李明', campaignId: campaigns[0].campaignId },
    { id: 'G-004', name: '抖音信息流投放排期', startDate: '2026-05-20', endDate: '2026-06-18', progress: 45, status: 'in_progress', assignee: '李明', campaignId: campaigns[1].campaignId },
    { id: 'G-005', name: 'Google Display 素材适配', startDate: '2026-05-28', endDate: '2026-06-10', progress: 0, status: 'planned', assignee: '王芳', campaignId: campaigns[0].campaignId },
    { id: 'G-006', name: '品牌形象TVC后期制作', startDate: '2026-06-01', endDate: '2026-06-20', progress: 0, status: 'planned', assignee: '李明', campaignId: campaigns[2].campaignId },
    { id: 'G-007', name: '618素材审核流程', startDate: '2026-05-18', endDate: '2026-05-28', progress: 100, status: 'completed', assignee: '王芳', campaignId: campaigns[1].campaignId },
  ];
}

const MONTHS = ['2026-05', '2026-06', '2026-07'];
const DAY_WIDTH = 28; // px per day

function GanttChart() {
  const [tasks] = useState<GanttTask[]>(generateGanttData);
  const [scrollOffset, setScrollOffset] = useState(0);

  const startDate = new Date('2026-05-15');
  const endDate = new Date('2026-07-10');
  const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  const totalWidth = totalDays * DAY_WIDTH;

  const statusIcon = {
    planned: <Circle className="size-3 text-muted-foreground" />,
    in_progress: <Clock className="size-3 text-primary" />,
    completed: <CheckCircle2 className="size-3 text-success" />,
    delayed: <AlertTriangle className="size-3 text-destructive" />,
  };
  const statusBar = {
    planned: 'bg-muted-foreground/20',
    in_progress: 'bg-primary',
    completed: 'bg-success',
    delayed: 'bg-destructive',
  };

  function getBarLeft(start: string): number {
    const d = new Date(start);
    const offset = Math.ceil((d.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    return offset * DAY_WIDTH;
  }

  function getBarWidth(s: string, e: string): number {
    const start = new Date(s);
    const end = new Date(e);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(days * DAY_WIDTH, 60);
  }

  // Generate month labels
  const monthLabels: { label: string; left: number }[] = [];
  for (const month of MONTHS) {
    const d = new Date(month + '-01');
    const left = Math.ceil((d.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) * DAY_WIDTH;
    monthLabels.push({ label: month, left });
  }

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <button onClick={() => setScrollOffset(Math.max(0, scrollOffset - 200))} className="p-1 rounded hover:bg-muted"><ChevronLeft className="size-4" /></button>
          <button onClick={() => setScrollOffset(scrollOffset + 200)} className="p-1 rounded hover:bg-muted"><ChevronRight className="size-4" /></button>
          <span className="text-sm font-medium ml-2">2026年5月 — 7月</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1 px-3 py-1.5 text-xs border border-border rounded-md hover:bg-muted"><Filter className="size-3" /> 筛选</button>
          <button className="flex items-center gap-1 px-3 py-1.5 text-xs bg-primary text-primary-foreground rounded-md hover:bg-primary/90"><Plus className="size-3" /> 新建排期</button>
        </div>
      </div>

      {/* Gantt */}
      <div className="overflow-x-auto" style={{ maxHeight: 400 }}>
        <div style={{ width: totalWidth, minWidth: '100%' }}>
          {/* Month header */}
          <div className="flex border-b border-border h-8 relative">
            {monthLabels.map((m, i) => (
              <div key={i} className="absolute top-1 text-xs font-medium text-muted-foreground" style={{ left: m.left + 8 }}>
                {m.label}
              </div>
            ))}
          </div>

          {/* Task rows */}
          {tasks.map((task, idx) => (
            <div key={task.id} className={cn('flex items-center h-12 border-b border-border/50 hover:bg-muted/30 transition-colors', idx % 2 === 0 && 'bg-muted/10')}>
              {/* Task info */}
              <div className="w-48 shrink-0 px-3 py-2 border-r border-border">
                <p className="text-xs font-medium truncate">{task.name}</p>
                <p className="text-[10px] text-muted-foreground">{task.assignee}</p>
              </div>
              {/* Bar area */}
              <div className="flex-1 relative h-full">
                <div
                  className="absolute top-2 h-8 rounded-md flex items-center px-2 gap-1 cursor-pointer hover:brightness-95 transition-all"
                  style={{
                    left: getBarLeft(task.startDate),
                    width: getBarWidth(task.startDate, task.endDate),
                  }}
                >
                  <div className={cn('flex-1 h-2 rounded-full overflow-hidden', statusBar[task.status])}>
                    <div
                      className="h-full bg-white/30 rounded-full transition-all"
                      style={{ width: `${100 - task.progress}%`, marginLeft: `${task.progress}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-medium whitespace-nowrap">
                    {task.status === 'completed' ? '✓' : `${task.progress}%`}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 px-4 py-2 border-t border-border text-xs text-muted-foreground">
        <span className="flex items-center gap-1"><Circle className="size-3" /> 计划中</span>
        <span className="flex items-center gap-1"><Clock className="size-3 text-primary" /> 进行中</span>
        <span className="flex items-center gap-1"><CheckCircle2 className="size-3 text-success" /> 已完成</span>
        <span className="flex items-center gap-1"><AlertTriangle className="size-3 text-destructive" /> 延期</span>
      </div>
    </div>
  );
}

// ========== 主页面 ==========
export function SchedulePage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">排期管理</h1>
          <p className="text-sm text-muted-foreground mt-1">管理投放排期、拖拽调整时间、版本对比</p>
        </div>
        <div className="flex items-center gap-2">
          <select className="text-sm border border-border rounded-lg px-3 py-2 bg-card">
            <option>全部活动</option>
            {mockCampaigns.map((c) => <option key={c.campaignId} value={c.campaignId}>{c.name}</option>)}
          </select>
          <button className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">
            <Plus className="size-4" /> 新建排期
          </button>
        </div>
      </div>

      <GanttChart />

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '排期总数', value: '7', sub: '2 个进行中' },
          { label: '按时完成率', value: '85.7%', sub: '6/7 项' },
          { label: '待审核', value: '3', sub: '需本周处理' },
          { label: '即将到期', value: '2', sub: '3天内到期' },
        ].map((stat) => (
          <div key={stat.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="text-2xl font-bold mt-1">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{stat.sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
