import { mockIntegrations, mockAuditLogs } from '@/mocks/data';
import { cn } from '@/lib/utils';
import {
  PlugZap, Key, RefreshCw, ArrowLeftRight, Lock, CheckCircle2,
  Clock, XCircle, AlertTriangle, ExternalLink, RotateCw, Settings,
  Plus, Search,
} from 'lucide-react';

const statusConfig: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  active: { icon: CheckCircle2, color: 'text-success', label: '已连接' },
  expiring_soon: { icon: AlertTriangle, color: 'text-warning', label: '即将过期' },
  expired: { icon: XCircle, color: 'text-destructive', label: '已过期' },
  disconnected: { icon: XCircle, color: 'text-muted-foreground', label: '未连接' },
};

const syncStatusConfig: Record<string, { color: string; label: string }> = {
  success: { color: 'text-success', label: '成功' },
  partial_success: { color: 'text-warning', label: '部分成功' },
  failed: { color: 'text-destructive', label: '失败' },
  pending: { color: 'text-muted-foreground', label: '等待中' },
};

function ProviderCard({ provider }: { provider: typeof mockIntegrations[0] }) {
  const status = statusConfig[provider.credentialStatus] || statusConfig.disconnected;
  const syncStatus = syncStatusConfig[provider.lastSyncStatus] || syncStatusConfig.pending;
  const StatusIcon = status.icon;

  return (
    <div className="bg-card border border-border rounded-xl p-5 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-lg bg-muted flex items-center justify-center">
            <PlugZap className="size-5 text-muted-foreground" />
          </div>
          <div>
            <p className="font-semibold text-sm">{provider.providerName}</p>
            <p className="text-xs text-muted-foreground">{provider.providerId}</p>
          </div>
        </div>
        <StatusIcon className={cn('size-5', status.color)} />
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">认证方式</span>
          <span className="font-medium">{provider.authType === 'oauth2' ? 'OAuth 2.0' : provider.authType === 'system_user_token' ? 'System User Token' : provider.authType}</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">状态</span>
          <span className={cn('font-medium', status.color)}>{status.label}</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">限流模式</span>
          <span className="font-medium">{provider.rateLimitMode}</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">最近同步</span>
          <span className={cn('font-medium', syncStatus.color)}>{syncStatus.label}</span>
        </div>
        {provider.retryAfter && (
          <div className="flex items-center gap-2 text-xs text-warning">
            <Clock className="size-3" /> 限流中，{provider.retryAfter}s 后重试
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 pt-3 border-t border-border">
        <button className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-xs border border-border rounded-md hover:bg-muted transition-colors">
          <RefreshCw className="size-3" /> 同步
        </button>
        <button className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-xs border border-border rounded-md hover:bg-muted transition-colors">
          <Settings className="size-3" /> 配置
        </button>
      </div>
    </div>
  );
}

export function ProvidersPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">平台接入</h1>
          <p className="text-sm text-muted-foreground mt-1">管理第三方广告平台、CRM、BI 系统集成</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">
          <Plus className="size-4" /> 添加平台
        </button>
      </div>

      {/* Provider cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {mockIntegrations.map((provider) => (
          <ProviderCard key={provider.providerId} provider={provider} />
        ))}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { icon: Key, label: '密钥管理', path: '/integrations/keys', desc: '新增/轮换/禁用 API 密钥' },
          { icon: RefreshCw, label: '同步任务', path: '/integrations/sync-jobs', desc: '查看同步历史与重试' },
          { icon: ArrowLeftRight, label: '字段映射', path: '/integrations/mappings', desc: '数据字段拖拽映射' },
          { icon: Lock, label: '安全设置', path: '/integrations/security', desc: '认证与安全策略配置' },
        ].map((item) => (
          <a key={item.label} href={item.path} className="bg-card border border-border rounded-xl p-4 hover:shadow-sm hover:border-primary/30 transition-all group">
            <item.icon className="size-5 text-muted-foreground mb-2 group-hover:text-primary transition-colors" />
            <p className="text-sm font-medium">{item.label}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
          </a>
        ))}
      </div>

      {/* Recent audit logs */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="text-sm font-semibold mb-4">最近操作记录</h3>
        <div className="space-y-2">
          {mockAuditLogs.slice(0, 4).map((log) => (
            <div key={log.logId} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/30 text-sm">
              <div className="size-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
                {log.actorName.charAt(0)}
              </div>
              <div className="flex-1">
                <p>
                  <span className="font-medium">{log.actorName}</span>
                  <span className="text-muted-foreground"> {log.action === 'update_status' ? '更新了状态' : log.action === 'run_query' ? '执行了查询' : log.action === 'rotate_key' ? '轮换了密钥' : '审核了合规'} </span>
                  <span className="font-mono text-xs">{log.objectId}</span>
                </p>
                <p className="text-xs text-muted-foreground">{log.createdAt}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
