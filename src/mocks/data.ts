import type {
  Campaign, Placement, Asset, MonitorTask, AttributionPath,
  CompetitorMatrix, KpiCard, Alert, IntegrationProvider, AuditLog, ExportJob,
} from '@/types/domain';

// ========== 活动数据 ==========
export const mockCampaigns: Campaign[] = [
  { campaignId: 'CMP-202605-001', name: '夏季新品上市整合投放', objective: 'awareness', brandId: 'BR-001', status: 'monitoring', startDate: '2026-06-01', endDate: '2026-07-15', budget: { currency: 'CNY', planned: 3000000, spent: 1280000 }, owners: ['u_advertiser_01', 'u_buyer_01'], lastSyncAt: '2026-05-20T10:30:00+08:00' },
  { campaignId: 'CMP-202605-002', name: '618电商大促投放', objective: 'conversion', brandId: 'BR-001', status: 'active', startDate: '2026-05-20', endDate: '2026-06-20', budget: { currency: 'CNY', planned: 5000000, spent: 3200000 }, owners: ['u_advertiser_01'], lastSyncAt: '2026-05-21T08:00:00+08:00' },
  { campaignId: 'CMP-202605-003', name: '品牌年轻化形象 campaign', objective: 'consideration', brandId: 'BR-001', status: 'planned', startDate: '2026-07-01', endDate: '2026-08-30', budget: { currency: 'CNY', planned: 2000000, spent: 0 }, owners: ['u_advertiser_01', 'u_buyer_01'], lastSyncAt: '2026-05-19T16:00:00+08:00' },
];

// ========== 点位数据 ==========
export const mockPlacements: Placement[] = [
  { placementId: 'PLC-META-118', campaignId: 'CMP-202605-001', channel: 'meta_feed', region: '华东', audienceSegment: '25-34 女性 美妆兴趣', inventoryScore: 82, audienceFitScore: 91, brandSafetyScore: 88, estimatedCpm: 39.5, estimatedCtr: 0.021, estimatedConversionRate: 0.034, compositeScore: 86.4, recommendation: 'high' },
  { placementId: 'PLC-GDN-042', campaignId: 'CMP-202605-001', channel: 'google_display', region: '全国', audienceSegment: '18-44 泛兴趣', inventoryScore: 74, audienceFitScore: 68, brandSafetyScore: 90, estimatedCpm: 12.8, estimatedCtr: 0.008, estimatedConversionRate: 0.012, compositeScore: 68.5, recommendation: 'medium' },
  { placementId: 'PLC-DOU-203', campaignId: 'CMP-202605-002', channel: 'douyin_feed', region: '华南', audienceSegment: '18-30 潮流兴趣', inventoryScore: 91, audienceFitScore: 87, brandSafetyScore: 75, estimatedCpm: 55.0, estimatedCtr: 0.035, estimatedConversionRate: 0.052, compositeScore: 81.2, recommendation: 'high' },
  { placementId: 'PLC-WB-045', campaignId: 'CMP-202605-001', channel: 'weibo', region: '全国', audienceSegment: '18-35 泛娱乐', inventoryScore: 78, audienceFitScore: 82, brandSafetyScore: 72, estimatedCpm: 28.0, estimatedCtr: 0.015, estimatedConversionRate: 0.018, compositeScore: 73.8, recommendation: 'medium' },
  { placementId: 'PLC-RED-032', campaignId: 'CMP-202605-002', channel: 'xiaohongshu', region: '华东', audienceSegment: '20-30 女性 生活方式', inventoryScore: 85, audienceFitScore: 93, brandSafetyScore: 85, estimatedCpm: 45.0, estimatedCtr: 0.028, estimatedConversionRate: 0.041, compositeScore: 85.1, recommendation: 'high' },
];

