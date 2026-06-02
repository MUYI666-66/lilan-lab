import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, AlertTriangle, Shield, CheckCircle2, Clock,
  TrendingUp, Globe, Building2, RefreshCw, Eye, FileText, Search,
  BarChart3, Gauge, Siren, ClipboardCheck, ArrowRight, Target, Activity,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { fetchDashboard, fetchKpis } from '@/services/brandMonitorApi';
import type { DashboardStats } from '@/types/brandMonitor';

const SEVERITY_COLORS = { critical: '#DC2626', high: '#EA580C', medium: '#D97706', low: '#2563EB' };
const CHANNEL_COLORS: Record<string, string> = {
  ecommerce: '#8B5CF6', social: '#3B82F6', offline: '#10B981', live: '#F59E0B', tv: '#EF4444',
};
const CHANNEL_LABELS: Record<string, string> = {
  ecommerce: '电商', social: '社媒', offline: '线下', live: '直播', tv: '电视',
};

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [kpis, setKpis] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    Promise.all([
      fetchDashboard().then(setStats).catch(() => {}),
      fetchKpis().then(setKpis).catch(() => {}),
    ]).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center h-64">
        <RefreshCw className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        <p>无法加载仪表盘数据，请确保后端服务已启动。</p>
        <button onClick={load} className="mt-4 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg">重试</button>
      </div>
    );
  }

  const severityData = (stats.severity_breakdown || []).map(s => ({
    name: s.severity === 'critical' ? '严重' : s.severity === 'high' ? '高' : s.severity === 'medium' ? '中' : '低',
    value: s.count,
    color: SEVERITY_COLORS[s.severity as keyof typeof SEVERITY_COLORS] || '#94a3b8',
  }));

  const provinceData = (stats.province_breakdown || [])
    .filter(p => p.violations > 0)
    .sort((a, b) => b.violations - a.violations)
    .slice(0, 10)
    .map(p => ({
      name: p.name || p.code,
      violations: p.violations,
      risk: p.risk,
    }));

  const channelData = (stats.channel_breakdown || [])
    .filter(c => c.count > 0)
    .map(c => ({
      name: CHANNEL_LABELS[c.channel] || c.channel,
      count: c.count,
      fill: CHANNEL_COLORS[c.channel] || '#94a3b8',
    }));

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">品牌视觉监测仪表盘</h1>
          <p className="text-sm text-muted-foreground mt-1">品牌违规使用实时监测 · 监测→通报→整改→复检 闭环管理</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <RefreshCw className="size-4" /> 刷新
          </button>
          <button
            onClick={() => navigate('/brand-monitor/violations')}
            className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90"
          >
            <Search className="size-4" /> 查看违规
          </button>
        </div>
      </div>

      {/* KPI Cards Row 1 — Core Metrics */}
      <div className="grid grid-cols-5 gap-4">
        {[
          { label: '违规总数', value: stats.total_violations, icon: AlertTriangle, color: 'text-destructive', bg: 'bg-destructive/5' },
          { label: '待整改', value: stats.pending_rectifications, icon: Clock, color: 'text-warning', bg: 'bg-warning/5' },
          { label: '活跃预警', value: stats.active_alerts, icon: Siren, color: 'text-orange-500', bg: 'bg-orange-50' },
          { label: '监测渠道', value: stats.monitored_platforms, icon: Globe, color: 'text-primary', bg: 'bg-primary/5' },
          { label: '覆盖省份', value: (stats.province_breakdown || []).filter(p => p.violations > 0).length, icon: Building2, color: 'text-emerald-500', bg: 'bg-emerald-50' },
        ].map(k => (
          <div key={k.label} className={cn('border border-border rounded-xl p-4', k.bg)}>
            <div className="flex items-center gap-2">
              <k.icon className={cn('size-4', k.color)} />
              <span className="text-xs text-muted-foreground">{k.label}</span>
            </div>
            <p className={cn('text-3xl font-bold mt-2', k.color)}>{k.value}</p>
          </div>
        ))}
      </div>

      {/* KPI Cards Row 2 — Operational KPIs from /api/kpis */}
      {kpis && (
        <div className="grid grid-cols-5 gap-4">
          {[
            { label: '监测覆盖率', value: kpis.monitor_coverage_rate ? (kpis.monitor_coverage_rate * 100).toFixed(0) + '%' : '—', icon: Target, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: '识别准确率', value: kpis.detection_accuracy_rate ? (kpis.detection_accuracy_rate * 100).toFixed(0) + '%' : '—', icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
            { label: '整改完成率', value: kpis.rectification_completion_rate ? (kpis.rectification_completion_rate * 100).toFixed(0) + '%' : '—', icon: Activity, color: 'text-emerald-500', bg: 'bg-emerald-50' },
            { label: 'SLA达标率', value: kpis.sla_compliance_rate ? (kpis.sla_compliance_rate * 100).toFixed(0) + '%' : '—', icon: Gauge, color: 'text-purple-600', bg: 'bg-purple-50' },
            { label: '复检通过率', value: kpis.recheck_pass_rate ? (kpis.recheck_pass_rate * 100).toFixed(0) + '%' : '—', icon: Shield, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          ].map(k => (
            <div key={k.label} className={cn('border border-border rounded-xl p-4', k.bg)}>
              <div className="flex items-center gap-2">
                <k.icon className={cn('size-4', k.color)} />
                <span className="text-xs text-muted-foreground">{k.label}</span>
              </div>
              <p className={cn('text-3xl font-bold mt-2', k.color)}>{k.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Charts Row 1 */}
      <div className="grid grid-cols-3 gap-4">
        {/* Severity Distribution */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <Eye className="size-4 text-primary" /> 违规严重度分布
          </h3>
          {severityData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={severityData} cx="50%" cy="50%" innerRadius={45} outerRadius={80} paddingAngle={4} dataKey="value">
                  {severityData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-12">暂无违规数据</p>
          )}
        </div>

        {/* Province Breakdown */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <Building2 className="size-4 text-primary" /> 各省违规统计 (Top 10)
          </h3>
          {provinceData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={provinceData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis type="number" fontSize={11} />
                <YAxis type="category" dataKey="name" width={50} fontSize={11} />
                <Tooltip />
                <Bar dataKey="violations" fill="#2563EB" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-12">暂无省份数据</p>
          )}
        </div>

        {/* Channel Breakdown */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <BarChart3 className="size-4 text-primary" /> 渠道违规分布
          </h3>
          {channelData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={channelData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="name" fontSize={11} />
                <YAxis fontSize={11} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {channelData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-12">暂无渠道数据</p>
          )}
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '违规管理', desc: '查看处理全部违规', icon: AlertTriangle, color: 'text-red-500', path: '/brand-monitor/violations' },
          { label: '分级预警', desc: '省公司四色预警', icon: Siren, color: 'text-orange-500', path: '/brand-monitor/alerts' },
          { label: '整改跟踪', desc: '整改任务与复检', icon: ClipboardCheck, color: 'text-green-500', path: '/brand-monitor/rectifications' },
          { label: '品牌资产', desc: '品牌VI与LOGO比对', icon: Building2, color: 'text-blue-500', path: '/brand-monitor/brands' },
        ].map(item => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className="flex items-center gap-3 p-4 bg-card border border-border rounded-xl hover:border-primary/30 hover:bg-muted/20 transition-all text-left"
          >
            <div className={cn('p-2 rounded-lg bg-muted/30', item.color)}>
              <item.icon className="size-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">{item.label}</p>
              <p className="text-xs text-muted-foreground">{item.desc}</p>
            </div>
            <ArrowRight className="size-4 text-muted-foreground ml-auto" />
          </button>
        ))}
      </div>

      {/* Flow Diagram */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
          <TrendingUp className="size-4 text-primary" /> 闭环管理流程
        </h3>
        <div className="flex items-center justify-center gap-3 py-4">
          {[
            { label: '监测', icon: Search, desc: '多渠道自动扫描' },
            { label: '检测', icon: Eye, desc: 'AI自动识别违规' },
            { label: '通报', icon: FileText, desc: '季度通报发布' },
            { label: '整改', icon: Clock, desc: '省公司限期整改' },
            { label: '复检', icon: CheckCircle2, desc: '总部复检验收' },
          ].map((step, i, arr) => (
            <div key={step.label} className="flex items-center gap-3">
              <div className="flex flex-col items-center gap-2 p-4 bg-muted/30 rounded-xl min-w-[100px]">
                <step.icon className="size-5 text-primary" />
                <span className="text-sm font-semibold">{step.label}</span>
                <span className="text-[10px] text-muted-foreground">{step.desc}</span>
              </div>
              {i < arr.length - 1 && (
                <div className="text-muted-foreground text-lg">→</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Recent Violations */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <AlertTriangle className="size-4 text-destructive" /> 最近违规记录
          </h3>
          <button
            onClick={() => navigate('/brand-monitor/violations')}
            className="text-xs text-primary hover:underline flex items-center gap-1"
          >
            查看全部 <ArrowRight className="size-3" />
          </button>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-3 font-medium">标题</th>
              <th className="text-center p-3 font-medium">严重度</th>
              <th className="text-center p-3 font-medium">渠道</th>
              <th className="text-center p-3 font-medium">整改状态</th>
              <th className="text-right p-3 font-medium">日期</th>
            </tr>
          </thead>
          <tbody>
            {(stats.recent_violations || []).map((v, i) => (
              <tr key={v.id || i} className="border-b border-border/50 hover:bg-muted/20 cursor-pointer"
                onClick={() => navigate('/brand-monitor/violations')}
              >
                <td className="p-3 font-medium max-w-[300px] truncate">{v.title}</td>
                <td className="p-3 text-center">
                  <span className={cn(
                    'text-xs px-2 py-0.5 rounded-full font-medium',
                    v.severity === 'critical' && 'bg-red-100 text-red-700',
                    v.severity === 'high' && 'bg-orange-100 text-orange-700',
                    v.severity === 'medium' && 'bg-yellow-100 text-yellow-700',
                    v.severity === 'low' && 'bg-blue-100 text-blue-700',
                  )}>
                    {v.severity === 'critical' ? '严重' : v.severity === 'high' ? '高' : v.severity === 'medium' ? '中' : '低'}
                  </span>
                </td>
                <td className="p-3 text-center text-xs">{CHANNEL_LABELS[v.channel] || v.channel}</td>
                <td className="p-3 text-center">
                  <span className={cn(
                    'text-xs px-2 py-0.5 rounded-full',
                    v.status === 'verified' && 'bg-green-100 text-green-700',
                    v.status === 'completed' && 'bg-green-100 text-green-700',
                    v.status === 'in_progress' && 'bg-blue-100 text-blue-700',
                    v.status === 'pending' && 'bg-gray-100 text-gray-700',
                  )}>
                    {v.status === 'verified' ? '已验证' : v.status === 'completed' ? '已完成' : v.status === 'in_progress' ? '整改中' : '待整改'}
                  </span>
                </td>
                <td className="p-3 text-right text-xs text-muted-foreground">{v.date?.slice(0, 10)}</td>
              </tr>
            ))}
            {(!stats.recent_violations || stats.recent_violations.length === 0) && (
              <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">暂无违规记录</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
