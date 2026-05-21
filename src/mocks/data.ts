import type {
  Campaign,
  Placement,
  Asset,
  MonitorTask,
  AttributionPath,
  CompetitorMatrix,
  KpiCard,
  Alert,
  IntegrationProvider,
  AuditLog,
  ExportJob,
} from '@/types/domain';

// ========== 活动数据 ==========
export const mockCampaigns: Campaign[] = [
  {
    campaignId: 'CMP-202605-001',
    name: '夏季新品上市整合投放',
    objective: 'awareness',
    brandId: 'BR-001',
    status: 'monitoring',
    startDate: '2026-06-01',
    endDate: '2026-07-15',
    budget: { currency: 'CNY', planned: 3000000, spent: 1280000 },
    owners: ['u_advertiser_01', 'u_buyer_01'],
    lastSyncAt: '2026-05-20T10:30:00+08:00',
  },
  {
    campaignId: 'CMP-202605-002',
    name: '618电商大促投放',
    objective: 'conversion',
    brandId: 'BR-001',
    status: 'active',
    startDate: '2026-05-20',
    endDate: '2026-06-20',
    budget: { currency: 'CNY', planned: 5000000, spent: 3200000 },
    owners: ['u_advertiser_01'],
    lastSyncAt: '2026-05-21T08:00:00+08:00',
  },
  {
    campaignId: 'CMP-202605-003',
    name: '品牌年轻化形象 campaign',
    objective: 'consideration',
    brandId: 'BR-001',
    status: 'planned',
    startDate: '2026-07-01',
    endDate: '2026-08-30',
    budget: { currency: 'CNY', planned: 2000000, spent: 0 },
    owners: ['u_advertiser_01', 'u_buyer_01'],
    lastSyncAt: '2026-05-19T16:00:00+08:00',
  },
];

// ========== 点位数据 ==========
export const mockPlacements: Placement[] = [
  {
    placementId: 'PLC-META-118', campaignId: 'CMP-202605-001', channel: 'meta_feed',
    region: '华东', audienceSegment: '25-34 女性 美妆兴趣',
    inventoryScore: 82, audienceFitScore: 91, brandSafetyScore: 88,
    estimatedCpm: 39.5, estimatedCtr: 0.021, estimatedConversionRate: 0.034,
    compositeScore: 86.4, recommendation: 'high',
  },
  {
    placementId: 'PLC-GDN-042', campaignId: 'CMP-202605-001', channel: 'google_display',
    region: '全国', audienceSegment: '18-44 泛兴趣',
    inventoryScore: 74, audienceFitScore: 68, brandSafetyScore: 90,
    estimatedCpm: 12.8, estimatedCtr: 0.008, estimatedConversionRate: 0.012,
    compositeScore: 68.5, recommendation: 'medium',
  },
  {
    placementId: 'PLC-DOU-203', campaignId: 'CMP-202605-002', channel: 'douyin_feed',
    region: '华南', audienceSegment: '18-30 潮流兴趣',
    inventoryScore: 91, audienceFitScore: 87, brandSafetyScore: 75,
    estimatedCpm: 55.0, estimatedCtr: 0.035, estimatedConversionRate: 0.052,
    compositeScore: 81.2, recommendation: 'high',
  },
];