// ========== 素材数据 ==========
export const mockAssets: Asset[] = [
  { assetId: 'AST-VID-001', campaignId: 'CMP-202605-001', assetType: 'video', fileName: 'summer_launch_v3.mp4', durationSec: 15, aspectRatio: '16:9', dedupeHash: 'sha256:1f2ab9...', currentVersionId: 'ASTV-003', versions: [{ versionId: 'ASTV-001', label: '初版', createdAt: '2026-05-02T09:00:00+08:00' }, { versionId: 'ASTV-002', label: '法务修订版', createdAt: '2026-05-05T14:30:00+08:00' }, { versionId: 'ASTV-003', label: '终版', createdAt: '2026-05-08T18:20:00+08:00' }], transcodeStatus: 'succeeded', reviewStatus: 'approved' },
  { assetId: 'AST-IMG-002', campaignId: 'CMP-202605-001', assetType: 'image', fileName: 'banner_main_2x.png', aspectRatio: '2:1', dedupeHash: 'sha256:3cd8e1...', currentVersionId: 'ASTV-005', versions: [{ versionId: 'ASTV-004', label: '设计稿', createdAt: '2026-05-03T10:00:00+08:00' }, { versionId: 'ASTV-005', label: '优化版', createdAt: '2026-05-06T11:00:00+08:00' }], transcodeStatus: 'succeeded', reviewStatus: 'approved' },
  { assetId: 'AST-VID-003', campaignId: 'CMP-202605-002', assetType: 'video', fileName: '618_promo_v1.mp4', durationSec: 30, aspectRatio: '9:16', dedupeHash: 'sha256:5ef2c4...', currentVersionId: 'ASTV-006', versions: [{ versionId: 'ASTV-006', label: '618促销版', createdAt: '2026-05-15T08:00:00+08:00' }], transcodeStatus: 'processing', reviewStatus: 'pending' },
  { assetId: 'AST-IMG-004', campaignId: 'CMP-202605-003', assetType: 'image', fileName: 'youth_campaign_kv.jpg', aspectRatio: '16:9', dedupeHash: 'sha256:7a1b3c...', currentVersionId: 'ASTV-008', versions: [{ versionId: 'ASTV-007', label: '初版', createdAt: '2026-05-16T09:00:00+08:00' }, { versionId: 'ASTV-008', label: '终版', createdAt: '2026-05-18T15:00:00+08:00' }], transcodeStatus: 'succeeded', reviewStatus: 'pending' },
];

// ========== 监测任务 ==========
export const mockMonitorTasks: MonitorTask[] = [
  { taskId: 'MT-098', campaignId: 'CMP-202605-001', placementId: 'PLC-META-118', taskType: 'material_verification', status: 'blocked', assignee: 'u_buyer_01', progress: 67, blockingReason: '素材版本不一致', slaTargetAt: '2026-05-21T18:00:00+08:00', updatedAt: '2026-05-20T15:00:00+08:00' },
  { taskId: 'MT-099', campaignId: 'CMP-202605-001', placementId: 'PLC-GDN-042', taskType: 'placement_review', status: 'in_progress', assignee: 'u_buyer_01', progress: 45, slaTargetAt: '2026-05-22T12:00:00+08:00', updatedAt: '2026-05-21T09:30:00+08:00' },
  { taskId: 'MT-100', campaignId: 'CMP-202605-002', placementId: 'PLC-DOU-203', taskType: 'content_review', status: 'done', assignee: 'u_analyst_01', progress: 100, slaTargetAt: '2026-05-20T18:00:00+08:00', updatedAt: '2026-05-20T14:00:00+08:00' },
  { taskId: 'MT-101', campaignId: 'CMP-202605-001', placementId: 'PLC-META-118', taskType: 'budget_check', status: 'todo', assignee: 'u_buyer_01', progress: 0, slaTargetAt: '2026-05-25T18:00:00+08:00', updatedAt: '2026-05-21T08:00:00+08:00' },
  { taskId: 'MT-102', campaignId: 'CMP-202605-002', placementId: 'PLC-RED-032', taskType: 'placement_review', status: 'in_progress', assignee: 'u_buyer_01', progress: 78, slaTargetAt: '2026-05-23T18:00:00+08:00', updatedAt: '2026-05-21T10:00:00+08:00' },
];

