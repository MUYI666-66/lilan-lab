import { useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import {
  Building2, Plus, Upload, Trash2, RefreshCw, Image, Palette, Shield, CheckCircle2,
  FileSearch, Hash, Eye, BarChart3, XCircle,
} from 'lucide-react';
import {
  fetchBrands, fetchBrandAssets, createBrand, deleteBrand,
  registerLogoAsset, compareLogo,
} from '@/services/brandMonitorApi';
import type { BrandInfo, BrandAsset, LogoCompareResult } from '@/types/brandMonitor';

function colorDistance(hex1: string, hex2: string): number {
  const r1 = parseInt(hex1.slice(1, 3), 16), g1 = parseInt(hex1.slice(3, 5), 16), b1 = parseInt(hex1.slice(5, 7), 16);
  const r2 = parseInt(hex2.slice(1, 3), 16), g2 = parseInt(hex2.slice(3, 5), 16), b2 = parseInt(hex2.slice(5, 7), 16);
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

export function BrandsPage() {
  const [brands, setBrands] = useState<BrandInfo[]>([]);
  const [selectedBrand, setSelectedBrand] = useState<BrandInfo | null>(null);
  const [assets, setAssets] = useState<BrandAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [compareResult, setCompareResult] = useState<LogoCompareResult | null>(null);
  const [newBrand, setNewBrand] = useState({ name: '', name_cn: '', primary_color: '#2563EB', secondary_color: '#0F172A', font_family: '' });

  const loadBrands = useCallback(() => {
    setLoading(true);
    fetchBrands().then(setBrands).finally(() => setLoading(false));
  }, []);

  useEffect(() => { loadBrands(); }, [loadBrands]);

  useEffect(() => {
    if (selectedBrand) {
      fetchBrandAssets(selectedBrand.brand_id).then(setAssets).catch(() => setAssets([]));
    }
  }, [selectedBrand]);

  const handleCreate = async () => {
    if (!newBrand.name || !newBrand.name_cn) return;
    await createBrand(newBrand);
    setNewBrand({ name: '', name_cn: '', primary_color: '#2563EB', secondary_color: '#0F172A', font_family: '' });
    setShowAddForm(false);
    loadBrands();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确认删除该品牌？')) return;
    await deleteBrand(id);
    if (selectedBrand?.brand_id === id) setSelectedBrand(null);
    loadBrands();
  };

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedBrand) return;
    await registerLogoAsset(selectedBrand.brand_id, file);
    fetchBrandAssets(selectedBrand.brand_id).then(setAssets);
    e.target.value = '';
  };

  const handleCompareLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedBrand) return;
    const result = await compareLogo(selectedBrand.brand_id, file);
    setCompareResult(result);
    e.target.value = '';
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">品牌资产管理</h1>
          <p className="text-sm text-muted-foreground mt-1">品牌注册 · Logo/VI资产库 · 官方素材指纹</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowAddForm(true)} className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90">
            <Plus className="size-4" /> 新建品牌
          </button>
          <button onClick={loadBrands} className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <RefreshCw className="size-4" /> 刷新
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Brand List */}
        <div className="col-span-1 space-y-3">
          {brands.map(b => (
            <div
              key={b.brand_id}
              onClick={() => { setSelectedBrand(b); setCompareResult(null); }}
              className={cn(
                'bg-card border rounded-xl p-4 cursor-pointer hover:border-primary/30 transition-colors',
                selectedBrand?.brand_id === b.brand_id && 'border-primary ring-1 ring-primary',
              )}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">{b.name_cn}</p>
                  <p className="text-xs text-muted-foreground">{b.name}</p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(b.brand_id); }}
                  className="p-1 hover:bg-destructive/10 rounded text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Palette className="size-3" />{b.primary_color || '-'}</span>
                <span className="flex items-center gap-1"><Image className="size-3" />{b.asset_count} 资产</span>
              </div>
            </div>
          ))}
          {brands.length === 0 && (
            <div className="p-8 text-center text-muted-foreground bg-card border border-border rounded-xl">
              {loading ? '加载中...' : '还没有注册品牌'}
            </div>
          )}
        </div>

        {/* Brand Detail */}
        <div className="col-span-2 space-y-4">
          {selectedBrand ? (
            <>
              {/* Brand Info */}
              <div className="bg-card border border-border rounded-xl p-5">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <Building2 className="size-4 text-primary" /> {selectedBrand.name_cn} ({selectedBrand.name})
                </h3>
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">主色</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="size-5 rounded" style={{ backgroundColor: selectedBrand.primary_color || '#ccc' }} />
                      <span className="font-mono text-xs">{selectedBrand.primary_color || '-'}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">辅色</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="size-5 rounded border" style={{ backgroundColor: selectedBrand.secondary_color || '#ccc' }} />
                      <span className="font-mono text-xs">{selectedBrand.secondary_color || '-'}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">字体</p>
                    <span className="text-xs">{selectedBrand.font_family || '-'}</span>
                  </div>
                </div>
              </div>

              {/* Logo Assets */}
              <div className="bg-card border border-border rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold flex items-center gap-2">
                    <Image className="size-4 text-primary" /> 官方Logo资产 ({assets.length})
                  </h3>
                  <label className="flex items-center gap-1 px-3 py-1.5 text-xs bg-primary text-primary-foreground rounded-lg cursor-pointer hover:opacity-90">
                    <Upload className="size-3" /> 上传Logo
                    <input type="file" accept="image/*" onChange={handleUploadLogo} className="hidden" />
                  </label>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {assets.map(a => (
                    <div key={a.asset_id} className="border border-border rounded-lg p-3 space-y-2">
                      <p className="text-xs font-medium">{a.asset_type}</p>
                      <p className="font-mono text-[10px] text-muted-foreground break-all">SHA256: {a.sha256?.slice(0, 20)}...</p>
                      <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Hash className="size-2.5" /> 嵌入: {a.embedding_json ? '已计算' : '未计算'}
                      </p>
                    </div>
                  ))}
                  {assets.length === 0 && (
                    <div className="col-span-3 py-6 text-center text-xs text-muted-foreground">
                      未上传官方Logo资产
                    </div>
                  )}
                </div>
              </div>

              {/* Logo Comparison Tool */}
              <div className="bg-card border border-border rounded-xl p-5">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <Eye className="size-4 text-primary" /> Logo比对工具
                </h3>
                <label className="inline-flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg cursor-pointer hover:bg-muted">
                  <FileSearch className="size-4" /> 上传待比对图片
                  <input type="file" accept="image/*" onChange={handleCompareLogo} className="hidden" />
                </label>

                {compareResult && (
                  <div className="mt-4 space-y-4">
                    {/* Main comparison result */}
                    <div className="p-4 bg-muted/30 rounded-lg space-y-3">
                      <div className="flex items-center gap-3">
                        <p className="text-sm font-medium">比对结果：</p>
                        <span className={cn(
                          'text-xs px-2 py-0.5 rounded-full font-medium',
                          compareResult.logo_comparison?.verdict === 'match' && 'bg-green-100 text-green-700',
                          compareResult.logo_comparison?.verdict === 'suspicious' && 'bg-yellow-100 text-yellow-700',
                          compareResult.logo_comparison?.verdict === 'no_match' && 'bg-red-100 text-red-700',
                        )}>
                          {compareResult.logo_comparison?.verdict === 'match' ? '匹配' :
                           compareResult.logo_comparison?.verdict === 'suspicious' ? '可疑' : '不匹配'}
                        </span>
                        <span className="text-sm font-mono font-bold text-primary">
                          相似度: {(compareResult.logo_comparison?.similarity * 100).toFixed(1)}%
                        </span>
                      </div>

                      {/* All asset scores list */}
                      {compareResult.logo_comparison?.all_scores && compareResult.logo_comparison.all_scores.length > 0 && (
                        <div>
                          <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                            <BarChart3 className="size-3" /> 与各官方资产逐一比对
                          </p>
                          <div className="space-y-1.5">
                            {compareResult.logo_comparison.all_scores.map((s, i) => (
                              <div key={s.asset_id || i} className="flex items-center gap-2">
                                <span className="text-xs font-mono w-20 truncate">{s.asset_id?.slice(0, 8)}</span>
                                <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                                  <div
                                    className={cn(
                                      'h-full rounded-full transition-all',
                                      s.similarity >= 0.92 ? 'bg-green-500' :
                                      s.similarity >= 0.82 ? 'bg-yellow-500' : 'bg-red-400'
                                    )}
                                    style={{ width: `${s.similarity * 100}%` }}
                                  />
                                </div>
                                <span className="text-xs font-mono w-14 text-right">{(s.similarity * 100).toFixed(1)}%</span>
                                {s.asset_id === compareResult.logo_comparison.best_match_asset_id && (
                                  <span className="text-[10px] bg-green-100 text-green-700 px-1 rounded">最佳</span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Color compliance */}
                    {compareResult.color_compliance && (
                      <div className="p-4 bg-muted/30 rounded-lg space-y-3">
                        <p className="text-sm font-medium flex items-center gap-2">
                          <Palette className="size-4 text-primary" /> 颜色合规检查
                        </p>
                        <div className="flex items-center gap-2">
                          <Shield className={cn('size-4', compareResult.color_compliance.primary_color_compliant ? 'text-green-500' : 'text-red-500')} />
                          <span className={cn('text-xs font-medium',
                            compareResult.color_compliance.primary_color_compliant ? 'text-green-600' : 'text-red-600'
                          )}>
                            主色合规: {compareResult.color_compliance.primary_color_compliant ? '通过' : '不通过'}
                          </span>
                        </div>

                        {/* Color blocks comparison */}
                        <div className="flex items-center gap-4">
                          <div className="space-y-1">
                            <p className="text-[10px] text-muted-foreground">官方主色</p>
                            <div
                              className="size-10 rounded-lg border-2 border-border"
                              style={{ backgroundColor: compareResult.color_compliance.official_primary }}
                            />
                            <p className="text-[10px] font-mono text-muted-foreground">
                              {compareResult.color_compliance.official_primary}
                            </p>
                          </div>
                          <div className="text-muted-foreground text-xs">vs</div>
                          <div className="space-y-1">
                            <p className="text-[10px] text-muted-foreground">检测主色</p>
                            <div className="flex gap-2">
                              {compareResult.color_compliance.detected_dominants?.map((c, i) => (
                                <div key={i} className="space-y-1">
                                  <div
                                    className="size-10 rounded-lg border-2 border-border"
                                    style={{ backgroundColor: c }}
                                  />
                                  <p className="text-[10px] font-mono text-muted-foreground">{c}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div>
                            <p className="text-[10px] text-muted-foreground">色差</p>
                            {compareResult.color_compliance.detected_dominants?.map((c, i) => {
                              const dist = colorDistance(compareResult.color_compliance!.official_primary, c);
                              const maxDist = 441.67; // sqrt(255^2 + 255^2 + 255^2)
                              const pct = (dist / maxDist * 100);
                              return (
                                <div key={i} className="text-xs font-mono">
                                  <span className={cn(
                                    pct < 5 ? 'text-green-600' : pct < 15 ? 'text-yellow-600' : 'text-red-600'
                                  )}>
                                    Δ{pct.toFixed(1)}%
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="bg-card border border-border rounded-xl p-12 text-center text-muted-foreground">
              <Building2 className="size-8 mx-auto mb-3 opacity-30" />
              <p>选择一个品牌查看详细资产</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Brand Modal */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/20" onClick={() => setShowAddForm(false)} />
          <div className="relative bg-card border border-border rounded-xl p-6 w-[400px] space-y-4">
            <h2 className="text-lg font-bold">新建品牌</h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground">品牌英文名 *</label>
                <input
                  className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-transparent"
                  value={newBrand.name}
                  onChange={e => setNewBrand(b => ({ ...b, name: e.target.value }))}
                  placeholder="e.g. lilan"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">品牌中文名 *</label>
                <input
                  className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-transparent"
                  value={newBrand.name_cn}
                  onChange={e => setNewBrand(b => ({ ...b, name_cn: e.target.value }))}
                  placeholder="e.g. 麦克利兰"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground">主色</label>
                  <div className="flex items-center gap-2 mt-1">
                    <input type="color" value={newBrand.primary_color}
                      onChange={e => setNewBrand(b => ({ ...b, primary_color: e.target.value }))}
                      className="size-8 rounded border cursor-pointer" />
                    <input
                      className="flex-1 px-2 py-1.5 text-xs border border-border rounded bg-transparent font-mono"
                      value={newBrand.primary_color}
                      onChange={e => setNewBrand(b => ({ ...b, primary_color: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">辅色</label>
                  <div className="flex items-center gap-2 mt-1">
                    <input type="color" value={newBrand.secondary_color}
                      onChange={e => setNewBrand(b => ({ ...b, secondary_color: e.target.value }))}
                      className="size-8 rounded border cursor-pointer" />
                    <input
                      className="flex-1 px-2 py-1.5 text-xs border border-border rounded bg-transparent font-mono"
                      value={newBrand.secondary_color}
                      onChange={e => setNewBrand(b => ({ ...b, secondary_color: e.target.value }))}
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">字体</label>
                <input
                  className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-transparent"
                  value={newBrand.font_family}
                  onChange={e => setNewBrand(b => ({ ...b, font_family: e.target.value }))}
                  placeholder="e.g. PingFang SC"
                />
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <button onClick={() => setShowAddForm(false)} className="px-4 py-2 text-sm border border-border rounded-lg hover:bg-muted">取消</button>
              <button onClick={handleCreate} className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:opacity-90">创建</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
