// Brand Visual Monitoring System types

export type AlertLevel = 'blue' | 'yellow' | 'orange' | 'red';
export type ViolationSeverity = 'low' | 'medium' | 'high' | 'critical';
export type RectificationStatus = 'pending' | 'in_progress' | 'submitted' | 'verified' | 'overdue';
export type MonitorChannel = 'ecommerce' | 'social' | 'offline' | 'live' | 'tv';
export type MonitorFrequency = 'hourly' | 'daily' | 'weekly' | 'monthly';

export interface BrandInfo {
  brand_id: string;
  name: string;
  name_cn: string;
  logo_hash?: string;
  primary_color?: string;
  secondary_color?: string;
  font_family?: string;
  vi_spec_url?: string;
  status: string;
  asset_count: number;
  created_at: string;
  updated_at: string;
}

export interface BrandAsset {
  asset_id: string;
  brand_id: string;
  asset_type: string;
  file_path: string;
  sha256: string;
  embedding_json?: string;
  created_at: string;
}

export interface MonitorTask {
  task_id: string;
  brand_id: string;
  channel: MonitorChannel;
  platform: string;
  keywords: string[];
  frequency: MonitorFrequency;
  status: string;
  last_run_at?: string;
  next_run_at?: string;
  total_runs: number;
  total_findings: number;
  created_at: string;
}

export interface MonitorResult {
  result_id: string;
  task_id: string;
  source_url?: string;
  source_platform?: string;
  content_type?: string;
  ocr_text?: string;
  logo_detected: string;
  logo_match_score?: number;
  aigc_flag: string;
  aigc_score?: number;
  violation_flag: string;
  violation_type?: string;
  severity?: string;
  captured_at: string;
}

export interface Violation {
  violation_id: string;
  result_id: string;
  brand_id: string;
  province_id: string;
  violation_type: string;
  title: string;
  description?: string;
  severity: ViolationSeverity;
  channel: string;
  platform?: string;
  evidence_path?: string;
  source_url?: string;
  status: string;
  rectification_status: RectificationStatus;
  rectification_deadline?: string;
  detection_json?: DetectionResult;
  reported_at: string;
  created_at: string;
}

export interface DetectionResult {
  violation_flag?: boolean;
  violation_type?: string;
  severity?: string;
  final_risk_score?: number;
  verdict?: string;
  risk_components?: {
    logo_match_contribution: number;
    approved_diff_contribution: number;
    text_risk_contribution: number;
    channel_contribution: number;
    recurrence_contribution: number;
  };
  ad_law_flags?: string[];
  logo_match_score?: number;
  ocr_confidence?: number;
  text_risk_score?: number;
  aigc_score?: number;
  stage_results?: Record<string, any>;
}

export interface Alert {
  alert_id: string;
  province_id: string;
  level: AlertLevel;
  title: string;
  description?: string;
  violation_count: string;
  high_severity_count: string;
  triggered_by_json?: {
    total_score: number;
    level: string;
    case_count: number;
    high_critical_count: number;
    case_details: Array<{
      violation_id: string;
      severity: string;
      channel: string;
      case_score: number;
      recurrence: boolean;
    }>;
  };
  status: string;
  created_at: string;
  resolved_at?: string;
}

export interface Province {
  province_id: string;
  name: string;
  code: string;
  region?: string;
  risk_level: string;
  active_violations: string;
  last_report_date?: string;
}

export interface Rectification {
  rect_id: string;
  violation_id: string;
  action_required: string;
  deadline: string;
  assigned_to: string;
  status: RectificationStatus;
  evidence_before_path?: string;
  evidence_after_path?: string;
  verified_by?: string;
  verified_at?: string;
  created_at: string;
}

export interface QuarterlyReport {
  report_id: string;
  quarter: string;
  year: string;
  title: string;
  summary?: string;
  total_violations: string;
  resolved_count: string;
  pending_count: string;
  province_stats_json?: Record<string, any>;
  channel_stats_json?: Record<string, any>;
  file_path?: string;
  status: string;
  published_at?: string;
  created_at: string;
}

export interface DashboardStats {
  total_violations: number;
  pending_rectifications: number;
  active_alerts: number;
  monitored_platforms: number;
  province_breakdown: Array<{ name: string; code: string; risk: string; violations: number }>;
  severity_breakdown: Array<{ severity: string; count: number }>;
  channel_breakdown: Array<{ channel: string; count: number }>;
  recent_violations: Array<{ id: string; title: string; severity: string; channel: string; status: string; date: string }>;
  trend_data: Array<Record<string, any>>;
}

export interface LogoCompareResult {
  brand_name: string;
  candidate_hash: string;
  logo_comparison: {
    best_match_asset_id?: string;
    similarity: number;
    verdict: 'match' | 'suspicious' | 'no_match' | 'error';
    all_scores: Array<{ asset_id: string; similarity: number }>;
  };
  color_compliance?: {
    primary_color_compliant: boolean;
    primary_distance: number;
    detected_dominants: string[];
    official_primary: string;
  };
}