// ========== 审计日志 ==========
export const mockAuditLogs: AuditLog[] = [
  { logId: 'LOG-001', actorId: 'u_buyer_01', actorName: '李明', objectType: 'monitor_task', objectId: 'MT-098', action: 'update_status', createdAt: '2026-05-20T15:00:00+08:00', diffJson: '{"status":["todo","blocked"]}' },
  { logId: 'LOG-002', actorId: 'u_analyst_01', actorName: '王芳', objectType: 'attribution_query', objectId: 'PATH-001', action: 'run_query', createdAt: '2026-05-20T14:30:00+08:00' },
  { logId: 'LOG-003', actorId: 'u_admin_01', actorName: 'Admin', objectType: 'integration', objectId: 'meta_ads', action: 'rotate_key', createdAt: '2026-05-20T11:00:00+08:00' },
  { logId: 'LOG-004', actorId: 'u_legal_01', actorName: '赵正', objectType: 'compliance', objectId: 'REQ-RT-001', action: 'approve_retention', createdAt: '2026-05-19T16:45:00+08:00' },
  { logId: 'LOG-005', actorId: 'u_buyer_01', actorName: '李明', objectType: 'campaign', objectId: 'CMP-202605-002', action: 'update_budget', createdAt: '2026-05-19T10:20:00+08:00', diffJson: '{"budget.spent":[2800000,3200000]}' },
  { logId: 'LOG-006', actorId: 'u_admin_01', actorName: 'Admin', objectType: 'user', objectId: 'u_buyer_02', action: 'create', createdAt: '2026-05-18T09:00:00+08:00' },
];

// ========== KPI 卡片 ==========
export const mockKpiCards: KpiCard[] = [
  { id: 'impressions', label: '曝光量', value: 125400000, format: 'number', change: 12.5, changeType: 'increase', trend: [98, 105, 112, 118, 122, 125] },
  { id: 'viewable_rate', label: '可视率', value: 0.638, format: 'percentage', change: 3.2, changeType: 'increase', trend: [0.58, 0.60, 0.61, 0.62, 0.63, 0.638] },
  { id: 'conversions', label: '转化数', value: 42981, format: 'number', change: 8.3, changeType: 'increase', trend: [32000, 35000, 38000, 40000, 41500, 42981] },
  { id: 'roi', label: 'ROI', value: 2.84, format: 'ratio', change: -0.5, changeType: 'decrease', trend: [3.1, 2.9, 2.95, 2.88, 2.86, 2.84] },
  { id: 'roas', label: 'ROAS', value: 4.12, format: 'ratio', change: 2.1, changeType: 'increase', trend: [3.8, 3.9, 3.95, 4.05, 4.10, 4.12] },
  { id: 'cpc', label: '平均 CPC', value: 2.35, format: 'currency', change: -5.2, changeType: 'decrease', trend: [2.8, 2.6, 2.5, 2.45, 2.38, 2.35] },
];

// ========== 归因路径 ==========
export const mockAttributionPaths: AttributionPath[] = [
  { pathId: 'PATH-001', sourceModel: 'ga4_data_driven', lookbackWindowDays: 30, touchpoints: [{ step: 1, channel: 'Paid Search', credit: 0.22 }, { step: 2, channel: 'Meta Feed', credit: 0.31 }, { step: 3, channel: 'Video', credit: 0.17 }, { step: 4, channel: 'Direct', credit: 0.30 }], conversionType: 'purchase', conversionValue: 1299, partialData: false },
  { pathId: 'PATH-002', sourceModel: 'ga4_data_driven', lookbackWindowDays: 30, touchpoints: [{ step: 1, channel: 'Display', credit: 0.15 }, { step: 2, channel: 'Social', credit: 0.35 }, { step: 3, channel: 'Email', credit: 0.20 }, { step: 4, channel: 'Search', credit: 0.30 }], conversionType: 'signup', conversionValue: 0, partialData: false },
];

// ========== 竞品矩阵 ==========
export const mockCompetitors: CompetitorMatrix[] = [
  { brand: '本品牌', metrics: { impressionShare: 32.5, voiceShare: 28.3, engagementRate: 4.2, sentimentScore: 0.62 }, trend: 'up' },
  { brand: '竞品 A', metrics: { impressionShare: 28.1, voiceShare: 31.5, engagementRate: 3.8, sentimentScore: 0.55 }, trend: 'stable' },
  { brand: '竞品 B', metrics: { impressionShare: 22.0, voiceShare: 24.8, engagementRate: 5.1, sentimentScore: 0.71 }, trend: 'up' },
  { brand: '竞品 C', metrics: { impressionShare: 17.4, voiceShare: 15.4, engagementRate: 2.9, sentimentScore: 0.38 }, trend: 'down' },
];