// ========== 素材数据 ==========
export const mockAssets: Asset[] = [
  {
    assetId: 'AST-VID-001', campaignId: 'CMP-202605-001', assetType: 'video',
    fileName: 'summer_launch_v3.mp4', durationSec: 15, aspectRatio: '16:9',
    dedupeHash: 'sha256:1f2ab9...', currentVersionId: 'ASTV-003',
    versions: [
      { versionId: 'ASTV-001', label: '初版', createdAt: '2026-05-02T09:00:00+08:00' },
      { versionId: 'ASTV-002', label: '法务修订版', createdAt: '2026-05-05T14:30:00+08:00' },
      { versionId: 'ASTV-003', label: '终版', createdAt: '2026-05-08T18:20:00+08:00' },
    ],
    transcodeStatus: 'succeeded', reviewStatus: 'approved',
  },
  {
    assetId: 'AST-IMG-002', campaignId: 'CMP-202605-001', assetType: 'image',
    fileName: 'banner_main_2x.png', aspectRatio: '2:1',
    dedupeHash: 'sha256:3cd8e1...', currentVersionId: 'ASTV-005',
    versions: [
      { versionId: 'ASTV-004', label: '设计稿', createdAt: '2026-05-03T10:00:00+08:00' },
      { versionId: 'ASTV-005', label: '优化版', createdAt: '2026-05-06T11:00:00+08:00' },
    ],
    transcodeStatus: 'succeeded', reviewStatus: 'approved',
  },
  {
    assetId: 'AST-VID-003', campaignId: 'CMP-202605-002', assetType: 'video',
    fileName: '618_promo_v1.mp4', durationSec: 30, aspectRatio: '9:16',
    dedupeHash: 'sha256:5ef2c4...', currentVersionId: 'ASTV-006',
    versions: [
      { versionId: 'ASTV-006', label: '618促销版', createdAt: '2026-05-15T08:00:00+08:00' },
    ],
    transcodeStatus: 'processing', reviewStatus: 'pending',
  },
];

// ========== 监测任务 ==========
export const mockMonitorTasks: MonitorTask[] = [
  {
    taskId: 'MT-202605-0098', campaignId: 'CMP-202605-001', placementId: 'PLC-META-118',
    taskType: 'material_verification', status: 'blocked', assignee: 'u_buyer_01',
    progress: 67, blockingReason: '素材版本不一致',
    slaTargetAt: '2026-05-21T18:00:00+08:00', updatedAt: '2026-05-20T15:00:00+08:00',
  },
  {
    taskId: 'MT-202605-0099', campaignId: 'CMP-202605-001', placementId: 'PLC-GDN-042',
    taskType: 'placement_review', status: 'in_progress', assignee: 'u_buyer_01',
    progress: 45, slaTargetAt: '2026-05-22T12:00:00+08:00', updatedAt: '2026-05-21T09:30:00+08:00',
  },
  {
    taskId: 'MT-202605-0100', campaignId: 'CMP-202605-002', placementId: 'PLC-DOU-203',
    taskType: 'content_review', status: 'done', assignee: 'u_analyst_01',
    progress: 100, slaTargetAt: '2026-05-20T18:00:00+08:00', updatedAt: '2026-05-20T14:00:00+08:00',
  },
  {
    taskId: 'MT-202605-0101', campaignId: 'CMP-202605-001', placementId: 'PLC-META-118',
    taskType: 'budget_check', status: 'todo', assignee: 'u_buyer_01',
    progress: 0, slaTargetAt: '2026-05-25T18:00:00+08:00', updatedAt: '2026-05-21T08:00:00+08:00',
  },
];

// ========== KPI 卡片数据 ==========
export const mockKpiCards: KpiCard[] = [
  { id: 'impressions', label: '曝光量', value: 125400000, format: 'number', change: 12.5, changeType: 'increase', trend: [98, 105, 112, 118, 122, 125] },
  { id: 'viewable_rate', label: '可视率', value: 0.638, format: 'percentage', change: 3.2, changeType: 'increase', trend: [0.58, 0.60, 0.61, 0.62, 0.63, 0.638] },
  { id: 'conversions', label: '转化数', value: 42981, format: 'number', change: 8.3, changeType: 'increase', trend: [32000, 35000, 38000, 40000, 41500, 42981] },
  { id: 'roi', label: 'ROI', value: 2.84, format: 'ratio', change: -0.5, changeType: 'decrease', trend: [3.1, 2.9, 2.95, 2.88, 2.86, 2.84] },
  { id: 'roas', label: 'ROAS', value: 4.12, format: 'ratio', change: 2.1, changeType: 'increase', trend: [3.8, 3.9, 3.95, 4.05, 4.10, 4.12] },
  { id: 'cpc', label: '平均 CPC', value: 2.35, format: 'currency', change: -5.2, changeType: 'decrease', trend: [2.8, 2.6, 2.5, 2.45, 2.38, 2.35] },
];

