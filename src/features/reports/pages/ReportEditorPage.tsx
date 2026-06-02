import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Save, Eye, Plus, BarChart3, PieChart, TrendingUp, Table2, GripHorizontal, X, Download, FileText, Clock } from 'lucide-react';
import { mockReportData } from '@/mocks/data';

const widgetTypes = [
  { type: 'kpi', label: 'KPI 卡片', icon: TrendingUp },
  { type: 'bar', label: '柱状图', icon: BarChart3 },
  { type: 'line', label: '折线图', icon: TrendingUp },
  { type: 'pie', label: '饼图', icon: PieChart },
  { type: 'table', label: '数据表', icon: Table2 },
];

export function ReportEditorPage() {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [widgets, setWidgets] = useState([
    { id: 'w-1', type: 'kpi', title: '核心指标', row: 1 },
    { id: 'w-2', type: 'line', title: '投放趋势', row: 2 },
    { id: 'w-3', type: 'table', title: '渠道明细表', row: 3 },
  ]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">报表编辑器</h1>
          <p className="text-sm text-muted-foreground mt-1">拖拽式报表编排，自定义图表组件配置</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted">
            <Eye className="size-4" /> 预览
          </button>
          <button className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-lg">
            <Save className="size-4" /> 保存报表
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '模板库', value: mockReportData.templates.length, sub: '可用模板' },
          { label: '可用组件', value: widgetTypes.length, sub: '种类型', icon: BarChart3 },
          { label: '当前报表', value: '3', sub: '个组件', icon: FileText },
          { label: '最近保存', value: '2分钟前', sub: '自动保存已启用', icon: Clock },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="text-2xl font-bold mt-1">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="bg-card border border-border rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-semibold">模板</h3>
          <div className="space-y-2">
            {mockReportData.templates.map(t => (
              <button
                key={t.id}
                onClick={() => setSelectedTemplate(t.id === selectedTemplate ? null : t.id)}
                className={cn('w-full text-left p-2.5 rounded-lg border text-xs transition-colors',
                  selectedTemplate === t.id ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted',
                )}
              >
                <div className="font-medium">{t.name}</div>
                <div className="text-muted-foreground mt-0.5">{t.category} · 使用 {t.usageCount} 次</div>
              </button>
            ))}
          </div>

          <h3 className="text-sm font-semibold mt-4 pt-3 border-t border-border/50">组件库</h3>
          <div className="space-y-2">
            {widgetTypes.map((wt) => {
              const Icon = wt.icon;
              return (
                <button key={wt.type}
                  onClick={() => setWidgets([...widgets, { id: `w-${widgets.length + 1}`, type: wt.type, title: wt.label, row: widgets.length + 1 }])}
                  className="w-full flex items-center gap-2 p-2.5 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/5 transition-colors text-sm"
                >
                  <Icon className="size-4 text-muted-foreground" /> {wt.label}
                  <Plus className="size-3 text-muted-foreground ml-auto" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-3 space-y-4">
          {widgets.map((widget) => (
            <div key={widget.id} className="bg-card border border-border rounded-xl p-4 hover:shadow-sm group">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <GripHorizontal className="size-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-grab" />
                  <h4 className="text-sm font-medium">{widget.title}</h4>
                  <span className="text-xs text-muted-foreground px-2 py-0.5 bg-muted rounded">{widget.type.toUpperCase()}</span>
                </div>
                <button onClick={() => setWidgets(widgets.filter((w) => w.id !== widget.id))}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-muted">
                  <X className="size-3.5 text-muted-foreground" />
                </button>
              </div>
              <div className={cn('rounded-lg bg-muted/30 border border-dashed border-border flex items-center justify-center',
                widget.type === 'kpi' ? 'h-20' : 'h-40',
              )}>
                <span className="text-xs text-muted-foreground">
                  {widget.type === 'kpi' ? 'KPI 卡片配置区' :
                   widget.type === 'table' ? '数据表配置区' : '图表配置区'} — 点击配置数据源
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
