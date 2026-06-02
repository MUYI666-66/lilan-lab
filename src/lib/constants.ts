import type { Role } from '@/types/domain';

// ========== 角色分组（合并导航） ==========
// 业务组：广告主 + 媒介采购
// 分析组：数据分析师 + 品牌公关 + 法务
// 管理组：管理员
export const ROLE_GROUPS = {
  business: ['advertiser', 'buyer'] as Role[],
  analysis: ['analyst', 'pr', 'legal'] as Role[],
  admin: ['admin'] as Role[],
  all: ['advertiser', 'buyer', 'analyst', 'pr', 'legal', 'admin'] as Role[],
};

// ========== 路由 ==========
export const ROUTES = {
  LOGIN: '/login',
  OVERVIEW: '/overview',
  MONITOR_SCHEDULE: '/monitor/schedule',
  MONITOR_ASSETS: '/monitor/assets',
  MONITOR_TASKS: '/monitor/tasks',
  MONITOR_AUDIT: '/monitor/audit',
  PRE_EVAL_VALUE: '/pre-eval/value-model',
  PRE_EVAL_PLACEMENTS: '/pre-eval/placements',
  PRE_EVAL_AB: '/pre-eval/ab-wizard',
  PRE_EVAL_BUDGET: '/pre-eval/budget-simulator',
  POST_EVAL_EXPOSURE: '/post-eval/exposure',
  POST_EVAL_ATTRIBUTION: '/post-eval/attribution',
  POST_EVAL_COMPETITORS: '/post-eval/competitors',
  POST_EVAL_EXPORT: '/post-eval/export',
  IMPACT_KPI: '/impact/kpi',
  IMPACT_CAUSAL: '/impact/causal',
  IMPACT_BRAND: '/impact/brand-lift',
  IMPACT_ANOMALIES: '/impact/anomalies',
  OPINION_CHANNELS: '/opinion/channels',
  OPINION_SENTIMENT: '/opinion/sentiment',
  OPINION_TOPICS: '/opinion/topics',
  OPINION_SPREAD: '/opinion/spread',
  OPINION_CRISIS: '/opinion/crisis',
  DATA_FLOW: '/data-topology/flow',
  DATA_INGESTION: '/data-topology/ingestion',
  DATA_MODELS: '/data-topology/models',
  DATA_AUDIT: '/data-topology/access-audit',
  INTEGRATIONS_PROVIDERS: '/integrations/providers',
  INTEGRATIONS_KEYS: '/integrations/keys',
  INTEGRATIONS_SYNC: '/integrations/sync-jobs',
  INTEGRATIONS_MAPPINGS: '/integrations/mappings',
  INTEGRATIONS_SECURITY: '/integrations/security',
  REPORTS_TEMPLATES: '/reports/templates',
  REPORTS_EDITOR: '/reports/editor',
  REPORTS_DASHBOARD: '/reports/dashboard-library',
  REPORTS_ANALYSIS: '/reports/analysis-pipeline',
  COMPLIANCE_RETENTION: '/compliance/retention',
  COMPLIANCE_CONSENTS: '/compliance/consents',
  COMPLIANCE_RIGHTS: '/compliance/rights-requests',
  COMPLIANCE_AUTOMATION: '/compliance/automation-disclosures',
  COMPLIANCE_AUDIT: '/compliance/audit',
  BRAND_MONITOR_DASHBOARD: '/brand-monitor/dashboard',
  BRAND_MONITOR_VIOLATIONS: '/brand-monitor/violations',
  BRAND_MONITOR_ALERTS: '/brand-monitor/alerts',
  BRAND_MONITOR_RECTIFICATIONS: '/brand-monitor/rectifications',
  BRAND_MONITOR_BRANDS: '/brand-monitor/brands',
  BRAND_MONITOR_TASKS: '/brand-monitor/tasks',
  BRAND_MONITOR_REPORTS: '/brand-monitor/reports',
  OPS_SLA: '/ops/sla',
  OPS_ALERTS: '/ops/alerts',
  OPS_LOGS: '/ops/frontend-logs',
  OPS_BACKUP: '/ops/backup-restore',
  OPS_STATUS: '/ops/status',
} as const;