// ========== 舆情预警 ==========
export const mockAlerts: Alert[] = [
  { alertId: 'ALERT-001', brand: '麦克利兰', topic: '新品定价争议', severity: 'high', sentimentScore: -0.64, sourceCount: 1248, topChannels: ['微博', '抖音', '小红书'], firstDetectedAt: '2026-05-20T08:12:00+08:00', recommendedActions: ['核验事实并统一口径', '30分钟内输出回应草案', '监控头部扩散节点'] },
  { alertId: 'ALERT-002', brand: '麦克利兰', topic: '产品包装质量投诉', severity: 'medium', sentimentScore: -0.42, sourceCount: 532, topChannels: ['小红书', '微博'], firstDetectedAt: '2026-05-21T07:30:00+08:00', recommendedActions: ['核实产品质量问题', '客服统一话术回复'] },
  { alertId: 'ALERT-003', brand: '麦克利兰', topic: 'KOL 合作争议', severity: 'low', sentimentScore: -0.21, sourceCount: 156, topChannels: ['微博', '抖音'], firstDetectedAt: '2026-05-21T09:00:00+08:00', recommendedActions: ['与KOL沟通后续方案', '监测话题扩散趋势'] },
];

// ========== 集成平台 ==========
export const mockIntegrations: IntegrationProvider[] = [
  { providerId: 'google_ads', providerName: 'Google Ads', authType: 'oauth2', credentialStatus: 'active', rateLimitMode: 'per-developer', lastSyncJobId: 'SYNC-500', lastSyncStatus: 'success' },
  { providerId: 'meta_ads', providerName: 'Meta Ads', authType: 'system_user_token', credentialStatus: 'expiring_soon', rateLimitMode: 'provider_specific', lastSyncJobId: 'SYNC-501', lastSyncStatus: 'partial_success', retryAfter: 120 },
  { providerId: 'ga4', providerName: 'Google Analytics 4', authType: 'oauth2', credentialStatus: 'active', rateLimitMode: 'token_bucket', lastSyncJobId: 'SYNC-502', lastSyncStatus: 'success' },
  { providerId: 'crm_hubspot', providerName: 'HubSpot CRM', authType: 'api_key', credentialStatus: 'disconnected', rateLimitMode: 'daily_quota', lastSyncJobId: 'SYNC-503', lastSyncStatus: 'failed' },
  { providerId: 'tiktok_ads', providerName: 'TikTok Ads', authType: 'oauth2', credentialStatus: 'active', rateLimitMode: 'provider_specific', lastSyncJobId: 'SYNC-504', lastSyncStatus: 'success' },
];

// ========== 导出任务 ==========
export const mockExportJobs: ExportJob[] = [
  { jobId: 'EXP-001', format: 'csv', status: 'completed', progress: 100, createdAt: '2026-05-20T10:00:00+08:00', downloadUrl: '/mock/export/attribution_report.csv' },
  { jobId: 'EXP-002', format: 'pdf', status: 'processing', progress: 65, createdAt: '2026-05-21T08:30:00+08:00' },
  { jobId: 'EXP-003', format: 'png', status: 'queued', progress: 0, createdAt: '2026-05-21T09:15:00+08:00' },
];

// ========== 时序数据（图表通用） ==========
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
    { channel: 'Meta Feed', impressions: 42_000_000, spend: 1_680_000, conversions: 18_200, ctr: 2.1 },
    { channel: 'Google Display', impressions: 28_000_000, spend: 360_000, conversions: 4_100, ctr: 0.8 },
    { channel: '抖音信息流', impressions: 35_000_000, spend: 1_950_000, conversions: 15_800, ctr: 3.5 },
    { channel: 'Paid Search', impressions: 12_000_000, spend: 510_000, conversions: 6_400, ctr: 4.2 },
    { channel: 'Video (OTV)', impressions: 8_400_000, spend: 420_000, conversions: 1_500, ctr: 1.2 },
  ],
  region: [
    { region: '华东', impressions: 45_000_000, conversions: 18_500, spend: 2_100_000 },
    { region: '华南', impressions: 32_000_000, conversions: 12_300, spend: 1_580_000 },
    { region: '华北', impressions: 28_000_000, conversions: 7_800, spend: 1_250_000 },
    { region: '西南', impressions: 12_000_000, conversions: 2_900, spend: 580_000 },
    { region: '华中', impressions: 8_400_000, conversions: 1_481, spend: 410_000 },
  ],
};

