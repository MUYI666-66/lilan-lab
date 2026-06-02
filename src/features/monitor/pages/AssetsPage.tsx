import { useState, useRef, useMemo } from 'react';
import { useDataStore } from '@/stores/dataStore';
import { useAppStore } from '@/stores/appStore';
import { cn } from '@/lib/utils';
import {
  Upload, Search, Filter, FileVideo, FileImage, FileAudio, FileText,
  CheckCircle2, Clock, AlertTriangle, XCircle, MoreHorizontal,
  GitBranch, Copy, Download, Eye, Trash2, Plus, X,
} from 'lucide-react';

const typeConfig: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  video: { icon: FileVideo, color: 'text-purple-500 bg-purple-50', label: '视频' },
  image: { icon: FileImage, color: 'text-blue-500 bg-blue-50', label: '图片' },
  audio: { icon: FileAudio, color: 'text-orange-500 bg-orange-50', label: '音频' },
  text: { icon: FileText, color: 'text-gray-500 bg-gray-50', label: '文案' },
};

const reviewStatusMap: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  approved: { label: '已通过', color: 'text-success bg-success/10', icon: CheckCircle2 },
  pending: { label: '审核中', color: 'text-warning bg-warning/10', icon: Clock },
  rejected: { label: '已驳回', color: 'text-destructive bg-destructive/10', icon: XCircle },
};

const transcodeStatusMap: Record<string, string> = {
  succeeded: '转码完成',
  processing: '转码中...',
  pending: '等待转码',
  failed: '转码失败',
};