// ========== 导航菜单结构 ==========
export interface NavItem {
  label: string;
  icon: string;
  path?: string;
  roles: Role[];
  priority: 'P0' | 'P1';
  children?: NavItem[];
}

export const NAVIGATION: NavItem[] = [
  // ===== 全部角色可见 =====
  { label: '总览', icon: 'LayoutDashboard', path: ROUTES.OVERVIEW, roles: ROLE_GROUPS.all, priority: 'P0' },

  // ===== 业务组 (广告主+媒介采购) + 管理员 =====
  {
    label: '媒介监测', icon: 'Monitor', roles: [...ROLE_GROUPS.business, 'admin'], priority: 'P0',
    children: [
      { label: '排期管理', icon: 'Calendar', path: ROUTES.MONITOR_SCHEDULE, roles: [...ROLE_GROUPS.business, 'admin'], priority: 'P0' },
      { label: '素材管理', icon: 'FolderOpen', path: ROUTES.MONITOR_ASSETS, roles: [...ROLE_GROUPS.business, 'admin'], priority: 'P0' },
      { label: '任务管理', icon: 'CheckSquare', path: ROUTES.MONITOR_TASKS, roles: [...ROLE_GROUPS.business, 'admin'], priority: 'P0' },
      { label: '审计日志', icon: 'FileSearch', path: ROUTES.MONITOR_AUDIT, roles: [...ROLE_GROUPS.business, 'admin'], priority: 'P0' },
    ],
  },
  {
    label: '预评估', icon: 'Target', roles: [...ROLE_GROUPS.business, 'admin'], priority: 'P0',
    children: [
      { label: '媒介价值模型', icon: 'BarChart3', path: ROUTES.PRE_EVAL_VALUE, roles: [...ROLE_GROUPS.business, 'admin'], priority: 'P0' },
      { label: '点位评估', icon: 'MapPin', path: ROUTES.PRE_EVAL_PLACEMENTS, roles: [...ROLE_GROUPS.business, 'admin'], priority: 'P0' },
      { label: 'A/B 测试向导', icon: 'GitBranch', path: ROUTES.PRE_EVAL_AB, roles: [...ROLE_GROUPS.business, 'admin'], priority: 'P0' },
      { label: '预算模拟器', icon: 'Calculator', path: ROUTES.PRE_EVAL_BUDGET, roles: [...ROLE_GROUPS.business, 'admin'], priority: 'P0' },
    ],
  },

  // ===== 业务组 + 分析组 + 管理员 =====
  {
    label: '投后评估', icon: 'TrendingUp', roles: [...ROLE_GROUPS.business, ...ROLE_GROUPS.analysis, 'admin'], priority: 'P0',
    children: [
      { label: '曝光分析', icon: 'Eye', path: ROUTES.POST_EVAL_EXPOSURE, roles: [...ROLE_GROUPS.business, ...ROLE_GROUPS.analysis, 'admin'], priority: 'P0' },
      { label: '归因分析', icon: 'Link2', path: ROUTES.POST_EVAL_ATTRIBUTION, roles: [...ROLE_GROUPS.business, ...ROLE_GROUPS.analysis, 'admin'], priority: 'P0' },
      { label: '竞品对标', icon: 'Swords', path: ROUTES.POST_EVAL_COMPETITORS, roles: [...ROLE_GROUPS.business, ...ROLE_GROUPS.analysis, 'admin'], priority: 'P0' },
      { label: '导出', icon: 'Download', path: ROUTES.POST_EVAL_EXPORT, roles: [...ROLE_GROUPS.business, ...ROLE_GROUPS.analysis, 'admin'], priority: 'P0' },
    ],
  },

  // ===== 分析组 (分析师+公关+法务) + 管理员 =====
  {
    label: '影响分析', icon: 'Activity', roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1',
    children: [
      { label: 'KPI 关联', icon: 'PieChart', path: ROUTES.IMPACT_KPI, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
      { label: '因果分析', icon: 'FlaskConical', path: ROUTES.IMPACT_CAUSAL, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
      { label: '品牌影响', icon: 'TrendingUp', path: ROUTES.IMPACT_BRAND, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
      { label: '异常检测', icon: 'AlertTriangle', path: ROUTES.IMPACT_ANOMALIES, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
    ],
  },
  {
    label: '舆情监测', icon: 'MessageCircle', roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1',
    children: [
      { label: '抓取渠道', icon: 'Radio', path: ROUTES.OPINION_CHANNELS, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
      { label: '情感分析', icon: 'Smile', path: ROUTES.OPINION_SENTIMENT, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
      { label: '主题聚类', icon: 'Tags', path: ROUTES.OPINION_TOPICS, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
      { label: '传播路径', icon: 'Share2', path: ROUTES.OPINION_SPREAD, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
      { label: '危机预警', icon: 'Siren', path: ROUTES.OPINION_CRISIS, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
    ],
  },
  {
    label: '数据平台', icon: 'Database', roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1',
    children: [
      { label: '数据流拓扑', icon: 'GitGraph', path: ROUTES.DATA_FLOW, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
      { label: '采集状态', icon: 'ArrowDownToLine', path: ROUTES.DATA_INGESTION, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
      { label: '模型管理', icon: 'Cpu', path: ROUTES.DATA_MODELS, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
      { label: '权限审计', icon: 'Shield', path: ROUTES.DATA_AUDIT, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
    ],
  },
  {
    label: '合规隐私', icon: 'ShieldCheck', roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1',
    children: [
      { label: '数据保留', icon: 'Clock', path: ROUTES.COMPLIANCE_RETENTION, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
      { label: '同意管理', icon: 'CheckCheck', path: ROUTES.COMPLIANCE_CONSENTS, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
      { label: '权利请求', icon: 'FileSignature', path: ROUTES.COMPLIANCE_RIGHTS, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
      { label: '自动化说明', icon: 'Bot', path: ROUTES.COMPLIANCE_AUTOMATION, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
      { label: '合规审计', icon: 'SearchCheck', path: ROUTES.COMPLIANCE_AUDIT, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
    ],
  },

  // ===== 分析组 + 管理员 — 品牌视觉监测 =====
  {
    label: '品牌视觉监测', icon: 'Eye', roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1',
    children: [
      { label: '监测仪表盘', icon: 'LayoutDashboard', path: ROUTES.BRAND_MONITOR_DASHBOARD, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
      { label: '违规管理', icon: 'AlertTriangle', path: ROUTES.BRAND_MONITOR_VIOLATIONS, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
      { label: '分级预警', icon: 'Siren', path: ROUTES.BRAND_MONITOR_ALERTS, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
      { label: '整改跟踪', icon: 'ClipboardCheck', path: ROUTES.BRAND_MONITOR_RECTIFICATIONS, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
      { label: '品牌资产', icon: 'Building2', path: ROUTES.BRAND_MONITOR_BRANDS, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
      { label: '监测任务', icon: 'CheckSquare', path: ROUTES.BRAND_MONITOR_TASKS, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
      { label: '季度报告', icon: 'FileText', path: ROUTES.BRAND_MONITOR_REPORTS, roles: [...ROLE_GROUPS.analysis, 'admin'], priority: 'P1' },
    ],
  },

  // ===== 业务组 + 管理员 =====
  {
    label: '集成管理', icon: 'PlugZap', roles: [...ROLE_GROUPS.business, 'admin'], priority: 'P0',
    children: [
      { label: '平台接入', icon: 'Blocks', path: ROUTES.INTEGRATIONS_PROVIDERS, roles: [...ROLE_GROUPS.business, 'admin'], priority: 'P0' },
      { label: '密钥管理', icon: 'Key', path: ROUTES.INTEGRATIONS_KEYS, roles: [...ROLE_GROUPS.business, 'admin'], priority: 'P0' },
      { label: '同步任务', icon: 'RefreshCw', path: ROUTES.INTEGRATIONS_SYNC, roles: [...ROLE_GROUPS.business, 'admin'], priority: 'P0' },
      { label: '字段映射', icon: 'ArrowLeftRight', path: ROUTES.INTEGRATIONS_MAPPINGS, roles: [...ROLE_GROUPS.business, 'admin'], priority: 'P0' },
      { label: '安全设置', icon: 'Lock', path: ROUTES.INTEGRATIONS_SECURITY, roles: [...ROLE_GROUPS.business, 'admin'], priority: 'P0' },
    ],
  },
  { label: '报表中心', icon: 'FileText', path: ROUTES.REPORTS_TEMPLATES, roles: [...ROLE_GROUPS.business, ...ROLE_GROUPS.analysis, 'admin'], priority: 'P0' },

  // ===== 管理员专享 =====
  {
    label: '运维监控', icon: 'Server', roles: ['admin'], priority: 'P1',
    children: [
      { label: 'SLA 面板', icon: 'Gauge', path: ROUTES.OPS_SLA, roles: ['admin'], priority: 'P1' },
      { label: '告警订阅', icon: 'Bell', path: ROUTES.OPS_ALERTS, roles: ['admin'], priority: 'P1' },
      { label: '前端日志', icon: 'ScrollText', path: ROUTES.OPS_LOGS, roles: ['admin'], priority: 'P1' },
      { label: '备份恢复', icon: 'HardDrive', path: ROUTES.OPS_BACKUP, roles: ['admin'], priority: 'P1' },
      { label: '系统状态', icon: 'Activity', path: ROUTES.OPS_STATUS, roles: ['admin'], priority: 'P1' },
    ],
  },
];

// ========== 设计 Token ==========
export const DESIGN_TOKENS = {
  colors: {
    primary: '#2563EB',
    primaryLight: '#3B82F6',
    accent: '#0F172A',
    success: '#059669',
    danger: '#DC2626',
    warning: '#D97706',
    neutral: {
      50: '#FAFAFA',
      100: '#F5F5F5',
      200: '#E5E5E5',
      300: '#D4D4D4',
      400: '#A3A3A3',
      500: '#737373',
      600: '#525252',
      700: '#404040',
      800: '#262626',
      900: '#171717',
    },
  },
  spacing: { xs: 8, sm: 16, md: 24, lg: 32, xl: 48 },
  radius: { sm: 8, md: 12, lg: 16 },
  duration: { fast: 160, normal: 240, slow: 320 },
} as const;

// ========== 错误码映射 ==========
export const ERROR_MESSAGES: Record<string, string> = {
  AUTH_REQUIRED: '请先登录',
  AUTH_EXPIRED: '第三方平台授权已过期，请重新授权',
  PERMISSION_DENIED: '权限不足，请联系管理员',
  VALIDATION_ERROR: '输入数据校验失败',
  FILE_TOO_LARGE: '文件过大，请压缩或分片上传',
  CONFLICT_UPDATE: '数据冲突，请刷新后重试',
  RATE_LIMITED_UPSTREAM: '上游接口限流，请稍后重试',
  REPORT_TOO_LARGE: '报表数据量过大，请收窄查询范围',
  PARTIAL_DATA: '部分数据不可用，已展示可用部分',
  MODEL_UNAVAILABLE: '模型服务暂不可用',
  UPSTREAM_UNAVAILABLE: '上游服务不可用',
  PROCESSING_TIMEOUT: '处理超时，已转为后台任务',
  COMPLIANCE_BLOCKED: '操作被合规策略阻止',
  SERVICE_DEGRADED: '服务降级中，部分功能受限',
};
