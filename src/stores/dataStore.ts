import { create } from 'zustand';
import type { Campaign, Placement, Asset, MonitorTask, AuditLog } from '@/types/domain';
import {
  mockCampaigns,
  mockPlacements,
  mockAssets,
  mockMonitorTasks,
  mockAuditLogs,
} from '@/mocks/data';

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

interface DataState {
  // Collections
  campaigns: Campaign[];
  placements: Placement[];
  assets: Asset[];
  tasks: MonitorTask[];
  auditLogs: AuditLog[];
  ganttTasks: GanttTask[];

  // Campaign mutations
  setCampaigns: (campaigns: Campaign[]) => void;

  // Placement mutations
  updatePlacementScore: (id: string, score: number, recommendation: 'high' | 'medium' | 'low') => void;

  // Asset mutations
  addAsset: (asset: Asset) => void;
  removeAsset: (id: string) => void;

  // Task mutations
  addTask: (task: MonitorTask) => void;
  updateTask: (id: string, patch: Partial<MonitorTask>) => void;
  removeTask: (id: string) => void;

  // Audit mutations
  addAuditLog: (log: AuditLog) => void;
  addAuditLogs: (logs: AuditLog[]) => void;

  // Gantt mutations
  addGanttTask: (task: GanttTask) => void;
  updateGanttTask: (id: string, patch: Partial<GanttTask>) => void;
  setGanttTasks: (tasks: GanttTask[]) => void;
}

function generateInitialGantt(): GanttTask[] {
  return [
    { id: 'G-001', name: '618大促主视觉素材准备', startDate: '2026-05-20', endDate: '2026-05-30', progress: 65, status: 'in_progress', assignee: '李明', campaignId: mockCampaigns[1].campaignId },
    { id: 'G-002', name: '夏季新品TVC拍摄', startDate: '2026-05-22', endDate: '2026-06-05', progress: 20, status: 'in_progress', assignee: '李明', campaignId: mockCampaigns[0].campaignId },
    { id: 'G-003', name: 'Meta Feed 广告位排期', startDate: '2026-05-25', endDate: '2026-06-25', progress: 0, status: 'planned', assignee: '李明', campaignId: mockCampaigns[0].campaignId },
    { id: 'G-004', name: '抖音信息流投放排期', startDate: '2026-05-20', endDate: '2026-06-18', progress: 45, status: 'in_progress', assignee: '李明', campaignId: mockCampaigns[1].campaignId },
    { id: 'G-005', name: 'Google Display 素材适配', startDate: '2026-05-28', endDate: '2026-06-10', progress: 0, status: 'planned', assignee: '王芳', campaignId: mockCampaigns[0].campaignId },
    { id: 'G-006', name: '品牌形象TVC后期制作', startDate: '2026-06-01', endDate: '2026-06-20', progress: 0, status: 'planned', assignee: '李明', campaignId: mockCampaigns[2].campaignId },
    { id: 'G-007', name: '618素材审核流程', startDate: '2026-05-18', endDate: '2026-05-28', progress: 100, status: 'completed', assignee: '王芳', campaignId: mockCampaigns[1].campaignId },
  ];
}

export const useDataStore = create<DataState>((set) => ({
  campaigns: [...mockCampaigns],
  placements: [...mockPlacements],
  assets: [...mockAssets],
  tasks: [...mockMonitorTasks],
  auditLogs: [...mockAuditLogs],
  ganttTasks: generateInitialGantt(),

  setCampaigns: (campaigns) => set({ campaigns }),

  updatePlacementScore: (id, score, recommendation) =>
    set((s) => ({
      placements: s.placements.map((p) =>
        p.placementId === id ? { ...p, compositeScore: Math.round(score * 10) / 10, recommendation } : p
      ),
    })),

  addAsset: (asset) => set((s) => ({ assets: [...s.assets, asset] })),
  removeAsset: (id) => set((s) => ({ assets: s.assets.filter((a) => a.assetId !== id) })),

  addTask: (task) => set((s) => ({ tasks: [...s.tasks, task] })),
  updateTask: (id, patch) =>
    set((s) => ({
      tasks: s.tasks.map((t) => (t.taskId === id ? { ...t, ...patch } : t)),
    })),
  removeTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.taskId !== id) })),

  addAuditLog: (log) => set((s) => ({ auditLogs: [log, ...s.auditLogs] })),
  addAuditLogs: (logs) => set((s) => ({ auditLogs: [...logs, ...s.auditLogs] })),

  addGanttTask: (task) => set((s) => ({ ganttTasks: [...s.ganttTasks, task] })),
  updateGanttTask: (id, patch) =>
    set((s) => ({
      ganttTasks: s.ganttTasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    })),
  setGanttTasks: (tasks) => set({ ganttTasks: tasks }),
}));
