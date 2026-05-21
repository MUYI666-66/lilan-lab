// ========== 角色与权限 ==========
export type Role = 'advertiser' | 'buyer' | 'analyst' | 'pr' | 'legal' | 'admin';

export interface Permission {
  view: boolean;
  edit: boolean;
  delete: boolean;
  export: boolean;
  approve: boolean;
}

// ========== 通用类型 ==========
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface JobStatus {
  jobId: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  result?: unknown;
  error?: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  requestId: string;
  jobStatus?: string;
  partialData?: boolean;
  sourceWarnings?: SourceWarning[];
  data: T;
  error?: ApiError;
}

export interface ApiError {
  code: string;
  message: string;
  requestId: string;
  details?: Record<string, unknown>;
}

export interface SourceWarning {
  provider: string;
  code: string;
  message: string;
}

export type AsyncState = 'loading' | 'empty' | 'error' | 'success' | 'partial';

// ========== 广告活动 ==========
export interface Campaign {
  campaignId: string;
  name: string;
  objective: 'awareness' | 'consideration' | 'conversion';
  brandId: string;
  status: 'draft' | 'planned' | 'active' | 'monitoring' | 'completed' | 'paused';
  startDate: string;
  endDate: string;
  budget: {
    currency: string;
    planned: number;
    spent: number;
  };
  owners: string[];
  lastSyncAt: string;
}

// ========== 媒介点位 ==========
export interface Placement {
  placementId: string;
  campaignId: string;
  channel: string;
  region: string;
  audienceSegment: string;
  inventoryScore: number;
  audienceFitScore: number;
  brandSafetyScore: number;
  estimatedCpm: number;
  estimatedCtr: number;
  estimatedConversionRate: number;
  compositeScore: number;
  recommendation: 'high' | 'medium' | 'low';
}

// ========== 素材 ==========
export interface Asset {
  assetId: string;
  campaignId: string;
  assetType: 'video' | 'image' | 'audio' | 'text';
  fileName: string;
  durationSec?: number;
  aspectRatio?: string;
  dedupeHash: string;
  currentVersionId: string;
  versions: AssetVersion[];
  transcodeStatus: 'pending' | 'processing' | 'succeeded' | 'failed';
  reviewStatus: 'pending' | 'approved' | 'rejected';
}

export interface AssetVersion {
  versionId: string;
  label: string;
  createdAt: string;
  checksum?: string;
  reviewStatus?: string;
}

// ========== 监测任务 ==========
export interface MonitorTask {
  taskId: string;
  campaignId: string;
  placementId: string;
  taskType: string;
  status: 'todo' | 'in_progress' | 'blocked' | 'done';
  assignee: string;
  progress: number;
  blockingReason?: string;
  slaTargetAt: string;
  updatedAt: string;
}

// ========== 归因 ==========
export interface AttributionPath {
  pathId: string;
  sourceModel: string;
  lookbackWindowDays: number;
  touchpoints: Touchpoint[];
  conversionType: string;
  conversionValue: number;
  partialData: boolean;
}

export interface Touchpoint {
  step: number;
  channel: string;
  credit: number;
}

// ========== 竞品 ==========
export interface CompetitorMatrix {
  brand: string;
  metrics: {
    impressionShare: number;
    voiceShare: number;
    engagementRate: number;
    sentimentScore: number;
  };
  trend: 'up' | 'down' | 'stable';
}

// ========== KPI ==========
export interface KpiCard {
  id: string;
  label: string;
  value: number;
  format: 'number' | 'currency' | 'percentage' | 'ratio';
  change: number;
  changeType: 'increase' | 'decrease' | 'neutral';
  trend: number[];
}

// ========== 预警 ==========
export interface Alert {
  alertId: string;
  brand: string;
  topic: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  sentimentScore: number;
  sourceCount: number;
  topChannels: string[];
  firstDetectedAt: string;
  recommendedActions: string[];
}

// ========== 集成 ==========
export interface IntegrationProvider {
  providerId: string;
  providerName: string;
  authType: string;
  credentialStatus: 'active' | 'expiring_soon' | 'expired' | 'disconnected';
  rateLimitMode: string;
  lastSyncJobId: string;
  lastSyncStatus: string;
  retryAfter?: number;
}

// ========== 审计 ==========
export interface AuditLog {
  logId: string;
  actorId: string;
  actorName: string;
  objectType: string;
  objectId: string;
  action: string;
  diffJson?: string;
  createdAt: string;
}

// ========== 导出 ==========
export interface ExportJob {
  jobId: string;
  format: 'csv' | 'pdf' | 'png';
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  downloadUrl?: string;
  createdAt: string;
}

// ========== 全局筛选器 ==========
export interface GlobalFilters {
  campaignId: string | null;
  dateRange: { from: string; to: string } | null;
  channels: string[];
  regions: string[];
  audienceSegments: string[];
}