// ========== 舆情数据 ==========
export const mockOpinionData = {
  sentimentTrend: Array.from({ length: 30 }, (_, i) => ({
    day: `05/${i + 1}`,
    positive: 45 + Math.sin(i / 4) * 10 + Math.random() * 8,
    neutral: 30 + Math.cos(i / 5) * 8 + Math.random() * 6,
    negative: 25 - Math.sin(i / 4) * 6 + Math.random() * 5,
  })),
  channels: [
    { channel: '微博', posts: 24500, engagement: 320000, avgSentiment: 0.38 },
    { channel: '小红书', posts: 18200, engagement: 580000, avgSentiment: 0.52 },
    { channel: '抖音', posts: 31200, engagement: 1250000, avgSentiment: 0.45 },
    { channel: '知乎', posts: 4200, engagement: 89000, avgSentiment: 0.28 },
    { channel: '微信公众号', posts: 6800, engagement: 210000, avgSentiment: 0.41 },
  ],
  topics: [
    { topic: '产品品质', count: 4500, sentiment: 0.62, trend: 'up' },
    { topic: '价格策略', count: 3200, sentiment: 0.21, trend: 'down' },
    { topic: '客户服务', count: 2800, sentiment: 0.35, trend: 'stable' },
    { topic: '品牌形象', count: 5100, sentiment: 0.58, trend: 'up' },
    { topic: '物流配送', count: 1800, sentiment: 0.45, trend: 'up' },
    { topic: '环保理念', count: 1200, sentiment: 0.71, trend: 'up' },
  ],
  spreadNodes: [
    { id: 'KOL-A', name: '美妆博主A', followers: 2800000, influence: 0.91, share: 35 },
    { id: 'KOL-B', name: '时尚博主B', followers: 1500000, influence: 0.85, share: 25 },
    { id: 'MEDIA-1', name: '门户媒体', followers: 5000000, influence: 0.72, share: 18 },
    { id: 'ORG', name: '官方账号', followers: 3200000, influence: 0.95, share: 22 },
  ],
};

