import { useState } from 'react';
import { Lock, Shield, Globe, Key, Eye, EyeOff, Save } from 'lucide-react';
import { cn } from '@/lib/utils';

export function SecurityPage() {
  const [showSecret, setShowSecret] = useState(false);

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">安全设置</h1>
        <p className="text-sm text-muted-foreground mt-1">认证策略、IP 白名单、密钥轮换策略配置</p>
      </div>

      {/* Auth config */}
      <div className="bg-card border border-border rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold flex items-center gap-2"><Lock className="size-4" /> 认证配置</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-muted-foreground block mb-1">会话超时</label>
            <select className="w-full h-10 px-3 rounded-lg border border-border text-sm bg-card">
              <option>30 分钟</option>
              <option>1 小时</option>
              <option>4 小时</option>
              <option>8 小时</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground block mb-1">MFA 要求</label>
            <select className="w-full h-10 px-3 rounded-lg border border-border text-sm bg-card">
              <option>管理员角色必须</option>
              <option>所有角色必须</option>
              <option>可选</option>
            </select>
          </div>
        </div>
      </div>

      {/* IP whitelist */}
      <div className="bg-card border border-border rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold flex items-center gap-2"><Globe className="size-4" /> IP 白名单</h3>
        <div className="flex items-center gap-2">
          <input placeholder="输入 IP 地址或 CIDR..." className="flex-1 h-10 px-3 rounded-lg border border-border text-sm" />
          <button className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg">添加</button>
        </div>
        <div className="space-y-2">
          {['192.168.1.0/24 (办公室网络)', '10.0.0.100/32 (VPN 出口)'].map((ip) => (
            <div key={ip} className="flex items-center justify-between p-2 rounded-lg bg-muted/30 text-sm">
              <code className="text-xs font-mono">{ip}</code>
              <button className="text-xs text-destructive hover:underline">移除</button>
            </div>
          ))}
        </div>
      </div>

      {/* Key rotation */}
      <div className="bg-card border border-border rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold flex items-center gap-2"><Key className="size-4" /> 密钥轮换策略</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-muted-foreground block mb-1">自动轮换周期</label>
            <select className="w-full h-10 px-3 rounded-lg border border-border text-sm bg-card">
              <option>90 天 (推荐)</option>
              <option>30 天</option>
              <option>180 天</option>
              <option>从不</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground block mb-1">轮换前通知</label>
            <select className="w-full h-10 px-3 rounded-lg border border-border text-sm bg-card">
              <option>提前 7 天</option>
              <option>提前 3 天</option>
              <option>提前 1 天</option>
            </select>
          </div>
        </div>
      </div>

      <button className="flex items-center gap-2 px-4 py-2.5 text-sm bg-primary text-primary-foreground rounded-lg">
        <Save className="size-4" /> 保存安全配置
      </button>
    </div>
  );
}