// ========== 归因路径数据 ==========
export const mockAttributionPaths: AttributionPath[] = [
  {
    pathId: 'PATH-001', sourceModel: 'ga4_data_driven', lookbackWindowDays: 30,
    touchpoints: [
      { step: 1, channel: 'Paid Search', credit: 0.22 },
      { step: 2, channel: 'Meta Feed', credit: 0.31 },
      { step: 3, channel: 'Video', credit: 0.17 },
      { step: 4, channel: 'Direct', credit: 0.30 },
    ],
    conversionType: 'purchase', conversionValue: 1299, partialData: false,
  },
  {
    pathId: 'PATH-002', sourceModel: 'ga4_data_driven', lookbackWindowDays: 30,
    touchpoints: [
      { step: 1, channel: 'Display', credit: 0.15 },
      { step: 2, channel: 'Social', credit: 0.35 },
      { step: 3, channel: 'Email', credit: 0.20 },
      { step: 4, channel: 'Search', credit: 0.30 },
    ],
    conversionType: 'signup', conversionValue: 0, partialData: false,
  },
];

// ========== 竞品数据 ==========
export const mockCompetitors: CompetitorMatrix[] = [
  { brand: '本品牌', metrics: { impressionShare: 32.5, voiceShare: 28.3, engagementRate: 4.2, sentimentScore: 0.62 }, trend: 'up' },
  { brand: '竞品 A', metrics: { impressionShare: 28.1, voiceShare: 31.5, engagementRate: 3.8, sentimentScore: 0.55 }, trend: 'stable' },
  { brand: '竞品 B', metrics: { impressionShare: 22.0, voiceShare: 24.8, engagementRate: 5.1, sentimentScore: 0.71 }, trend: 'up' },
  { brand: '竞品 C', metrics: { impressionShare: 17.4, voiceShare: 15.4, engagementRate: 2.9, sentimentScore: 0.38 }, trend: 'down' },
];

// ========== 预警数据 ==========
export const mockAlerts: Alert[] = [
  {
    alertId: 'ALERT-PO-001', brand: '示例品牌', topic: '新品定价争议',
    severity: 'high', sentimentScore: -0.64, sourceCount: 1248,
    topChannels: ['news', 'weibo', 'short_video_comment'],
    firstDetectedAt: '2026-05-20T08:12:00+08:00',
    recommendedActions: ['核验事实并统一口径', '30分钟内输出回应草案', '监控头部扩散节点'],
  },
  {
    alertId: 'ALERT-PO-002', brand: '示例品牌', topic: '产品包装质量投诉',
    severity: 'medium', sentimentScore: -0.42, sourceCount: 532,
    topChannels: ['xiaohongshu', 'weibo'],
    firstDetectedAt: '2026-05-21T07:30:00+08:00',
    recommendedActions: ['核实产品质量问题', '客服统一话术回复'],
  },
  {
    alertId: 'ALERT-PO-003', brand: '示例品牌', topic: 'KOL 合作争议',
    severity: 'low', sentimentScore: -0.21, sourceCount: 156,
    topChannels: ['weibo', 'douyin'],
    firstDetectedAt: '2026-05-21T09:00:00+08:00',
    recommendedActions: ['与KOL沟通后续方案', '监测话题扩散趋势'],
  },
];

