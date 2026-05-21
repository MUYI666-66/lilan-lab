import { useState } from 'react';
import { mockExportJobs } from '@/mocks/data';
import { cn } from '@/lib/utils';
import { Download, FileSpreadsheet, FileImage, FileText, Clock, CheckCircle2, AlertCircle, Loader2, X, RotateCw, Eye } from 'lucide-react';

export function ExportCenterPage() {
  const [showDrawer, setShowDrawer] = useState(false);
  const [format, setFormat] = useState<'csv' | 'pdf' | 'png'>('csv');

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">导出中心</h1>
          <p className="text-sm text-muted-foreground mt-1">异步导出任务管理，支持 CSV/PDF/PNG 多格式</p>
        </div>
        <button onClick={() => setShowDrawer(true)} className="flex items-center gap-2 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">
          <Download className="size-4" /> 新建导出
        </button>
      </div>

      {/* Export job list */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="text-sm font-semibold">导出任务历史</h3>
        </div>
        <div className="divide-y divide-border">
          {mockExportJobs.map((job) => {
            const isActive = job.status === 'processing';
            const isDone = job.status === 'completed';
            const isFail = job.status === 'failed';
            return (
              <div key={job.jobId} className={cn('flex items-center justify-between p-4 hover:bg-muted/20', isActive && 'bg-primary/5')}>
                <div className="flex items-center gap-4">
                  <div className={cn('size-10 rounded-lg flex items-center justify-center',
                    isDone ? 'bg-success/10' : isFail ? 'bg-destructive/10' : isActive ? 'bg-primary/10' : 'bg-muted',
                  )}>
                    {job.format === 'csv' ? <FileSpreadsheet className={cn('size-5', isDone ? 'text-success' : 'text-muted-foreground')} />
                      : job.format === 'png' ? <FileImage className={cn('size-5', isDone ? 'text-success' : 'text-muted-foreground')} />
                        : <FileText className={cn('size-5', isDone ? 'text-success' : 'text-muted-foreground')} />}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{job.format.toUpperCase()} 导出</p>
                    <p className="text-xs text-muted-foreground">{job.jobId} · {job.createdAt}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {isActive && (
                    <>
                      <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${job.progress}%` }} />
                      </div>
                      <span className="text-xs text-muted-foreground">{job.progress}%</span>
                    </>
                  )}
                  {isDone && job.downloadUrl && (
                    <button className="flex items-center gap-1 px-3 py-1.5 text-xs bg-success/10 text-success rounded-md hover:bg-success/20">
                      <Download className="size-3" /> 下载
                    </button>
                  )}
                  {isFail && (
                    <button className="flex items-center gap-1 px-3 py-1.5 text-xs border border-border rounded-md hover:bg-muted text-destructive">
                      <RotateCw className="size-3" /> 重试
                    </button>
                  )}
                  <span className={cn('text-xs font-medium',
                    isDone ? 'text-success' : isFail ? 'text-destructive' : isActive ? 'text-primary' : 'text-muted-foreground',
                  )}>
                    {isDone ? '完成' : isFail ? '失败' : isActive ? '生成中' : '排队'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Export drawer */}
      {showDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end" onClick={() => setShowDrawer(false)}>
          <div className="absolute inset-0 bg-black/20" />
          <div className="relative w-full max-w-md bg-card border-l border-border shadow-2xl overflow-y-auto animate-slide-in" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">新建导出任务</h3>
                <button onClick={() => setShowDrawer(false)}><X className="size-5" /></button>
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">选择活动</label>
                <select className="w-full h-10 px-3 rounded-lg border border-border text-sm bg-card">
                  <option>夏季新品上市整合投放</option>
                  <option>618电商大促投放</option>
                  <option>品牌年轻化形象 campaign</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">导出格式</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['csv', 'pdf', 'png'] as const).map((f) => (
                    <button key={f}
                      onClick={() => setFormat(f)}
                      className={cn('flex items-center justify-center gap-2 p-3 rounded-lg border text-sm transition-colors',
                        format === f ? 'border-primary bg-primary/5 text-primary' : 'border-border hover:bg-muted',
                      )}
                    >
                      {f === 'csv' ? <FileSpreadsheet className="size-4" /> : f === 'png' ? <FileImage className="size-4" /> : <FileText className="size-4" />}
                      {f.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">时间范围</label>
                <select className="w-full h-10 px-3 rounded-lg border border-border text-sm bg-card">
                  <option>最近 7 天</option>
                  <option>最近 30 天</option>
                  <option>最近 90 天</option>
                  <option>自定义</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">数据维度</label>
                <div className="space-y-1.5">
                  {['曝光量', '点击量', '转化数', '花费', 'CPM', 'ROAS'].map((dim) => (
                    <label key={dim} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" defaultChecked className="rounded" />
                      {dim}
                    </label>
                  ))}
                </div>
              </div>

              <button className="w-full py-2.5 text-sm bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90">
                提交导出任务
              </button>
              <p className="text-xs text-muted-foreground text-center">大报表导出将转为后台异步任务，完成后通知你</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
