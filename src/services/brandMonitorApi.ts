/**
 * Brand Monitor API Client
 * Base URL: http://localhost:8000 (backend server)
 */
import type {
  BrandInfo, BrandAsset, MonitorTask, MonitorResult,
  Violation, Alert, Province, Rectification, QuarterlyReport,
  DashboardStats, LogoCompareResult,
} from '@/types/brandMonitor';

const BASE_URL = 'http://localhost:8000';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`API ${res.status}: ${err}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ===== Dashboard & KPIs =====
export function fetchDashboard(): Promise<DashboardStats> {
  return request<DashboardStats>('/api/dashboard');
}

export function fetchKpis(): Promise<Record<string, any>> {
  return request<Record<string, any>>('/api/kpis');
}

// ===== Brands =====
export function fetchBrands(): Promise<BrandInfo[]> {
  return request<BrandInfo[]>('/api/brands/');
}

export function fetchBrand(id: string): Promise<BrandInfo> {
  return request<BrandInfo>(`/api/brands/${id}`);
}

export function createBrand(data: Partial<BrandInfo>): Promise<BrandInfo> {
  return request<BrandInfo>('/api/brands/', { method: 'POST', body: JSON.stringify(data) });
}

export function updateBrand(id: string, data: Partial<BrandInfo>): Promise<BrandInfo> {
  return request<BrandInfo>(`/api/brands/${id}`, { method: 'PUT', body: JSON.stringify(data) });
}

export function deleteBrand(id: string): Promise<void> {
  return request<void>(`/api/brands/${id}`, { method: 'DELETE' });
}

export function fetchBrandAssets(brandId: string): Promise<BrandAsset[]> {
  return request<BrandAsset[]>(`/api/brands/${brandId}/assets`);
}

export function registerLogoAsset(brandId: string, file: File): Promise<any> {
  const formData = new FormData();
  formData.append('file', file);
  return fetch(`${BASE_URL}/api/logo/register-asset/${brandId}`, {
    method: 'POST', body: formData,
  }).then(r => r.json());
}

export function compareLogo(brandId: string, file: File): Promise<LogoCompareResult> {
  const formData = new FormData();
  formData.append('file', file);
  return fetch(`${BASE_URL}/api/logo/compare/${brandId}`, {
    method: 'POST', body: formData,
  }).then(r => r.json());
}

// ===== Monitor Tasks =====
export function fetchMonitorTasks(params?: { status?: string; channel?: string; brand_id?: string }): Promise<MonitorTask[]> {
  const qs = new URLSearchParams(params as Record<string, string> || {}).toString();
  return request<MonitorTask[]>(`/api/monitors/tasks${qs ? '?' + qs : ''}`);
}

export function createMonitorTask(data: Partial<MonitorTask>): Promise<MonitorTask> {
  return request<MonitorTask>('/api/monitors/tasks', { method: 'POST', body: JSON.stringify(data) });
}

export function updateMonitorTask(id: string, data: Partial<MonitorTask>): Promise<MonitorTask> {
  return request<MonitorTask>(`/api/monitors/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) });
}

export function deleteMonitorTask(id: string): Promise<void> {
  return request<void>(`/api/monitors/tasks/${id}`, { method: 'DELETE' });
}

export function runMonitorTask(id: string): Promise<{ task_id: string; new_results: number }> {
  return request(`/api/monitors/tasks/${id}/run`, { method: 'POST' });
}

export function fetchMonitorResults(params?: { task_id?: string; violation_flag?: string }): Promise<MonitorResult[]> {
  const qs = new URLSearchParams(params as Record<string, string> || {}).toString();
  return request<MonitorResult[]>(`/api/monitors/results${qs ? '?' + qs : ''}`);
}

// ===== Violations =====
export function fetchViolations(params?: {
  province_id?: string; severity?: string; status?: string; rectification_status?: string;
}): Promise<Violation[]> {
  const qs = new URLSearchParams(params as Record<string, string> || {}).toString();
  return request<Violation[]>(`/api/violations/${qs ? '?' + qs : ''}`);
}

export function fetchViolation(id: string): Promise<Violation> {
  return request<Violation>(`/api/violations/${id}`);
}

export function createViolation(data: Partial<Violation>): Promise<Violation> {
  return request<Violation>('/api/violations/', { method: 'POST', body: JSON.stringify(data) });
}

export function updateViolation(id: string, data: Partial<Violation>): Promise<Violation> {
  return request<Violation>(`/api/violations/${id}`, { method: 'PUT', body: JSON.stringify(data) });
}

export function detectViolation(brandId: string, provinceId: string, file: File): Promise<any> {
  const formData = new FormData();
  formData.append('file', file);
  return fetch(`${BASE_URL}/api/violations/detect?brand_id=${brandId}&province_id=${provinceId}`, {
    method: 'POST', body: formData,
  }).then(r => r.json());
}

// ===== Alerts =====
export function fetchAlerts(params?: { level?: string; status?: string; province_id?: string }): Promise<Alert[]> {
  const qs = new URLSearchParams(params as Record<string, string> || {}).toString();
  return request<Alert[]>(`/api/alerts${qs ? '?' + qs : ''}`);
}

export function generateAlerts(): Promise<Alert[]> {
  return request<Alert[]>('/api/alerts/generate', { method: 'POST' });
}

export function acknowledgeAlert(id: string): Promise<Alert> {
  return request<Alert>(`/api/alerts/${id}/acknowledge`, { method: 'PUT' });
}

export function resolveAlert(id: string): Promise<Alert> {
  return request<Alert>(`/api/alerts/${id}/resolve`, { method: 'PUT' });
}

// ===== Provinces =====
export function fetchProvinces(riskLevel?: string): Promise<Province[]> {
  const qs = riskLevel ? `?risk_level=${riskLevel}` : '';
  return request<Province[]>(`/api/provinces${qs}`);
}

// ===== Rectifications =====
export function fetchRectifications(params?: { status?: string; assigned_to?: string }): Promise<Rectification[]> {
  const qs = new URLSearchParams(params as Record<string, string> || {}).toString();
  return request<Rectification[]>(`/api/rectifications${qs ? '?' + qs : ''}`);
}

export function createRectification(data: { violation_id: string; action_required: string; deadline: string; assigned_to: string }): Promise<Rectification> {
  return request<Rectification>('/api/rectifications', { method: 'POST', body: JSON.stringify(data) });
}

export function verifyRectification(rectId: string, verifiedBy: string): Promise<Rectification> {
  return request<Rectification>(`/api/rectifications/${rectId}/verify?verified_by=${verifiedBy}`, { method: 'PUT' });
}

// ===== Reports =====
export function fetchReports(params?: { year?: string; status?: string }): Promise<QuarterlyReport[]> {
  const qs = new URLSearchParams(params as Record<string, string> || {}).toString();
  return request<QuarterlyReport[]>(`/api/reports${qs ? '?' + qs : ''}`);
}

export function generateReport(year: string, quarter: string): Promise<QuarterlyReport> {
  return request<QuarterlyReport>(`/api/reports/generate?year=${year}&quarter=${quarter}`, { method: 'POST' });
}

export function publishReport(id: string): Promise<QuarterlyReport> {
  return request<QuarterlyReport>(`/api/reports/${id}/publish`, { method: 'PUT' });
}