// ========== 数据平台 ==========
export const mockDataTopology = {
  pipelines: [
    { id: 'PIPE-ads', name: '广告数据管道', source: 'Google Ads / Meta / TikTok', status: 'running', throughput: '12.5K/s', latency: '320ms', lastHourRecords: 45000000 },
    { id: 'PIPE-social', name: '社媒舆情管道', source: '微博 / 小红书 / 抖音 API', status: 'running', throughput: '8.2K/s', latency: '180ms', lastHourRecords: 29500000 },
    { id: 'PIPE-crm', name: 'CRM同步管道', source: 'HubSpot / Salesforce', status: 'degraded', throughput: '1.5K/s', latency: '2.1s', lastHourRecords: 5400000 },
    { id: 'PIPE-analytics', name: '分析数据管道', source: 'GA4 / 内部埋点', status: 'running', throughput: '25K/s', latency: '450ms', lastHourRecords: 90000000 },
  ],
  ingestion: Array.from({ length: 24 }, (_, i) => ({
    hour: `${String(i).padStart(2, '0')}:00`,
    success: Math.floor(800000 + Math.random() * 400000),
    failed: Math.floor(Math.random() * 5000),
    delayed: Math.floor(Math.random() * 20000),
  })),
  models: [
    { id: 'M-001', name: '受众标签模型', type: '分类', status: 'active', accuracy: 0.89, updatedAt: '2026-05-20' },
    { id: 'M-002', name: '转化预测模型', type: '回归', status: 'active', accuracy: 0.92, updatedAt: '2026-05-18' },
    { id: 'M-003', name: '情感分类模型', type: 'NLP', status: 'active', accuracy: 0.87, updatedAt: '2026-05-15' },
    { id: 'M-004', name: '异常检测模型', type: '聚类', status: 'training', accuracy: 0.84, updatedAt: '2026-05-22' },
    { id: 'M-005', name: '画像扩量模型', type: '生成', status: 'draft', accuracy: null, updatedAt: '2026-05-10' },
  ],
  accessLogs: Array.from({ length: 12 }, (_, i) => ({
    id: `ACC-${i + 1}`,
    user: ['李明', '王芳', '张三', 'Admin'][i % 4],
    resource: ['广告数据', '舆情数据', '分析模型', 'CRM数据'][i % 4],
    action: ['查询', '导出', '修改', '删除'][i % 4],
    status: i % 5 === 0 ? 'denied' : 'allowed',
    time: `2026-05-21 ${String(8 + i).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
  })),
};

// ========== 合规数据 ==========
export const mockComplianceData = {
  retentionPolicies: [
    { id: 'RP-001', dataType: '个人身份信息(PII)', retentionDays: 730, justification: '合同义务+法律规定', status: 'active', dataVolume: '2.3GB' },
    { id: 'RP-002', dataType: '行为日志数据', retentionDays: 90, justification: '业务分析需求', status: 'active', dataVolume: '45GB' },
    { id: 'RP-003', dataType: '广告投放数据', retentionDays: 365, justification: '广告主审计要求', status: 'active', dataVolume: '120GB' },
    { id: 'RP-004', dataType: '设备指纹数据', retentionDays: 30, justification: '安全风控', status: 'review', dataVolume: '8.5GB' },
  ],
  consentRecords: Array.from({ length: 6 }, (_, i) => ({
    id: `CN-${20260520 + i}`,
    userId: `user_${1000 + i}`,
    purpose: ['营销推广', '数据分析', '个性化推荐'][i % 3],
    status: ['granted', 'granted', 'granted', 'denied', 'withdrawn', 'expired'][i],
    channel: ['App', 'Web', '小程序', 'H5', 'App', '小程序'][i],
    consentedAt: `2026-05-${20 + i}T${10 + i}:00:00+08:00`,
  })),
  rightsRequests: [
    { id: 'RR-001', type: '数据删除', userId: 'user_2001', status: 'pending', submittedAt: '2026-05-21', sla: '2026-06-21' },
    { id: 'RR-002', type: '数据导出', userId: 'user_2002', status: 'processing', submittedAt: '2026-05-20', sla: '2026-06-20' },
    { id: 'RR-003', type: '数据更正', userId: 'user_2003', status: 'completed', submittedAt: '2026-05-18', sla: '2026-06-18' },
    { id: 'RR-004', type: '限制处理', userId: 'user_2004', status: 'pending', submittedAt: '2026-05-22', sla: '2026-06-22' },
  ],
  auditItems: [
    { id: 'AD-001', checkpoint: '数据最小化原则', status: 'pass', severity: 'high', note: '已确认收集字段均在最小必要范围内' },
    { id: 'AD-002', checkpoint: '跨境数据传输', status: 'warning', severity: 'critical', note: '部分分析数据经美国节点传输，需补充SCC标准合同条款' },
    { id: 'AD-003', checkpoint: '用户同意记录', status: 'pass', severity: 'high', note: '同意记录保存完整，时间戳可追溯' },
    { id: 'AD-004', checkpoint: '数据保留期限', status: 'fail', severity: 'high', note: '行为日志实际保留120天，超出策略规定的90天' },
  ],
};

// ========== 运维数据 ==========
export const mockOpsData = {
  slaMetrics: [
    { service: '数据采集API', uptime: 99.95, target: 99.9, p99Latency: 420, errorRate: 0.05, status: 'healthy' },
    { service: '素材转码服务', uptime: 99.82, target: 99.9, p99Latency: 2800, errorRate: 0.8, status: 'warning' },
    { service: '广告API网关', uptime: 99.99, target: 99.9, p99Latency: 180, errorRate: 0.01, status: 'healthy' },
    { service: '数据管道(Kafka)', uptime: 99.78, target: 99.5, p99Latency: 550, errorRate: 0.15, status: 'healthy' },
    { service: 'AI推理服务', uptime: 99.60, target: 99.5, p99Latency: 1200, errorRate: 0.3, status: 'healthy' },
  ],
  backendAlerts: Array.from({ length: 8 }, (_, i) => ({
    id: `BAL-${101 + i}`,
    title: ['素材转码队列积压', 'API限流触发', '数据库连接池耗尽', 'OCR服务超时', '日志存储空间不足', '证书即将过期', 'CPU使用率超标', '内存泄漏告警'][i],
    severity: ['critical', 'warning', 'critical', 'warning', 'info', 'warning', 'critical', 'warning'][i],
    service: ['转码服务', 'API网关', '数据库', 'OCR服务', '日志系统', '安全', '服务器', '应用'][i],
    time: `2026-05-21T${String(2 + i * 3).padStart(2, '0')}:00:00+08:00`,
    acknowledged: i < 3,
  })),
  frontendLogs: Array.from({ length: 12 }, (_, i) => ({
    id: `LOG-${200 + i}`,
    level: ['error', 'warn', 'info', 'info', 'error', 'warn', 'info', 'debug', 'error', 'info', 'warn', 'info'][i],
    message: [
      'API /api/attribution 返回500', '登录token即将过期', '页面加载完成 1.2s',
      '用户点击导出按钮', '素材上传接口超时 30s', '缓存命中率降至45%',
      '图表渲染完成', '组件重渲染触发', 'WebSocket连接断开重连',
      '页面路由切换 /overview→/monitor', '内存使用超过阈值80%', '用户登出成功',
    ][i],
    time: `2026-05-21T${String(8 + i).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:00+08:00`,
  })),
};

// ========== 报表数据 ==========
export const mockReportData = {
  templates: [
    { id: 'TPL-001', name: '月度投放效果报告', category: '投放分析', lastUsed: '2026-05-15', usageCount: 128 },
    { id: 'TPL-002', name: '品牌健康度季度报告', category: '品牌监测', lastUsed: '2026-05-01', usageCount: 45 },
    { id: 'TPL-003', name: '竞品分析周报', category: '竞争情报', lastUsed: '2026-05-20', usageCount: 256 },
    { id: 'TPL-004', name: '素材效果评估报告', category: '创意分析', lastUsed: '2026-05-18', usageCount: 89 },
    { id: 'TPL-005', name: '渠道效能对比报告', category: '渠道分析', lastUsed: '2026-05-19', usageCount: 167 },
  ],
  dashboards: [
    { id: 'DB-001', name: 'CEO驾驶舱', charts: 8, lastModified: '2026-05-20', sharedWith: 5 },
    { id: 'DB-002', name: '投放运营看板', charts: 12, lastModified: '2026-05-21', sharedWith: 15 },
    { id: 'DB-003', name: '品牌健康看板', charts: 6, lastModified: '2026-05-19', sharedWith: 8 },
    { id: 'DB-004', name: 'ROI追踪面板', charts: 4, lastModified: '2026-05-18', sharedWith: 10 },
  ],
};

// ========== 预评估数据 ==========
export const mockPreEvalData = {
  abTests: [
    { id: 'AB-001', name: '618主图A/B测试', status: 'running', variantA: '蓝色背景+产品', variantB: '白色背景+模特', winner: null, confidence: 0.85, improvement: 12.3 },
    { id: 'AB-002', name: '落地页转化测试', status: 'completed', variantA: '短表单(3字段)', variantB: '长表单(6字段)', winner: 'A', confidence: 0.97, improvement: 18.5 },
    { id: 'AB-003', name: '信息流文案测试', status: 'running', variantA: '痛点导向文案', variantB: '利益导向文案', winner: null, confidence: 0.72, improvement: 5.8 },
  ],
  budgetScenarios: [
    { id: 'BS-001', name: '均衡分配', totalBudget: 3000000, channels: { meta: 1000000, douyin: 1000000, search: 1000000 }, projectedROI: 3.2, projectedConversions: 52000 },
    { id: 'BS-002', name: '抖音侧重', totalBudget: 3000000, channels: { meta: 600000, douyin: 1800000, search: 600000 }, projectedROI: 2.8, projectedConversions: 48000 },
    { id: 'BS-003', name: '搜索优先', totalBudget: 3000000, channels: { meta: 500000, douyin: 500000, search: 2000000 }, projectedROI: 4.1, projectedConversions: 38000 },
  ],
};