function AssetCard({ asset }: { asset: ReturnType<typeof useDataStore.getState>['assets'][0] }) {
  const [expanded, setExpanded] = useState(false);
  const config = typeConfig[asset.assetType] || typeConfig.text;
  const Icon = config.icon;
  const review = reviewStatusMap[asset.reviewStatus] || reviewStatusMap.pending;
  const ReviewIcon = review.icon;

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden hover:shadow-sm transition-shadow">
      <div className={cn('h-36 flex items-center justify-center', config.color)}>
        <Icon className="size-12 opacity-40" />
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <p className="text-sm font-medium truncate flex-1" title={asset.fileName}>{asset.fileName}</p>
          <button className="shrink-0 ml-2"><MoreHorizontal className="size-4 text-muted-foreground" /></button>
        </div>
        <div className="flex items-center gap-2 mb-3">
          <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', review.color)}>
            <ReviewIcon className="size-3 inline mr-1" />{review.label}
          </span>
          {asset.transcodeStatus !== 'succeeded' && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-600 font-medium">
              {transcodeStatusMap[asset.transcodeStatus] || asset.transcodeStatus}
            </span>
          )}
          <span className="text-xs text-muted-foreground">{config.label}</span>
        </div>
        <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-1 text-xs text-primary hover:underline">
          <GitBranch className="size-3" />
          {asset.versions.length} 个版本
        </button>
        {expanded && (
          <div className="mt-3 pt-3 border-t border-border space-y-2">
            {asset.versions.map((v, idx) => (
              <div key={v.versionId} className={cn(
                'flex items-center justify-between p-2 rounded-md text-xs',
                v.versionId === asset.currentVersionId ? 'bg-primary/5 border border-primary/20' : 'bg-muted/30'
              )}>
                <div className="flex items-center gap-2">
                  <div className={cn('size-2 rounded-full', v.versionId === asset.currentVersionId ? 'bg-primary' : 'bg-muted-foreground/30')} />
                  <span className="font-medium">{v.label}</span>
                  <span className="text-muted-foreground">{v.createdAt.slice(0, 10)}</span>
                </div>
                <span className="text-muted-foreground">{idx + 1}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function AssetsPage() {
  const assets = useDataStore((s) => s.assets);
  const addAsset = useDataStore((s) => s.addAsset);
  const addToast = useAppStore((s) => s.addToast);
  const globalFilters = useAppStore((s) => s.globalFilters);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showUpload, setShowUpload] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredAssets = useMemo(() => {
    let result = assets;

    if (globalFilters.campaignId) {
      result = result.filter((a) => a.campaignId === globalFilters.campaignId);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((a) => a.fileName.toLowerCase().includes(q));
    }
    if (typeFilter) {
      result = result.filter((a) => a.assetType === typeFilter);
    }
    if (statusFilter) {
      result = result.filter((a) => a.reviewStatus === statusFilter);
    }
    return result;
  }, [assets, search, typeFilter, statusFilter, globalFilters.campaignId]);

  function handleUploadClick() {
    fileInputRef.current?.click();
  }

  function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const ext = f.name.split('.').pop()?.toLowerCase();
      let assetType: 'video' | 'image' | 'audio' | 'text' = 'text';
      if (['mp4', 'mov', 'avi', 'webm'].includes(ext || '')) assetType = 'video';
      else if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext || '')) assetType = 'image';
      else if (['mp3', 'wav', 'ogg'].includes(ext || '')) assetType = 'audio';

      addAsset({
        assetId: `AST-NEW-${Date.now().toString(36).toUpperCase()}-${i}`,
        campaignId: globalFilters.campaignId || 'CMP-202605-001',
        assetType,
        fileName: f.name,
        aspectRatio: '16:9',
        dedupeHash: `sha256:${Math.random().toString(36).slice(2, 10)}`,
        currentVersionId: 'ASTV-NEW',
        versions: [{ versionId: 'ASTV-NEW', label: '初始版本', createdAt: new Date().toISOString() }],
        transcodeStatus: 'pending',
        reviewStatus: 'pending',
      });
    }
    addToast({ type: 'success', title: '素材已上传', message: `${files.length} 个文件已添加到队列` });
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">素材管理</h1>
          <p className="text-sm text-muted-foreground mt-1">多媒体上传、转码状态、去重检测、版本管理</p>
        </div>
        <button onClick={handleUploadClick} className="flex items-center gap-2 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">
          <Upload className="size-4" /> 上传素材
        </button>
        <input ref={fileInputRef} type="file" multiple accept="video/*,image/*,audio/*,.pdf,.txt" onChange={handleFileSelected} className="hidden" />
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            type="search" placeholder="搜索素材..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-lg border border-border bg-card text-sm"
          />
        </div>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
          className="text-sm border border-border rounded-lg px-3 py-2 bg-card h-10">
          <option value="">全部类型</option>
          <option value="video">视频</option>
          <option value="image">图片</option>
          <option value="audio">音频</option>
          <option value="text">文案</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="text-sm border border-border rounded-lg px-3 py-2 bg-card h-10">
          <option value="">全部状态</option>
          <option value="approved">已通过</option>
          <option value="pending">审核中</option>
          <option value="rejected">已驳回</option>
        </select>
        {(search || typeFilter || statusFilter) && (
          <span className="text-xs text-muted-foreground">
            找到 {filteredAssets.length} 个素材
          </span>
        )}
      </div>

      {/* Upload zone */}
      <div
        onClick={handleUploadClick}
        className="border-2 border-dashed border-border rounded-xl p-10 text-center hover:border-primary/40 hover:bg-primary/5 transition-colors cursor-pointer"
      >
        <Upload className="size-10 text-muted-foreground mx-auto mb-3" />
        <p className="text-sm font-medium">拖拽文件到此处，或点击上传</p>
        <p className="text-xs text-muted-foreground mt-1">支持 MP4, MOV, PNG, JPG, MP3, PDF · 最大 500MB · 支持断点续传</p>
      </div>

      {/* Duplicate warning banner */}
      <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-warning/5 border border-warning/20 text-sm">
        <Copy className="size-4 text-warning shrink-0" />
        <span>检测到 <strong>2 个</strong>疑似重复素材 — 基于 dedupeHash 比对</span>
        <button
          onClick={() => { setSearch('618_promo'); }}
          className="ml-auto text-warning font-medium hover:underline text-xs"
        >
          查看详情
        </button>
      </div>

      {/* Asset grid */}
      {filteredAssets.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <FileImage className="size-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">未找到匹配的素材</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredAssets.map((asset) => (
            <AssetCard key={asset.assetId} asset={asset} />
          ))}
        </div>
      )}
    </div>
  );
}