// ========== 集成数据 ==========
export const mockIntegrations: IntegrationProvider[] = [
  { providerId: 'google_ads', providerName: 'Google Ads', authType: 'oauth2', credentialStatus: 'active', rateLimitMode: 'per-developer', lastSyncJobId: 'SYNC-202605-500', lastSyncStatus: 'success' },
  { providerId: 'meta_ads', providerName: 'Meta Ads', authType: 'system_user_token', credentialStatus: 'expiring_soon', rateLimitMode: 'provider_specific', lastSyncJobId: 'SYNC-202605-501', lastSyncStatus: 'partial_success', retryAfter: 120 },
  { providerId: 'ga4', providerName: 'Google Analytics 4', authType: 'oauth2', credentialStatus: 'active', rateLimitMode: 'token_bucket', lastSyncJobId: 'SYNC-202605-502', lastSyncStatus: 'success' },
  { providerId: 'crm_hubspot', providerName: 'HubSpot CRM', authType: 'api_key', credentialStatus: 'disconnected', rateLimitMode: 'daily_quota', lastSyncJobId: 'SYNC-202605-503', lastSyncStatus: 'failed' },
];

// ========== 审计日志 ==========
export const mockAuditLogs: AuditLog[] = [
  { logId: 'LOG-001', actorId: 'u_buyer_01', actorName: '李明', objectType: 'monitor_task', objectId: 'MT-202605-0098', action: 'update_status', createdAt: '2026-05-20T15:00:00+08:00', diffJson: '{"status":["todo","blocked"]}' },
  { logId: 'LOG-002', actorId: 'u_analyst_01', actorName: '王芳', objectType: 'attribution_query', objectId: 'PATH-001', action: 'run_query', createdAt: '2026-05-20T14:30:00+08:00' },
  { logId: 'LOG-003', actorId: 'u_admin_01', actorName: 'Admin', objectType: 'integration', objectId: 'meta_ads', action: 'rotate_key', createdAt: '2026-05-20T11:00:00+08:00' },
  { logId: 'LOG-004', actorId: 'u_legal_01', actorName: '赵正', objectType: 'compliance', objectId: 'REQ-RT-001', action: 'approve_retention', createdAt: '2026-05-19T16:45:00+08:00' },
];

// ========== 导出任务 ==========
export const mockExportJobs: ExportJob[] = [
  { jobId: 'EXP-001', format: 'csv', status: 'completed', progress: 100, createdAt: '2026-05-20T10:00:00+08:00', downloadUrl: '/mock/export/attribution_report.csv' },
  { jobId: 'EXP-002', format: 'pdf', status: 'processing', progress: 65, createdAt: '2026-05-21T08:30:00+08:00' },
  { jobId: 'EXP-003', format: 'png', status: 'queued', progress: 0, createdAt: '2026-05-21T09:15:00+08:00' },
];

// ========== 时序数据（图表用） ==========
export const mockTimeSeriesData = {
  exposure: Array.from({ length: 30 }, (_, i) => ({
    date: `2026-05-${String(i + 1).padStart(2, '0')}`,
    impressions: Math.floor(3_000_000 + Math.random() * 2_000_000),
    viewableImpressions: Math.floor(1_800_000 + Math.random() * 1_500_000),
    clicks: Math.floor(50_000 + Math.random() * 40_000),
    conversions: Math.floor(800 + Math.random() * 600),
    cost: Math.floor(80_000 + Math.random() * 60_000),
  })),
  channel: [
    { channel: 'Meta Feed', impressions: 42_000_000, spend: 1_680_000, conversions: 18_200 },
    { channel: 'Google Display', impressions: 28_000_000, spend: 360_000, conversions: 4_100 },
    { channel: '抖音信息流', impressions: 35_000_000, spend: 1_950_000, conversions: 15_800 },
    { channel: 'Paid Search', impressions: 12_000_000, spend: 510_000, conversions: 6_400 },
    { channel: 'Video (OTV)', impressions: 8_400_000, spend: 420_000, conversions: 1_500 },
  ],
  region: [
    { region: '华东', impressions: 45_000_000, conversions: 18_500 },
    { region: '华南', impressions: 32_000_000, conversions: 12_300 },
    { region: '华北', impressions: 28_000_000, conversions: 7_800 },
    { region: '西南', impressions: 12_000_000, conversions: 2_900 },
    { region: '华中', impressions: 8_400_000, conversions: 1_481 },
  ],
};
